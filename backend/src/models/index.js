import { getMongoCollection } from '../config/database.js';

function numericId(id) {
  return typeof id === 'string' && id.trim() !== '' && Number.isFinite(Number(id)) ? Number(id) : id;
}

function attachMethods(document, model) {
  if (!document) return null;
  const result = { ...document };
  delete result._id;
  Object.defineProperties(result, {
    update: { enumerable: false, value: async (values) => Object.assign(result, await model.updateById(result.id, values)) },
    destroy: { enumerable: false, value: async () => model.destroyById(result.id) },
  });
  return result;
}

function defineModel(collectionName) {
  return {
    async collection() { return getMongoCollection(collectionName); },
    async findAll({ attributes, where = {}, order = [] } = {}) {
      const collection = await this.collection();
      const result = await collection.find(where).toArray();
      result.sort((a, b) => {
        for (const [field, direction] of order) {
          if (a[field] === b[field]) continue;
          const cmp = a[field] < b[field] ? -1 : 1;
          return String(direction).toUpperCase() === 'DESC' ? -cmp : cmp;
        }
        return 0;
      });
      return result.map((row) => {
        const selected = attributes?.length ? Object.fromEntries(attributes.filter((key) => key in row).map((key) => [key, row[key]])) : row;
        return attachMethods(selected, this);
      });
    },
    async findOne({ where = {} } = {}) {
      const collection = await this.collection();
      return attachMethods(await collection.findOne(where), this);
    },
    async findByPk(id) { return this.findOne({ where: { id: numericId(id) } }); },
    async create(values = {}) {
      const collection = await this.collection();
      const counters = await getMongoCollection('_counters');
      const name = collectionName;
      if (!(await counters.findOne({ _id: name }))) {
        const last = await collection.find().sort({ id: -1 }).limit(1).next();
        try { await counters.updateOne({ _id: name }, { $max: { sequence: Number(last?.id || 0) } }, { upsert: true }); }
        catch (error) { if (error?.code !== 11000) throw error; }
      }
      const counterResult = await counters.findOneAndUpdate({ _id: name }, { $inc: { sequence: 1 } }, { upsert: true, returnDocument: 'after' });
      const counter = counterResult?.value || counterResult;
      const now = new Date();
      const document = { ...values, id: values.id ?? counter.sequence, createdAt: values.createdAt || now, updatedAt: values.updatedAt || now };
      await collection.insertOne(document);
      return attachMethods(document, this);
    },
    async bulkCreate(values = []) {
      const result = [];
      for (const value of values) result.push(await this.create(value));
      return result;
    },
    async updateById(id, values = {}) {
      const collection = await this.collection();
      const result = await collection.findOneAndUpdate({ id: numericId(id) }, { $set: { ...values, updatedAt: new Date() } }, { returnDocument: 'after' });
      return result?.value || result;
    },
    async update(values = {}, { where = {} } = {}) {
      const collection = await this.collection();
      const result = await collection.updateMany(where, { $set: { ...values, updatedAt: new Date() } });
      return [result.modifiedCount];
    },
    async destroyById(id) {
      const collection = await this.collection();
      const result = await collection.deleteOne({ id: numericId(id) });
      return result.deletedCount;
    },
    async destroy({ where = {} } = {}) {
      const collection = await this.collection();
      const result = await collection.deleteMany(where);
      return result.deletedCount;
    },
  };
}

export default {
  Faqs: defineModel('faqs'),
  offerings: defineModel('offerings'),
  sweets: defineModel('sweets'),
  namkeen: defineModel('namkeen'),
  banners: defineModel('banners'),
};

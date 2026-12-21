import { getMongoCollection, pingMongoDatabase } from "./mongodb.js";

const isNumeric = (value) => typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value));

function normalizeWhere(where = {}) {
  const filter = {};
  for (const [key, value] of Object.entries(where || {})) {
    if ((key === "id" || key.endsWith("Id")) && isNumeric(value)) filter[key] = Number(value);
    else filter[key] = value;
  }
  return filter;
}

function removeUndefined(value) {
  return Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined));
}

function compareValues(left, right) {
  const a = left instanceof Date ? left.getTime() : left;
  const b = right instanceof Date ? right.getTime() : right;
  if (a === b) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  return a < b ? -1 : 1;
}

function applyOrder(rows, order = []) {
  if (!order.length) return rows;
  return [...rows].sort((a, b) => {
    for (const [field, direction] of order) {
      const result = compareValues(a[field], b[field]);
      if (result) return String(direction).toUpperCase() === "DESC" ? -result : result;
    }
    return 0;
  });
}

function selectAttributes(document, attributes) {
  if (!attributes?.length) return document;
  const selected = {};
  for (const field of attributes) {
    const camelName = field.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    if (field in document) selected[field] = document[field];
    else if (camelName in document) selected[field] = document[camelName];
  }
  return selected;
}

function withInstanceMethods(document, model) {
  if (!document) return null;
  const instance = { ...document };
  Object.defineProperties(instance, {
    update: {
      enumerable: false,
      value: async (values) => {
        const updated = await model.updateOne(instance.id, values);
        Object.assign(instance, updated);
        return instance;
      },
    },
    destroy: {
      enumerable: false,
      value: async () => model.destroyOne(instance.id),
    },
  });
  return instance;
}

function duplicateKeyError(error) {
  if (error?.code !== 11000) return error;
  const compatible = new Error(`Duplicate value: ${error.keyValue ? Object.values(error.keyValue).join(", ") : "value already exists"}`);
  compatible.name = "SequelizeUniqueConstraintError";
  compatible.errors = [{ message: compatible.message }];
  return compatible;
}

export function createMongoModel(name, collectionName, { relations = [], unique = [] } = {}) {
  let indexPromise;

  const model = {
    __mongoModel: true,
    modelName: name,
    collectionName,
    relations,
    unique,

    getTableName() {
      return collectionName;
    },

    async sync() {
      await model.ensureIndexes();
      return model;
    },

    async collection() {
      return getMongoCollection(collectionName);
    },

    async ensureIndexes() {
      if (indexPromise) return indexPromise;
      const collection = await model.collection();
      indexPromise = Promise.all(unique.map((field) => collection.createIndex({ [field]: 1 }, { unique: true, sparse: true })));
      return indexPromise;
    },

    async hydrate(document, include = []) {
      if (!document) return null;
      const result = { ...document };
      delete result._id;

      for (const entry of include || []) {
        const descriptor = entry?.__mongoModel ? { model: entry } : entry;
        const relatedModel = descriptor?.model;
        if (!relatedModel?.__mongoModel) continue;
        const relation = relations.find((item) => item.as === descriptor.as) || relations.find((item) => item.model === relatedModel);
        if (!relation) continue;

        const related = await relatedModel.findAll({
          where: { [relation.foreignKey]: document.id, ...(descriptor.where || {}) },
          attributes: descriptor.attributes,
          order: descriptor.order,
          include: descriptor.include,
        });
        if (descriptor.where && related.length === 0 && descriptor.required !== false) return null;
        result[relation.as] = relation.many ? related : (related[0] || null);
      }

      return withInstanceMethods(result, model);
    },

    async findAll(options = {}) {
      const collection = await model.collection();
      const filter = normalizeWhere(options.where);
      let rows = await collection.find(filter).toArray();
      rows = applyOrder(rows, options.order);
      if (Number.isFinite(options.offset) && options.offset > 0) rows = rows.slice(options.offset);
      if (Number.isFinite(options.limit) && options.limit >= 0) rows = rows.slice(0, options.limit);

      const output = [];
      for (const row of rows) {
        const hydrated = await model.hydrate(row, options.include);
        if (hydrated) {
          const selected = selectAttributes(hydrated, options.attributes);
          for (const entry of options.include || []) {
            const descriptor = entry?.__mongoModel ? { model: entry } : entry;
            const relation = relations.find((item) => item.as === descriptor?.as) || relations.find((item) => item.model === descriptor?.model);
            if (relation && relation.as in hydrated) selected[relation.as] = hydrated[relation.as];
          }
          output.push(withInstanceMethods(selected, model));
        }
      }
      return output;
    },

    async findOne(options = {}) {
      const rows = await model.findAll({ ...options, limit: 1 });
      return rows[0] || null;
    },

    async findByPk(id, options = {}) {
      return model.findOne({ ...options, where: { ...(options.where || {}), id } });
    },

    async create(values = {}, options = {}) {
      const input = { ...values };
      const nested = [];
      for (const relation of relations) {
        if (Object.prototype.hasOwnProperty.call(input, relation.as)) {
          nested.push([relation, input[relation.as]]);
          delete input[relation.as];
        }
      }

      const collection = await model.collection();
      await model.ensureIndexes();
      const counters = await getMongoCollection("_counters");
      if (!(await counters.findOne({ _id: collectionName }))) {
        const lastDocument = await collection.find().sort({ id: -1 }).limit(1).next();
        try {
          await counters.updateOne(
            { _id: collectionName },
            { $max: { sequence: Number(lastDocument?.id || 0) } },
            { upsert: true },
          );
        } catch (error) {
          if (error?.code !== 11000) throw error;
        }
      }
      const counterResult = await counters.findOneAndUpdate({ _id: collectionName }, { $inc: { sequence: 1 } }, { upsert: true, returnDocument: "after" });
      const counter = counterResult?.value || counterResult;
      const now = new Date();
      const document = removeUndefined({
        ...input,
        id: input.id ?? counter.sequence,
        createdAt: input.createdAt || now,
        updatedAt: input.updatedAt || now,
      });

      try {
        await collection.insertOne(document);
      } catch (error) {
        throw duplicateKeyError(error);
      }

      for (const [relation, children] of nested) {
        const items = Array.isArray(children) ? children : (children ? [children] : []);
        for (const child of items) await relation.model.create({ ...child, [relation.foreignKey]: document.id });
      }

      if (options.include?.length) return model.findByPk(document.id, { include: options.include });
      return withInstanceMethods(document, model);
    },

    async bulkCreate(values = []) {
      const result = [];
      for (const value of values) result.push(await model.create(value));
      return result;
    },

    async updateOne(id, values = {}) {
      const collection = await model.collection();
      const update = removeUndefined({ ...values, updatedAt: new Date() });
      const result = await collection.findOneAndUpdate(
        { id: normalizeWhere({ id }).id },
        { $set: update },
        { returnDocument: "after" },
      );
      const updated = result?.value || result;
      return updated ? model.hydrate(updated) : null;
    },

    async update(values = {}, options = {}) {
      const collection = await model.collection();
      const result = await collection.updateMany(normalizeWhere(options.where), {
        $set: removeUndefined({ ...values, updatedAt: new Date() }),
      });
      return [result.modifiedCount];
    },

    async destroyOne(id) {
      const document = await model.findByPk(id);
      if (!document) return 0;
      for (const relation of relations) {
        await relation.model.destroy({ where: { [relation.foreignKey]: document.id } });
      }
      const collection = await model.collection();
      const result = await collection.deleteOne({ id: document.id });
      return result.deletedCount;
    },

    async destroy(options = {}) {
      const documents = await model.findAll({ where: options.where });
      let deleted = 0;
      for (const document of documents) deleted += await model.destroyOne(document.id);
      return deleted;
    },

    async count(options = {}) {
      const collection = await model.collection();
      return collection.countDocuments(normalizeWhere(options.where));
    },
  };

  return model;
}

export const mongoDatabase = {
  authenticate: pingMongoDatabase,
  async sync() {
    for (const model of mongoDatabase.models) await model.ensureIndexes();
    await pingMongoDatabase();
    return mongoDatabase;
  },
  getQueryInterface() {
    return {
      async showAllTables() {
        const database = await pingMongoDatabase();
        const collections = await database.listCollections({}, { nameOnly: true }).toArray();
        return collections.map(({ name }) => name);
      },
    };
  },
  models: [],
};


import { createMongoModel, mongoDatabase } from "@/lib/mongo-model";

const db = {};

const modelSpecs = {
  HeroBanner: ["HeroBanner"],
  pujas: ["pujas", { unique: ["title", "slug"] }],
  pujaPackages: ["pujaPackages"],
  pujaBanners: ["pujaBanners"],
  pujaFaqs: ["pujaFaqs"],
  pujaOfferings: ["pujaOfferings"],
  pujaBenefits: ["pujaBenefits"],
  templeHistory: ["templeHistory"],
  chadhava: ["chadhava", { unique: ["slug"] }],
  chadhavaBanner: ["chadhavaBanner"],
  chadhavaFaqs: ["chadhavaFaqs"],
  chadhavaPackages: ["chadhavaPackages"],
  chadhavaFocus: ["chadhavaFocus"],
  Aartis: ["aartis"],
  Chalisas: ["chalisas"],
  Festivals: ["festivals"],
  Wishes: ["wishes"],
  Horoscopes: ["horoscopes"],
  Mantras: ["mantras"],
  testimonials: ["testimonials"],
  cart: ["cart"],
  StorefrontOrders: ["storefrontOrders", { unique: ["razorpayOrderId"] }],
  StorefrontProductReviews: ["storefrontProductReviews"],
  StorefrontOtps: ["storefrontOtps", { unique: ["phone"] }],
  StorefrontAddresses: ["storefrontAddresses"],
  CartAddOn: ["cartAddOns"],
  CartPackage: ["cartPackages"],
  Faqs: ["faqs"],
  offerings: ["offerings"],
  commonPujaPackage: ["commonPujaPackages"],
  UserDetails: ["userDetails"],
  Users: ["users", { unique: ["email"] }],
};

for (const [key, [collectionName, options = {}]] of Object.entries(modelSpecs)) {
  db[key] = createMongoModel(key, collectionName, options);
}

function relate(parent, model, as, foreignKey, many = true) {
  db[parent].relations.push({ model: db[model], as, foreignKey, many });
}

relate("pujas", "pujaPackages", "pujaPackages", "pujaId");
relate("pujas", "pujaOfferings", "pujaOfferings", "pujaId");
relate("pujas", "pujaFaqs", "pujaFaqs", "pujaId");
relate("pujas", "pujaBanners", "pujaBanners", "pujaId");
relate("pujas", "templeHistory", "templeHistories", "pujaId");
relate("pujas", "pujaBenefits", "pujaBenefits", "pujaId");

relate("chadhava", "chadhavaPackages", "chadhavaPackages", "chadhavaId");
relate("chadhava", "chadhavaFaqs", "chadhavaFaqs", "chadhavaId");
relate("chadhava", "chadhavaBanner", "chadhavaBanners", "chadhavaId");
relate("chadhava", "chadhavaFocus", "chadhavaFocus", "chadhavaId");

relate("cart", "CartPackage", "package", "cartId", false);
relate("cart", "CartAddOn", "add_ons", "cartId");
relate("cart", "UserDetails", "user_details", "cartId", false);

mongoDatabase.models = Object.values(db);
db.sequelize = mongoDatabase;

export default db;

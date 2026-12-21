import db from "./models/index.js";

try {
  await db.sequelize.sync();
  console.log("MongoDB connected; collection indexes are ready.");
  process.exit(0);
} catch (error) {
  console.error("MongoDB setup failed:", error);
  process.exit(1);
}

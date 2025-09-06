const { Pool } = require("pg")
const fs = require("fs")
const path = require("path")
require("dotenv").config({ path: ".env.local" });
async function setupDatabase() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  })
  console.log("Connecting to database...", process.env)
  try {
    console.log("Setting up EcoPulse database...")

    // Read and execute schema creation script
    const schemaSQL = fs.readFileSync(path.join(__dirname, "01-create-database-schema.sql"), "utf8")

    await pool.query(schemaSQL)
    console.log("✅ Database schema created successfully")

    // Read and execute seed data script
    const seedSQL = fs.readFileSync(path.join(__dirname, "02-seed-sample-data.sql"), "utf8")

    await pool.query(seedSQL)
    console.log("✅ Sample data seeded successfully")

    console.log("🎉 Database setup complete!")
  } catch (error) {
    console.error("❌ Database setup failed:", error)
    process.exit(1)
  } finally {
    await pool.end()
  }
}

setupDatabase()

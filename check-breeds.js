const mysql = require("mysql2/promise");
require("dotenv").config({ path: ".env.local" });

const createConnection = async () => {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DATABASE_HOST || "localhost",
      user: process.env.DATABASE_USER || "root",
      password: process.env.DATABASE_PASSWORD || "",
      database: process.env.DATABASE_NAME || "jack",
    });
    return connection;
  } catch (error) {
    console.error("Database connection error:", error);
    throw error;
  }
};

const checkBreeds = async () => {
  let connection;
  try {
    connection = await createConnection();
    
    // Check specific problematic breeds
    console.log("Checking for Welsh Terrier:");
    const [welsh] = await connection.execute(
      'SELECT breeds, sub_breed, description FROM dogs_description WHERE breeds = ? AND sub_breed = ?',
      ['terrier', 'welsh']
    );
    console.log(welsh);

    console.log("\nChecking for Norwegian Elkhound:");
    const [norwegian] = await connection.execute(
      'SELECT breeds, sub_breed, description FROM dogs_description WHERE breeds = ? AND sub_breed = ?',
      ['elkhound', 'norwegian']
    );
    console.log(norwegian);

    console.log("\nChecking for English Sheepdog:");
    const [english] = await connection.execute(
      'SELECT breeds, sub_breed, description FROM dogs_description WHERE breeds = ? AND sub_breed = ?',
      ['sheepdog', 'english']
    );
    console.log(english);

    console.log("\nAll terrier sub-breeds:");
    const [terriers] = await connection.execute(
      'SELECT breeds, sub_breed FROM dogs_description WHERE breeds = ? AND sub_breed IS NOT NULL AND sub_breed != ""',
      ['terrier']
    );
    terriers.forEach(row => console.log(`- ${row.breeds} (${row.sub_breed})`));

  } catch (error) {
    console.error("Error:", error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

checkBreeds();
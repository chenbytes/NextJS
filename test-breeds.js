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

// Copy the exact function from our API
const getBreedDescription = async (breedString) => {
  let connection;
  try {
    connection = await createConnection();
    
    console.log(`Looking for breed description for: "${breedString}"`);
    
    // Parse breed and sub-breed from URL structure
    const parts = breedString.split('-');
    const mainBreed = parts[0];
    const subBreed = parts[1] || null;
    
    console.log(`Parsed as: mainBreed="${mainBreed}", subBreed="${subBreed}"`);
    
    let query, params;
    
    if (subBreed) {
      // First try to find exact match with both breed and sub-breed
      query = 'SELECT description FROM dogs_description WHERE LOWER(breeds) = LOWER(?) AND LOWER(sub_breed) = LOWER(?)';
      params = [mainBreed, subBreed];
      console.log(`Searching for: breeds="${mainBreed}", sub_breed="${subBreed}"`);
    } else {
      // For main breeds without sub-breed, look for entries where sub_breed is NULL or empty
      query = 'SELECT description FROM dogs_description WHERE LOWER(breeds) = LOWER(?) AND (sub_breed IS NULL OR sub_breed = "")';
      params = [mainBreed];
      console.log(`Searching for main breed: breeds="${mainBreed}" with no sub_breed`);
    }
    
    const [rows] = await connection.execute(query, params);
    
    if (rows.length > 0) {
      console.log(`Found description: ${rows[0].description.substring(0, 50)}...`);
      return rows[0].description;
    }
    
    // If no exact match found and we have a sub-breed, try to find the main breed description
    if (subBreed) {
      console.log(`No exact match found, trying main breed fallback for: "${mainBreed}"`);
      const [fallbackRows] = await connection.execute(
        'SELECT description FROM dogs_description WHERE LOWER(breeds) = LOWER(?) AND (sub_breed IS NULL OR sub_breed = "")',
        [mainBreed]
      );
      if (fallbackRows.length > 0) {
        console.log(`Found fallback description: ${fallbackRows[0].description.substring(0, 50)}...`);
        return fallbackRows[0].description;
      }
    }
    
    console.log(`No description found for: "${breedString}"`);
    return null;
  } catch (error) {
    console.error('Error fetching breed description:', error);
    return null;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

const testBreeds = async () => {
  console.log("Testing breed descriptions...\n");
  
  const testCases = [
    "terrier-dandie",
    "buhund-norwegian", 
    "terrier-welsh",
    "retriever-golden",
    "affenpinscher"
  ];
  
  for (const breedString of testCases) {
    console.log(`=== Testing: ${breedString} ===`);
    const description = await getBreedDescription(breedString);
    console.log(`Result: ${description || "No description found"}\n`);
  }
};

testBreeds();
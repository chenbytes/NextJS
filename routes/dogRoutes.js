const express = require("express");
const axios = require("axios");
const mysql = require("mysql2/promise");

const router = express.Router();

// Database connection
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
    console.error('Database connection error:', error);
    throw error;
  }
};

// Helper function to get breed description from database
const getBreedDescription = async (breedString) => {
  let connection;
  try {
    connection = await createConnection();
    
    console.log(`Looking for breed description for: "${breedString}"`);
    
    // Parse breed and sub-breed from URL structure
    // Dog CEO API URLs can be like: /breed/hound/afghan/images or /breed/retriever/golden/images
    const parts = breedString.split('-'); // Handle cases like "hound-afghan"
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

// GET /api/dog/random
router.get("/random", async (req, res) => {
  try {
    const response = await axios.get("https://dog.ceo/api/breeds/image/random");

    const imageUrl = response.data.message;
    const parts = imageUrl.split("/");
    // URL format: https://images.dog.ceo/breeds/[breed]/[sub-breed]/[filename]
    // or: https://images.dog.ceo/breeds/[breed]/[filename]
    const breed = parts[4] ?? "Unknown";
    const subBreed = parts[5] && !parts[5].includes('.') ? parts[5] : null;
    
    let formattedBreed;
    if (subBreed) {
      formattedBreed = `${breed.charAt(0).toUpperCase() + breed.slice(1)} ${subBreed.charAt(0).toUpperCase() + subBreed.slice(1)}`;
    } else {
      formattedBreed = breed.charAt(0).toUpperCase() + breed.slice(1);
    }
    
    // Get description from database
    const breedString = subBreed ? `${breed}-${subBreed}` : breed;
    const description = await getBreedDescription(breedString);

    res.json({
      breed: formattedBreed,
      image: imageUrl,
      description: description || "No description available for this breed."
    });
  } catch (error) {
    console.error('Error in random endpoint:', error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// GET /api/dog/multiple/:count
router.get("/multiple/:count?", async (req, res) => {
  try {
    const count = req.params.count || 5;
    const response = await axios.get(`https://dog.ceo/api/breeds/image/random/${count}`);

    const dogsWithDescriptions = await Promise.all(
      response.data.message.map(async (url) => {
        const parts = url.split("/");
        // URL format: https://images.dog.ceo/breeds/[breed]/[sub-breed]/[filename]
        // or: https://images.dog.ceo/breeds/[breed]/[filename]
        const breed = parts[4] ?? "Unknown";
        const subBreed = parts[5] && !parts[5].includes('.') ? parts[5] : null;
        
        let formattedBreed;
        if (subBreed) {
          formattedBreed = `${breed.charAt(0).toUpperCase() + breed.slice(1)} ${subBreed.charAt(0).toUpperCase() + subBreed.slice(1)}`;
        } else {
          formattedBreed = breed.charAt(0).toUpperCase() + breed.slice(1);
        }
        
        // Get description from database
        const breedString = subBreed ? `${breed}-${subBreed}` : breed;
        const description = await getBreedDescription(breedString);
        
        return {
          breed: formattedBreed,
          image: url,
          description: description || "No description available for this breed."
        };
      })
    );

    res.json(dogsWithDescriptions);
  } catch (error) {
    console.error('Error in multiple endpoint:', error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// GET /api/dog/impostor
router.get("/impostor", async (req, res) => {
  try {
    const breedRes = await axios.get("https://dog.ceo/api/breeds/list/all");
    const breeds = Object.keys(breedRes.data.message);

    const mainBreed = breeds[Math.floor(Math.random() * breeds.length)];
    let impostorBreed;
    do {
      impostorBreed = breeds[Math.floor(Math.random() * breeds.length)];
    } while (impostorBreed === mainBreed);

    const mainCount = Math.floor(Math.random() * 2) + 3; // 3 or 4
    const mainImgs = [];
    for (let i = 0; i < mainCount; i++) {
      const imgRes = await axios.get(`https://dog.ceo/api/breed/${mainBreed}/images/random`);
      mainImgs.push({
        url: imgRes.data.message,
        isImpostor: false,
      });
    }

    const impostorRes = await axios.get(`https://dog.ceo/api/breed/${impostorBreed}/images/random`);
    const impostorImg = {
      url: impostorRes.data.message,
      isImpostor: true,
    };

    const gameImgs = [...mainImgs, impostorImg].sort(() => Math.random() - 0.5);

    const impostorIndex = gameImgs.findIndex((img) => img.isImpostor);

    res.json({
      images: gameImgs,
      impostorIndex,
      mainBreed,
      impostorBreed,
    });
  } catch (error) {
    res.status(500).json({ error: "Something went wrong" });
  }
});

// GET /api/dog/quiz
router.get("/quiz", async (req, res) => {
  try {
    const mode = Math.random() < 0.5 ? "image-to-breed" : "breed-to-image";

    if (mode === "image-to-breed") {
      // Get a random dog image
      const response = await axios.get("https://dog.ceo/api/breeds/image/random");
      const imageUrl = response.data.message;

      // Extract breed from URL
      const parts = imageUrl.split("/");
      const correctBreed = parts[4]?.replace("-", " ") || "unknown";

      // Get all breeds for wrong choices
      const breedsRes = await axios.get("https://dog.ceo/api/breeds/list/all");
      const allBreeds = Object.keys(breedsRes.data.message)
        .map((breed) => breed.replace("-", " "))
        .filter((breed) => breed !== correctBreed);

      // Shuffle and get 3 wrong breeds
      const shuffledBreeds = allBreeds.sort(() => Math.random() - 0.5);
      const wrongBreeds = shuffledBreeds.slice(0, 3);
      const allChoices = [correctBreed, ...wrongBreeds].sort(() => Math.random() - 0.5);

      res.json({
        mode: "image-to-breed",
        dog: { image: imageUrl, breed: correctBreed },
        choices: allChoices,
      });
    } else {
      // Get multiple random images for breed-to-image mode
      const promises = Array.from({ length: 4 }, () =>
        axios.get("https://dog.ceo/api/breeds/image/random")
      );

      const results = await Promise.all(promises);
      const validResults = results.filter((r) => r.data.status === "success");

      if (validResults.length >= 4) {
        const correctData = validResults[0];
        const correctParts = correctData.data.message.split("/");
        const correctBreed = correctParts[4]?.replace("-", " ") || "unknown";

        const allChoices = validResults.slice(0, 4).map((result, index) => {
          const parts = result.data.message.split("/");
          const breed = parts[4]?.replace("-", " ") || `breed-${index}`;
          return {
            image: result.data.message,
            breed: breed,
            imageLoaded: false,
          };
        });

        // Shuffle choices
        const shuffledChoices = allChoices.sort(() => Math.random() - 0.5);

        res.json({
          mode: "breed-to-image",
          dog: { breed: correctBreed },
          choices: shuffledChoices,
        });
      } else {
        throw new Error("Not enough valid images");
      }
    }
  } catch (error) {
    res.status(500).json({ error: "Something went wrong fetching quiz data" });
  }
});

// GET /api/dog/all-breeds
router.get("/all-breeds", async (req, res) => {
  try {
    // Get all available breeds
    const breedsResponse = await axios.get("https://dog.ceo/api/breeds/list/all");
    const breedsData = breedsResponse.data.message;
    const breeds = Object.keys(breedsData);
    
    // Process breeds in batches to avoid overwhelming the API
    const batchSize = 10;
    const dogs = [];
    
    for (let i = 0; i < breeds.length; i += batchSize) {
      const batch = breeds.slice(i, i + batchSize);
      
      const batchPromises = batch.map(async (breed) => {
        try {
          const imageResponse = await axios.get(`https://dog.ceo/api/breed/${breed}/images/random`);
          if (imageResponse.data.status === "success") {
            const imageUrl = imageResponse.data.message;
            const parts = imageUrl.split("/");
            // URL format: https://images.dog.ceo/breeds/[breed]/[sub-breed]/[filename]
            // or: https://images.dog.ceo/breeds/[breed]/[filename]
            const breedName = parts[4] ?? breed;
            const subBreed = parts[5] && !parts[5].includes('.') ? parts[5] : null;
            
            let formattedBreed;
            if (subBreed) {
              formattedBreed = `${breedName.charAt(0).toUpperCase() + breedName.slice(1)} ${subBreed.charAt(0).toUpperCase() + subBreed.slice(1)}`;
            } else {
              formattedBreed = breedName.charAt(0).toUpperCase() + breedName.slice(1).replace(/[-_]/g, " ");
            }
            
            // Get description from database
            const breedString = subBreed ? `${breedName}-${subBreed}` : breedName;
            const description = await getBreedDescription(breedString);
            
            return {
              breed: formattedBreed,
              image: imageResponse.data.message,
              description: description || "No description available for this breed."
            };
          }
          return null;
        } catch (error) {
          console.error(`Failed to fetch image for breed: ${breed}`, error.message);
          return null;
        }
      });

      const batchResults = await Promise.all(batchPromises);
      const validResults = batchResults.filter(dog => dog !== null);
      dogs.push(...validResults);
      
      // Small delay between batches to be respectful to the API
      if (i + batchSize < breeds.length) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    res.json(dogs);
  } catch (error) {
    console.error("Error in all-breeds endpoint:", error.message);
    res.status(500).json({ error: "Something went wrong fetching all breeds" });
  }
});

module.exports = router;

const express = require("express");
const axios = require("axios");

const router = express.Router();

// GET /api/dog/random
router.get("/random", async (req, res) => {
  try {
    const response = await axios.get("https://dog.ceo/api/breeds/image/random");

    const imageUrl = response.data.message;
    const parts = imageUrl.split("/");
    const breed = parts[4] ?? "Unknown";

    res.json({
      breed: breed.charAt(0).toUpperCase() + breed.slice(1),
      image: imageUrl,
    });
  } catch (error) {
    res.status(500).json({ error: "Something went wrong" });
  }
});

// GET /api/dog/multiple/:count
router.get("/multiple/:count?", async (req, res) => {
  try {
    const count = req.params.count || 5;
    const response = await axios.get(`https://dog.ceo/api/breeds/image/random/${count}`);

    const dogs = response.data.message.map((url) => {
      const parts = url.split("/");
      const breed = parts[4] ?? "Unknown";
      return {
        breed: breed.charAt(0).toUpperCase() + breed.slice(1),
        image: url,
      };
    });

    res.json(dogs);
  } catch (error) {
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

module.exports = router;

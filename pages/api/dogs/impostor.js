// pages/api/dogs/impostor.js

export default async function handler(req, res) {
  try {
    const breedRes = await fetch("https://dog.ceo/api/breeds/list/all");
    if (!breedRes.ok) return res.status(500).json({ error: "Failed to fetch breeds" });

    const breeds = Object.keys((await breedRes.json()).message);
    const mainBreed = breeds[Math.floor(Math.random() * breeds.length)];

    let impostorBreed;
    do {
      impostorBreed = breeds[Math.floor(Math.random() * breeds.length)];
    } while (impostorBreed === mainBreed);

    const mainCount = Math.floor(Math.random() * 2) + 3; // 3 or 4
    const mainImgs = [];
    for (let i = 0; i < mainCount; i++) {
      const imgRes = await fetch(`https://dog.ceo/api/breed/${mainBreed}/images/random`);
      if (!imgRes.ok) return res.status(500).json({ error: "Failed to fetch images" });
      const url = (await imgRes.json()).message;
      mainImgs.push({ url, isImpostor: false });
    }

    const impostorRes = await fetch(`https://dog.ceo/api/breed/${impostorBreed}/images/random`);
    if (!impostorRes.ok) return res.status(500).json({ error: "Failed to fetch impostor image" });
    const impostorImg = { url: (await impostorRes.json()).message, isImpostor: true };

    const gameImgs = [...mainImgs, impostorImg];
    gameImgs.sort(() => Math.random() - 0.5); // shuffle

    const impostorIndex = gameImgs.findIndex((img) => img.isImpostor);

    res.status(200).json({
      images: gameImgs,
      impostorIndex,
      mainBreed,
      impostorBreed,
    });
  } catch (error) {
    res.status(500).json({ error: "Something went wrong" });
  }
}

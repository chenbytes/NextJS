// pages/api/dogs/multiple.js

export default async function handler(req, res) {
  const count = parseInt(req.query.count) || 5;

  try {
    const response = await fetch(`https://dog.ceo/api/breeds/image/random/${count}`);
    if (!response.ok) {
      return res.status(500).json({ error: "Failed to fetch dogs" });
    }

    const images = (await response.json()).message;

    const dogs = images.map((url) => {
      const parts = url.split("/");
      const breed = parts[4] || "Unknown";
      return {
        breed: breed.charAt(0).toUpperCase() + breed.slice(1),
        image: url,
      };
    });

    res.status(200).json(dogs);
  } catch (error) {
    res.status(500).json({ error: "Something went wrong" });
  }
}

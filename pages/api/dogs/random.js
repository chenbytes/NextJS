// pages/api/dogs/random.js

export default async function handler(req, res) {
  try {
    const response = await fetch("https://dog.ceo/api/breeds/image/random");
    if (!response.ok) {
      return res.status(500).json({ error: "Failed to fetch dog" });
    }

    const data = await response.json();
    const imageUrl = data.message;
    const parts = imageUrl.split("/");
    const breed = parts[4] || "Unknown";

    res.status(200).json({
      breed: breed.charAt(0).toUpperCase() + breed.slice(1),
      image: imageUrl,
    });
  } catch (error) {
    res.status(500).json({ error: "Something went wrong" });
  }
}

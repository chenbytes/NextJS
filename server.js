const express = require("express");
const next = require("next");
const dogRoutes = require("./routes/dogRoutes");

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

console.log("Starting server preparation...");

app.prepare().then(() => {
  console.log("Next.js app prepared successfully");
  const server = express();

  server.use(express.json());
  server.use(express.urlencoded({ extended: true }));

  // Express backend APIs
  server.use("/api/dog", dogRoutes);

  // Add error handling middleware
  server.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal Server Error', message: err.message });
  });

  server.all("*", (req, res) => handle(req, res));

  server.listen(3000, (err) => {
    if (err) {
      console.error("Server startup error:", err);
      throw err;
    }
    console.log("> Ready on http://localhost:3000");
    console.log("> API routes available at /api/dog/*");
  });
}).catch((err) => {
  console.error("Error preparing Next.js app:", err);
  process.exit(1);
});

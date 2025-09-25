const express = require("express");
const next = require("next");
const dogRoutes = require("./routes/dogRoutes");

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = express();

  // Add JSON parsing middleware
  server.use(express.json());
  server.use(express.urlencoded({ extended: true }));

  // Express backend APIs
  server.use("/api/dog", dogRoutes);

  // Let Next.js handle the rest (frontend)
  server.all("*", (req, res) => handle(req, res));

  server.listen(3000, (err) => {
    if (err) throw err;
    console.log("> Ready on http://localhost:3000");
    console.log("> API routes available at /api/dog/*");
  });
});

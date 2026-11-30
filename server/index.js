// SERVER: Express application
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ordersRouter from "./routes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json()); // parse JSON request bodies

// Simple logger middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Frontend: serve index.html, style.css, script.js from the public folder
app.use(express.static(path.join(__dirname, "..", "public")));

// Backend: REST API
app.use("/api/orders", ordersRouter);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

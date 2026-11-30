// ROUTES: REST endpoints for /api/orders
import { Router } from "express";
import * as store from "./store.js";

const router = Router();

// GET /api/orders → all orders
router.get("/", (req, res) => {
  res.json(store.getAll());
});

// GET /api/orders/AZ-1001 → a single order (tracking)
router.get("/:id", (req, res) => {
  const order = store.getById(req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  res.json(order);
});

// POST /api/orders → create a new order
router.post("/", (req, res) => {
  const { customer, product, address } = req.body;
  if (!customer || !product || !address) {
    return res.status(400).json({ error: "Please fill in all fields" });
  }
  res.status(201).json(store.create({ customer, product, address }));
});

// PATCH /api/orders/AZ-1001/next → move to the next stage
router.patch("/:id/next", (req, res) => {
  const order = store.nextStage(req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  res.json(order);
});

export default router;

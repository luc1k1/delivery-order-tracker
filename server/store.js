// STORE (Repository pattern): the only module that works with data.
// Orders are saved in the data/orders.json file.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FILE = path.join(__dirname, "data", "orders.json");

export const LAST_STAGE = 4; // 0..4 → 5 stages

function hoursAgo(h) {
  return new Date(Date.now() - h * 60 * 60 * 1000).toISOString();
}

// If the file doesn't exist, it is created with demo orders
const seed = [
  { id: "AZ-1001", customer: "Aysel Mammadova", product: "Lenovo Laptop", address: "Baku, Nizami St. 12", stage: 3, history: [hoursAgo(30), hoursAgo(26), hoursAgo(8), hoursAgo(2)] },
  { id: "AZ-1002", customer: "Rauf Aliyev", product: "Sony Headphones", address: "Sumgait, 5th district", stage: 4, history: [hoursAgo(72), hoursAgo(70), hoursAgo(50), hoursAgo(30), hoursAgo(26)] },
  { id: "AZ-1003", customer: "Leyla Huseynova", product: "Book set", address: "Ganja, Ataturk Ave. 40", stage: 1, history: [hoursAgo(5), hoursAgo(1)] },
  { id: "AZ-1004", customer: "Murad Guliyev", product: "Smart watch", address: "Baku, Yasamal district", stage: 0, history: [hoursAgo(0.5)] },
  { id: "AZ-1005", customer: "Nigar Karimova", product: "Coffee machine", address: "Baku, Khatai district", stage: 2, history: [hoursAgo(20), hoursAgo(15), hoursAgo(3)] },
];

function readAll() {
  if (!fs.existsSync(FILE)) {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(seed, null, 2));
  }
  return JSON.parse(fs.readFileSync(FILE, "utf-8"));
}

function writeAll(orders) {
  fs.writeFileSync(FILE, JSON.stringify(orders, null, 2));
}

// ===== Public functions =====

export function getAll() {
  return readAll();
}

export function getById(id) {
  return readAll().find((o) => o.id === id.toUpperCase());
}

export function create({ customer, product, address }) {
  const orders = readAll();
  const newOrder = {
    id: "AZ-" + (1000 + orders.length + 1),
    customer,
    product,
    address,
    stage: 0,
    history: [new Date().toISOString()],
  };
  orders.unshift(newOrder);
  writeAll(orders);
  return newOrder;
}

export function nextStage(id) {
  const orders = readAll();
  const order = orders.find((o) => o.id === id);
  if (!order) return null;

  if (order.stage < LAST_STAGE) {
    order.stage += 1;
    order.history.push(new Date().toISOString());
    writeAll(orders);
  }
  return order;
}

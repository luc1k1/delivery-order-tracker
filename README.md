# 📦 Delivery Order Tracker

A web application that tracks delivery orders and shows their status stage by stage.

**Stack:** HTML, CSS, JavaScript (frontend) · Node.js + Express (backend) · JSON file storage

## Features

- Track an order by its tracking number (e.g. `AZ-1001`)
- List of 5 delivery stages with timestamps
- Move an order to the next stage
- Create new orders
- Table of all orders
- Data is persisted on the server

## Delivery stages

`Order placed → Preparing → Handed to courier → On the way → Delivered`

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3001

## Project structure

```
public/            Frontend
  index.html       Page structure
  style.css        Styles
  script.js        Logic: load, show, search, add, next stage
server/            Backend (Express)
  index.js         App setup, middleware, static files
  routes.js        REST API routes
  store.js         Data access layer (repository)
```

## API

| Method | Endpoint                  | Description               |
|--------|---------------------------|---------------------------|
| GET    | `/api/orders`             | Get all orders            |
| GET    | `/api/orders/:id`         | Get one order by ID       |
| POST   | `/api/orders`             | Create a new order        |
| PATCH  | `/api/orders/:id/next`    | Move order to next stage  |

## References

- *Node.js Design Patterns, 3rd Edition* — Mario Casciaro, Luciano Mammino (Packt)
- MDN Web Docs — HTML, CSS and JavaScript

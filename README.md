# 📦 Delivery Order Tracker

A web application that tracks delivery orders and shows their status stage by stage.

**Stack:** React 18 · CSS · Node.js + Express · JSON file storage

## Features

- Track an order by its tracking number (e.g. `AZ-1001`)
- 5 delivery stages with timestamps and animations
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
  index.html       Loads React, Babel and app.jsx
  app.jsx          React: useOrders hook and components
  style.css        Design tokens, layout and animations
server/            Backend (Express)
  index.js         App setup, middleware, static files
  routes.js        REST API routes
  store.js         Data access layer (repository)
Delivery_Tracker_Lite_Code.pptx   Presentation: code walkthrough
```

## API

| Method | Endpoint                  | Description               |
|--------|---------------------------|---------------------------|
| GET    | `/api/orders`             | Get all orders            |
| GET    | `/api/orders/:id`         | Get one order by ID       |
| POST   | `/api/orders`             | Create a new order        |
| PATCH  | `/api/orders/:id/next`    | Move order to next stage  |

## Authors

Rasul Eyvazli · Kamal Shahmuradov

## References

- *Learning React, 2nd Edition* — Alex Banks, Eve Porcello (O'Reilly)
- *Node.js Design Patterns, 3rd Edition* — Mario Casciaro, Luciano Mammino (Packt)
- MDN Web Docs — HTML, CSS and JavaScript

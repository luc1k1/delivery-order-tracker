# 📦 Delivery Order Tracker

A web application that tracks delivery orders and shows their status stage by stage.

**Stack:** React 18 (simple version) and vanilla JavaScript (Pro version) · CSS · Node.js + Express · JSON file storage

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

Open:

- Simple version (React) — http://localhost:3001
- Pro version (vanilla JavaScript with lots of effects) — http://localhost:3001/pro.html

## Project structure

```
public/            Frontend
  index.html       Simple version: loads React and app.jsx
  app.jsx          Simple version: React components
  style.css        Simple version: styles and animations
  pro.html         Pro version page
  pro.css          Pro version styles
  pro.js           Pro version logic and effects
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

- *Learning React, 2nd Edition* — Alex Banks, Eve Porcello (O'Reilly)
- *Node.js Design Patterns, 3rd Edition* — Mario Casciaro, Luciano Mammino (Packt)
- MDN Web Docs — HTML, CSS and JavaScript

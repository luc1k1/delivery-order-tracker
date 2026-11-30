// ===== DATA =====

// The 5 delivery stages. An order's "stage" is a number 0..4 (index in this list)
const STAGES = ["Order placed", "Preparing", "Handed to courier", "On the way", "Delivered"];

let orders = [];      // all orders from the server
let current = null;   // the order that is open now


// ===== STEP 1. Load all orders from the server =====
async function loadOrders() {
  const res = await fetch("/api/orders");
  orders = await res.json();
  showTable();
}


// ===== STEP 2. Show all orders in the table =====
function showTable() {
  const table = document.getElementById("ordersTable");
  table.innerHTML = ""; // clear old rows

  for (const order of orders) {
    const row = table.insertRow();
    row.insertCell().textContent = order.id;
    row.insertCell().textContent = order.customer;
    row.insertCell().textContent = order.product;
    row.insertCell().innerHTML = `<span class="badge s${order.stage}">${STAGES[order.stage]}</span>`;
    row.onclick = () => showOrder(order); // click on a row → open the order
  }
}


// ===== STEP 3. Show one order with its stages =====
function showOrder(order) {
  current = order;

  // text info
  document.getElementById("orderId").textContent = "Order " + order.id;
  document.getElementById("orderInfo").textContent = `${order.customer} · ${order.product} · ${order.address}`;

  // colored status badge
  const status = document.getElementById("orderStatus");
  status.className = "badge s" + order.stage;
  status.textContent = STAGES[order.stage];

  // 5 stages: each gets class "done", "current" or nothing — CSS draws the rest
  document.getElementById("stages").innerHTML = STAGES.map((name, i) => {
    let cls = "";
    if (i < order.stage) cls = "done";
    if (i === order.stage) cls = "current";

    const time = order.history[i] ? new Date(order.history[i]).toLocaleString() : "";
    return `<li class="${cls}">${name}<small>${time}</small></li>`;
  }).join("");

  // no "next stage" after Delivered
  document.getElementById("nextBtn").disabled = order.stage === STAGES.length - 1;
  document.getElementById("details").hidden = false;
}


// ===== STEP 4. Search by tracking number =====
document.getElementById("searchForm").onsubmit = (e) => {
  e.preventDefault(); // don't reload the page
  const id = e.target.search.value.trim().toUpperCase();
  const order = orders.find((o) => o.id === id);

  if (order) {
    document.getElementById("message").textContent = "";
    showOrder(order);
  } else {
    document.getElementById("message").textContent = "Order not found";
  }
};


// ===== STEP 5. "Next stage" button =====
document.getElementById("nextBtn").onclick = async () => {
  const res = await fetch(`/api/orders/${current.id}/next`, { method: "PATCH" });
  const updated = await res.json();

  orders = orders.map((o) => (o.id === updated.id ? updated : o)); // replace the old order
  showTable();
  showOrder(updated);
};


// ===== STEP 6. Add a new order =====
document.getElementById("orderForm").onsubmit = async (e) => {
  e.preventDefault();
  const form = e.target;

  const res = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customer: form.customer.value,
      product: form.product.value,
      address: form.address.value,
    }),
  });

  orders.unshift(await res.json()); // add to the top
  form.reset();
  showTable();
};


// ===== START =====
loadOrders();

// =====================================================================
//  DELIVERY ORDER TRACKER — React version
//  Components: App → Header, OrderCard, NewOrderForm, OrdersTable, Badge
// =====================================================================

const { useState, useEffect } = React;

// The 5 delivery stages. An order's "stage" is a number 0..4 (index in this list)
const STAGES = ["Order placed", "Preparing", "Handed to courier", "On the way", "Delivered"];


// ===== API — requests to the server =====
const api = {
  getOrders: () => fetch("/api/orders").then((res) => res.json()),

  nextStage: (id) => fetch(`/api/orders/${id}/next`, { method: "PATCH" }).then((res) => res.json()),

  addOrder: (data) =>
    fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((res) => res.json()),
};


// ===== COMPONENT 1. Badge — colored status =====
function Badge({ stage }) {
  return <span className={"badge s" + stage}>{STAGES[stage]}</span>;
}


// ===== COMPONENT 2. Header — title, moving truck, search =====
function Header({ onSearch, message }) {
  const [text, setText] = useState("");

  function handleSubmit(e) {
    e.preventDefault(); // don't reload the page
    onSearch(text.trim().toUpperCase());
  }

  return (
    <header className="hero">
      <a className="switch" href="/pro.html">✨ Pro version →</a>
      <h1>Delivery Order Tracker</h1>
      <p>Enter your tracking number to see where your order is</p>

      <div className="road">
        <span className="truck">🚚</span>
      </div>

      <form className="search" onSubmit={handleSubmit}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. AZ-1001" />
        <button>Track</button>
      </form>
      <p id="message">{message}</p>
    </header>
  );
}


// ===== COMPONENT 3. OrderCard — one order with its 5 stages =====
function OrderCard({ order, onNext }) {
  const isDelivered = order.stage === STAGES.length - 1;

  return (
    <section id="details" className="card">
      <div className="order-head">
        <h2>Order {order.id}</h2>
        <Badge stage={order.stage} />
      </div>
      <p className="muted">{order.customer} · {order.product} · {order.address}</p>

      {/* new key → React draws the list again → CSS animations play again */}
      <ol id="stages" key={order.id + order.stage}>
        {STAGES.map((name, i) => {
          let cls = "";
          if (i < order.stage) cls = "done";      // already passed → green
          if (i === order.stage) cls = "current"; // now → purple, pulses

          const time = order.history[i];
          return (
            <li key={name} className={cls}>
              {name}
              <small>{time ? new Date(time).toLocaleString() : ""}</small>
            </li>
          );
        })}
      </ol>

      <button onClick={onNext} disabled={isDelivered}>
        {isDelivered ? "Delivered ✅" : "Next stage →"}
      </button>
    </section>
  );
}


// ===== COMPONENT 4. NewOrderForm — controlled form =====
function NewOrderForm({ onAdd }) {
  const empty = { customer: "", product: "", address: "" };
  const [form, setForm] = useState(empty);

  // every input change updates the state
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    await onAdd(form);
    setForm(empty); // clear the form
  }

  return (
    <section className="card">
      <h2>📝 New order</h2>
      <form className="form" onSubmit={handleSubmit}>
        <input name="customer" value={form.customer} onChange={handleChange} placeholder="Customer name" required />
        <input name="product" value={form.product} onChange={handleChange} placeholder="Product" required />
        <input name="address" value={form.address} onChange={handleChange} placeholder="Address" required />
        <button>Add order</button>
      </form>
    </section>
  );
}


// ===== COMPONENT 5. OrdersTable — all orders =====
function OrdersTable({ orders, onSelect }) {
  return (
    <section className="card">
      <h2>📋 All orders</h2>
      <table>
        <thead>
          <tr><th>ID</th><th>Customer</th><th>Product</th><th>Status</th></tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} onClick={() => onSelect(order.id)}>
              <td>{order.id}</td>
              <td>{order.customer}</td>
              <td>{order.product}</td>
              <td><Badge stage={order.stage} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}


// ===== COMPONENT 6. App — keeps all the state and the logic =====
function App() {
  const [orders, setOrders] = useState([]);           // all orders
  const [currentId, setCurrentId] = useState(null);   // the open order
  const [message, setMessage] = useState("");         // "Order not found"

  // load orders once, when the page opens
  useEffect(() => {
    api.getOrders().then(setOrders);
  }, []);

  const current = orders.find((o) => o.id === currentId);

  function search(id) {
    if (orders.some((o) => o.id === id)) {
      setCurrentId(id);
      setMessage("");
    } else {
      setMessage("Order not found");
    }
  }

  async function nextStage() {
    const updated = await api.nextStage(currentId);
    setOrders(orders.map((o) => (o.id === updated.id ? updated : o))); // replace the old order
  }

  async function addOrder(data) {
    const order = await api.addOrder(data);
    setOrders([order, ...orders]); // add to the top
  }

  return (
    <>
      <Header onSearch={search} message={message} />

      <main>
        {current && <OrderCard order={current} onNext={nextStage} />}

        <div className="columns">
          <NewOrderForm onAdd={addOrder} />
          <OrdersTable orders={orders} onSelect={setCurrentId} />
        </div>
      </main>

      <footer>Delivery Order Tracker · React, CSS, Node.js</footer>
    </>
  );
}


// ===== START: draw <App /> inside <div id="root"> =====
ReactDOM.createRoot(document.getElementById("root")).render(<App />);

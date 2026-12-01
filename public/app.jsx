// =====================================================================
//  DELIVERY ORDER TRACKER — React (lite)
//  App → Header, OrderCard → StageList, NewOrderForm, OrdersTable, Badge
// =====================================================================

const { useState, useEffect } = React;

const STAGES = [
  { name: "Order placed",      icon: "📝" },
  { name: "Preparing",         icon: "📦" },
  { name: "Handed to courier", icon: "🏬" },
  { name: "On the way",        icon: "🚚" },
  { name: "Delivered",         icon: "✅" },
];
const LAST_STAGE = STAGES.length - 1;


// ===== API =====

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

const api = {
  getOrders: () => request("/api/orders"),
  nextStage: (id) => request(`/api/orders/${id}/next`, { method: "PATCH" }),
  addOrder: (order) => request("/api/orders", { method: "POST", body: JSON.stringify(order) }),
};


// ===== HELPERS =====

const formatTime = (iso) =>
  new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

function stageStatus(index, current) {
  if (index < current) return "done";
  if (index === current) return "current";
  return "pending";
}


// ===== HOOK: all order data and actions in one place =====

function useOrders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getOrders().then(setOrders).catch((err) => setError(err.message));
  }, []);

  async function advance(id) {
    const updated = await api.nextStage(id);
    setOrders((list) => list.map((o) => (o.id === updated.id ? updated : o)));
  }

  async function create(data) {
    const order = await api.addOrder(data);
    setOrders((list) => [order, ...list]);
    return order;
  }

  return { orders, error, advance, create };
}


// ===== COMPONENTS =====

function Badge({ stage }) {
  return <span className={`badge badge--${stage}`}>{STAGES[stage].name}</span>;
}

function Header({ onSearch, message }) {
  const [query, setQuery] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    onSearch(query.trim().toUpperCase());
  }

  return (
    <header className="hero">
      <h1 className="hero__title">Delivery Order Tracker</h1>
      <p className="hero__subtitle">Enter a tracking number to see where your order is</p>

      <div className="road"><span className="road__truck">🚚</span></div>

      <form className="search" onSubmit={handleSubmit}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. AZ-1001"
          aria-label="Tracking number"
        />
        <button className="btn">Track</button>
      </form>
      <p className="hero__message" role="alert">{message}</p>
    </header>
  );
}

function StageList({ order }) {
  return (
    // a new key on every stage change → the list mounts again → CSS animations replay
    <ol className="stages" key={`${order.id}-${order.stage}`}>
      {STAGES.map((stage, i) => {
        const time = order.history[i];
        return (
          <li key={stage.name} className={`stage stage--${stageStatus(i, order.stage)}`} style={{ "--i": i }}>
            <span className="stage__dot">{stage.icon}</span>
            <span className="stage__name">{stage.name}</span>
            <time className="stage__time">{time ? formatTime(time) : "—"}</time>
          </li>
        );
      })}
    </ol>
  );
}

function OrderCard({ order, onNext }) {
  const [busy, setBusy] = useState(false);
  const delivered = order.stage === LAST_STAGE;

  async function handleNext() {
    setBusy(true);
    try {
      await onNext(order.id);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card order">
      <div className="order__head">
        <h2>Order {order.id}</h2>
        <Badge stage={order.stage} />
      </div>
      <p className="muted">{order.customer} · {order.product} · {order.address}</p>

      <StageList order={order} />

      <button className="btn" onClick={handleNext} disabled={delivered || busy}>
        {delivered ? "Delivered ✓" : "Next stage →"}
      </button>
    </section>
  );
}

const FIELDS = [
  { name: "customer", placeholder: "Customer name" },
  { name: "product",  placeholder: "Product" },
  { name: "address",  placeholder: "Address" },
];
const EMPTY_FORM = { customer: "", product: "", address: "" };

function NewOrderForm({ onAdd }) {
  const [form, setForm] = useState(EMPTY_FORM);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    await onAdd(form);
    setForm(EMPTY_FORM);
  }

  return (
    <section className="card">
      <h2>New order</h2>
      <form className="form" onSubmit={handleSubmit}>
        {FIELDS.map((field) => (
          <input key={field.name} {...field} value={form[field.name]} onChange={handleChange} required />
        ))}
        <button className="btn">Add order</button>
      </form>
    </section>
  );
}

function OrdersTable({ orders, selectedId, onSelect }) {
  return (
    <section className="card">
      <h2>All orders</h2>
      <table className="table">
        <thead>
          <tr><th>ID</th><th>Customer</th><th>Product</th><th>Status</th></tr>
        </thead>
        <tbody>
          {orders.map((order, i) => (
            <tr
              key={order.id}
              className={order.id === selectedId ? "is-active" : ""}
              style={{ "--i": i }}
              onClick={() => onSelect(order.id)}
            >
              <td className="table__id">{order.id}</td>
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


// ===== APP =====

function App() {
  const { orders, error, advance, create } = useOrders();
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState("");

  const selected = orders.find((o) => o.id === selectedId);

  function search(id) {
    const found = orders.some((o) => o.id === id);
    setSelectedId(found ? id : null);
    setMessage(found ? "" : "Order not found");
  }

  async function addOrder(data) {
    const order = await create(data);
    setSelectedId(order.id);
  }

  return (
    <>
      <Header onSearch={search} message={message || error} />

      <main>
        {selected && <OrderCard order={selected} onNext={advance} />}

        <div className="columns">
          <NewOrderForm onAdd={addOrder} />
          <OrdersTable orders={orders} selectedId={selectedId} onSelect={setSelectedId} />
        </div>
      </main>

      <footer>Delivery Order Tracker · React · Node.js</footer>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);

// =====================================================================
//  DELIVERY TRACKER PRO
//  Same backend as the simple version, but with lots of JS effects.
// =====================================================================


// ===== 1. DATA AND STATE =====

const STAGES = [
  { name: "Order placed",      icon: "📝" },
  { name: "Preparing",         icon: "📦" },
  { name: "Handed to courier", icon: "🏬" },
  { name: "On the way",        icon: "🚚" },
  { name: "Delivered",         icon: "✅" },
];
const LAST = STAGES.length - 1;

let orders = [];       // all orders from the server
let filter = "all";    // selected chip: "all" or a stage number
let query = "";        // text in the search box
let openId = null;     // id of the order in the modal

// true if the user asked the system for less motion
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;


// ===== 2. SMALL HELPERS =====

const $ = (selector) => document.querySelector(selector);

// makes user text safe to put inside HTML
function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// "2026-11-30T10:00:00Z" → "3 h ago"
function timeAgo(iso) {
  const sec = (Date.now() - new Date(iso)) / 1000;
  if (sec < 60) return "just now";
  if (sec < 3600) return Math.floor(sec / 60) + " min ago";
  if (sec < 86400) return Math.floor(sec / 3600) + " h ago";
  return Math.floor(sec / 86400) + " d ago";
}

const percent = (order) => (order.stage / LAST) * 100;
const badge = (order) => `<span class="badge s${order.stage}">${STAGES[order.stage].name}</span>`;


// ===== 3. API — talking to the server =====

async function api(url, options) {
  const res = await fetch(url, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

const getOrders = () => api("/api/orders");
const nextStage = (id) => api(`/api/orders/${id}/next`, { method: "PATCH" });
const addOrder = (data) =>
  api("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });


// ===== 4. PARTICLES BACKGROUND (canvas) =====
// Dots float around, close dots are connected with lines,
// and dots near the mouse connect to it.

function startBackground() {
  const canvas = $("#bg");
  const ctx = canvas.getContext("2d");
  const mouse = { x: -1000, y: -1000 };
  let dots = [];

  function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    dots = Array.from({ length: Math.min(90, innerWidth / 15) }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
    }));
  }

  function line(a, b, maxDist) {
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    if (dist > maxDist) return;
    ctx.strokeStyle = `rgba(139, 92, 246, ${1 - dist / maxDist})`;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const d of dots) {
      d.x += d.vx;
      d.y += d.vy;
      if (d.x < 0 || d.x > canvas.width) d.vx *= -1;   // bounce from edges
      if (d.y < 0 || d.y > canvas.height) d.vy *= -1;

      ctx.fillStyle = "rgba(196, 181, 253, 0.7)";
      ctx.beginPath();
      ctx.arc(d.x, d.y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.lineWidth = 0.6;
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) line(dots[i], dots[j], 110);
      line(dots[i], mouse, 180);
    }

    requestAnimationFrame(frame);
  }

  addEventListener("resize", resize);
  addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  resize();
  frame();
}


// ===== 5. TYPING TEXT IN THE HERO =====

function startTyping() {
  const phrases = [
    "Enter a tracking number like AZ-1001",
    "Watch your order move stage by stage",
    "Create orders and push them forward",
  ];
  const el = $("#typing");
  let p = 0, i = 0, deleting = false;

  function tick() {
    const text = phrases[p];
    i += deleting ? -1 : 1;
    el.textContent = text.slice(0, i);

    let delay = deleting ? 30 : 60;
    if (!deleting && i === text.length) { deleting = true; delay = 1800; }   // pause at the end
    if (deleting && i === 0) { deleting = false; p = (p + 1) % phrases.length; delay = 400; }
    setTimeout(tick, delay);
  }
  tick();
}


// ===== 6. NUMBERS THAT COUNT UP =====

function countTo(el, target) {
  const start = Number(el.textContent);
  const t0 = performance.now();

  function step(now) {
    const p = Math.min((now - t0) / 900, 1);   // 0 → 1 in 0.9 s
    const eased = 1 - Math.pow(1 - p, 3);      // fast start, slow end
    el.textContent = Math.round(start + (target - start) * eased);
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function renderStats() {
  countTo($("#statTotal"), orders.length);
  countTo($("#statProcessing"), orders.filter((o) => o.stage < 3).length);
  countTo($("#statWay"), orders.filter((o) => o.stage === 3).length);
  countTo($("#statDelivered"), orders.filter((o) => o.stage === LAST).length);
}


// ===== 7. FILTER CHIPS =====

function renderChips() {
  const chips = [["all", "All", orders.length]];
  STAGES.forEach((s, i) => chips.push([String(i), s.icon + " " + s.name, orders.filter((o) => o.stage === i).length]));

  $("#chips").innerHTML = chips
    .map(([value, label, count]) =>
      `<button class="chip ${filter === value ? "active" : ""}" data-filter="${value}">${label} <i>${count}</i></button>`)
    .join("");
}

$("#chips").onclick = (e) => {
  const chip = e.target.closest("[data-filter]");
  if (!chip) return;
  filter = chip.dataset.filter;
  renderChips();
  renderOrders();
};


// ===== 8. ORDER CARDS =====

function matches(order) {
  const byStage = filter === "all" || order.stage === Number(filter);
  const text = `${order.id} ${order.customer} ${order.product} ${order.address}`.toLowerCase();
  return byStage && text.includes(query.toLowerCase());
}

function renderOrders() {
  const list = orders.filter(matches);
  $("#empty").hidden = list.length > 0;

  $("#orders").innerHTML = list
    .map((o, i) => `
      <article class="order tilt" data-id="${o.id}" style="animation-delay: ${i * 0.06}s">
        <div class="order-top">
          <span class="order-id">${o.id}</span>
          ${badge(o)}
        </div>
        <h3>${esc(o.product)}</h3>
        <p class="muted">👤 ${esc(o.customer)}</p>
        <p class="muted">📍 ${esc(o.address)}</p>
        <div class="bar">
          <div class="bar-fill" style="--w: ${percent(o)}%"></div>
        </div>
        <div class="order-bottom">
          <span>${STAGES[o.stage].icon} Stage ${o.stage + 1} of ${STAGES.length}</span>
          <span>${timeAgo(o.history[o.stage])}</span>
        </div>
      </article>`)
    .join("");

  document.querySelectorAll(".order").forEach(addTilt);
}

$("#orders").onclick = (e) => {
  const card = e.target.closest(".order");
  if (card) openOrder(card.dataset.id);
};

function renderAll() {
  renderStats();
  renderChips();
  renderOrders();
}


// ===== 9. 3D TILT + GLOW SPOT — cards lean towards the mouse =====

function addTilt(el) {
  if (calm) return;
  el.onmousemove = (e) => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;   // -0.5 … 0.5
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;

    // tell CSS where the mouse is → CSS draws a glowing spot there
    el.style.setProperty("--mx", e.clientX - r.left + "px");
    el.style.setProperty("--my", e.clientY - r.top + "px");
  };
  el.onmouseleave = () => (el.style.transform = "");
}


// ===== 10. SEARCH WITH SUGGESTIONS =====

const search = $("#search");
const box = $("#suggestions");

search.oninput = () => {
  query = search.value.trim();
  renderOrders();   // the list below filters live

  if (!query) return (box.innerHTML = "");
  const found = orders.filter(matches).slice(0, 5);

  box.innerHTML = found.length
    ? found.map((o) => `
        <li data-id="${o.id}">
          <b>${o.id}</b>
          <span>${esc(o.customer)} · ${esc(o.product)}</span>
          ${badge(o)}
        </li>`).join("")
    : `<li class="none">No matches 🤷</li>`;
};

box.onclick = (e) => {
  const li = e.target.closest("[data-id]");
  if (li) openOrder(li.dataset.id);
};

search.onkeydown = (e) => {
  const first = box.querySelector("[data-id]");
  if (e.key === "Enter" && first) openOrder(first.dataset.id);
};


// ===== 11. ORDER MODAL — truck drives along the track =====

function openOrder(id, fromPercent = 0) {
  const order = orders.find((o) => o.id === id);
  openId = id;
  box.innerHTML = "";

  const stops = STAGES.map((s, i) => {
    const cls = i < order.stage || order.stage === LAST ? "done" : i === order.stage ? "current" : "";
    return `
      <div class="stop ${cls}" style="left: ${(i / LAST) * 100}%">
        <div class="dot">${s.icon}</div>
        <span>${s.name}</span>
      </div>`;
  }).join("");

  const timeline = STAGES.map((s, i) => {
    const time = order.history[i];
    return `
      <li class="${time ? "done" : ""}" style="animation-delay: ${0.2 + i * 0.08}s">
        <span>${s.icon} ${s.name}</span>
        <small>${time ? `${timeAgo(time)}<span class="full"> · ${new Date(time).toLocaleString()}</span>` : "waiting…"}</small>
      </li>`;
  }).join("");

  $("#modalBody").innerHTML = `
    <div class="m-head">
      <div>
        <small class="muted">Tracking number</small>
        <h2>${order.id}</h2>
      </div>
      ${badge(order)}
    </div>

    <div class="m-info">
      <div><small>Customer</small>${esc(order.customer)}</div>
      <div><small>Product</small>${esc(order.product)}</div>
      <div><small>Address</small>${esc(order.address)}</div>
    </div>

    <div class="track">
      <div class="track-line"><div class="track-fill" id="trackFill" style="width: ${fromPercent}%"></div></div>
      <div class="track-truck" id="trackTruck" style="left: ${fromPercent}%">🚚</div>
      ${stops}
    </div>

    <ul class="timeline">${timeline}</ul>

    <button class="btn btn-wide" id="nextBtn" ${order.stage === LAST ? "disabled" : ""}>
      ${order.stage === LAST ? "Delivered ✅" : "Next stage →"}
    </button>`;

  $("#modal").classList.add("open");

  // move the fill and the truck to the real position (CSS transition animates it)
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $("#trackFill").style.width = percent(order) + "%";
    $("#trackTruck").style.left = percent(order) + "%";
  }));

  $("#nextBtn").onclick = () => goNext(order);
}

function closeModal() {
  $("#modal").classList.remove("open");
  openId = null;
}

document.querySelectorAll("[data-close]").forEach((el) => (el.onclick = closeModal));


// ===== 12. NEXT STAGE =====

async function goNext(order) {
  $("#nextBtn").disabled = true;   // no double clicks while waiting
  const oldPercent = percent(order);
  const updated = await nextStage(order.id);

  orders = orders.map((o) => (o.id === updated.id ? updated : o));
  renderAll();
  openOrder(updated.id, oldPercent);   // truck drives from the old place to the new one

  const stage = STAGES[updated.stage];
  toast(`${updated.id} → ${stage.name}`, stage.icon);
  if (updated.stage === LAST) confetti();
}


// ===== 13. NEW ORDER FORM =====

$("#form").onsubmit = async (e) => {
  e.preventDefault();
  const form = e.target;
  const order = await addOrder({
    customer: form.customer.value,
    product: form.product.value,
    address: form.address.value,
  });

  orders.unshift(order);
  form.reset();
  filter = "all";
  renderAll();
  toast(`Order ${order.id} created`, "🎉");
};


// ===== 14. TOAST NOTIFICATIONS =====

function toast(text, icon = "ℹ️") {
  const el = document.createElement("div");
  el.className = "toast";
  el.innerHTML = `<span>${icon}</span>${esc(text)}`;
  $("#toasts").appendChild(el);

  setTimeout(() => el.classList.add("hide"), 2800);   // slide out
  setTimeout(() => el.remove(), 3300);
}


// ===== 15. CONFETTI when an order is delivered =====

function confetti() {
  if (calm) return;
  const colors = ["#8b5cf6", "#ec4899", "#22d3ee", "#34d399", "#fbbf24"];

  for (let i = 0; i < 150; i++) {
    const piece = document.createElement("i");
    piece.className = "confetti";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.background = colors[i % colors.length];
    piece.style.animationDuration = 2 + Math.random() * 2 + "s";
    piece.style.animationDelay = Math.random() * 0.4 + "s";
    piece.style.setProperty("--drift", Math.random() * 300 - 150 + "px");
    piece.style.setProperty("--spin", Math.random() * 1080 + "deg");
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 4500);
  }
}


// ===== 16. RIPPLE — a wave where you click a button =====

document.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn");
  if (!btn || calm) return;

  const r = btn.getBoundingClientRect();
  const wave = document.createElement("span");
  wave.className = "ripple";
  wave.style.left = e.clientX - r.left + "px";
  wave.style.top = e.clientY - r.top + "px";
  btn.appendChild(wave);
  setTimeout(() => wave.remove(), 600);
});


// ===== 17. KEYBOARD SHORTCUTS =====

document.addEventListener("keydown", (e) => {
  const typing = ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName);

  if (e.key === "/" && !typing) {
    e.preventDefault();
    search.focus();
  }
  if (e.key === "Escape") {
    closeModal();
    box.innerHTML = "";
    search.blur();
  }
});


// ===== 18. START =====

async function start() {
  if (!calm) startBackground();
  startTyping();
  document.querySelectorAll(".tilt").forEach(addTilt);

  try {
    orders = await getOrders();
    renderAll();
  } catch {
    toast("Could not connect to the server", "⚠️");
  }
}

start();

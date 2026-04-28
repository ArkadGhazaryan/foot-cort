const DEFAULT_PRODUCTS = [
  { id: "pizza-ararat", name: "Пицца Арарат", category: "pizza", price: 3900, image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=900&q=85", badge: "-20%", popular: true, description: "Сочная пицца с пепперони, моцареллой, томатами и армянскими травами." },
  { id: "pizza-creamy", name: "Сливочная курица", category: "pizza", price: 4300, image: "https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=900&q=85", badge: "Хит", popular: true, description: "Нежная курица, грибы, сливочный соус и много сыра." },
  { id: "burger-yerevan", name: "Yerevan Burger", category: "burger", price: 2800, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85", badge: "New", popular: true, description: "Говяжья котлета, сыр чеддер, карамелизированный лук и фирменный соус." },
  { id: "burger-double", name: "Double Lava", category: "burger", price: 3500, image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=85", badge: "XL", popular: false, description: "Двойная котлета, сыр, хрустящий салат и острый красный соус." },
  { id: "shawarma-classic", name: "Шаурма Классик", category: "shawarma", price: 1900, image: "https://images.unsplash.com/photo-1662116765994-1e4200c43589?auto=format&fit=crop&w=900&q=85", badge: "Топ", popular: true, description: "Курица гриль, овощи, картофель фри и чесночный соус в лаваше." },
  { id: "shawarma-cheese", name: "Сырная шаурма", category: "shawarma", price: 2300, image: "https://images.unsplash.com/photo-1633321702518-7feccafb94d5?auto=format&fit=crop&w=900&q=85", badge: "Cheese", popular: false, description: "Много сыра, курица, свежие овощи и мягкий соус." },
  { id: "sushi-salmon", name: "Сет Salmon Fresh", category: "sushi", price: 5600, image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=85", badge: "24 шт", popular: true, description: "Роллы с лососем, сливочным сыром, огурцом и кунжутом." },
  { id: "sushi-dragon", name: "Dragon Roll", category: "sushi", price: 3100, image: "https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=900&q=85", badge: "Hot", popular: false, description: "Ролл с креветкой, угрем, авокадо и соусом унаги." },
  { id: "drink-lemonade", name: "Гранатовый лимонад", category: "drink", price: 900, image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=85", badge: "Ice", popular: true, description: "Домашний лимонад с гранатом, лимоном, мятой и льдом." },
  { id: "drink-cola", name: "Cola 0.5", category: "drink", price: 600, image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=900&q=85", badge: "Cold", popular: false, description: "Охлажденный газированный напиток к любому заказу." },
  { id: "combo-family", name: "Комбо Family Court", category: "combo", price: 9900, image: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=900&q=85", badge: "-30%", popular: true, description: "Пицца, два бургера, роллы и лимонад для большой компании." },
  { id: "combo-lunch", name: "Бизнес ланч", category: "combo", price: 2600, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=85", badge: "до 16:00", popular: false, description: "Горячее блюдо, салат и напиток для быстрого вкусного обеда." }
];

const CATEGORY_LABELS = {
  all: "Все",
  pizza: "Пиццы",
  burger: "Бургеры",
  shawarma: "Шаурма",
  sushi: "Роллы / Суши",
  drink: "Напитки",
  combo: "Комбо"
};

const STORAGE = {
  products: "fca_products",
  cart: "fca_cart",
  profile: "fca_profile",
  users: "fca_users",
  orders: "fca_orders",
  city: "fca_city",
  cookies: "fca_cookies_ok",
  admin: "fca_admin_ok"
};

const API_BASE = window.location.origin.startsWith("http") ? window.location.origin : "";
const API_ENABLED = Boolean(API_BASE);

let products = loadProducts();
let cart = loadCart();
let currentFilter = document.body.dataset.category || "all";

function money(value) {
  return new Intl.NumberFormat("ru-RU").format(value) + " AMD";
}

function categoryLabel(category) {
  return CATEGORY_LABELS[category] || category;
}

function categorySlug(value) {
  return value
    .trim()
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[^a-zа-я0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "") || `category-${Date.now()}`;
}

function readImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.size) {
      resolve("");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function apiGet(path) {
  if (!API_ENABLED) return null;
  try {
    const response = await fetch(`${API_BASE}${path}`);
    if (!response.ok) throw new Error(`API ${response.status}`);
    return response.json();
  } catch (error) {
    console.warn("API unavailable:", error.message);
    return null;
  }
}

async function syncToApi(path, payload) {
  if (!API_ENABLED) return;
  try {
    await fetch(`${API_BASE}${path}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
  } catch (error) {
    console.warn("API sync failed:", error.message);
  }
}

async function bootstrapFromApi() {
  const [apiProducts, apiUsers, apiOrders] = await Promise.all([
    apiGet("/api/products"),
    apiGet("/api/users"),
    apiGet("/api/orders")
  ]);

  if (Array.isArray(apiProducts) && apiProducts.length) {
    products = apiProducts.map(({ _id, __v, createdAt, updatedAt, ...product }) => product);
    localStorage.setItem(STORAGE.products, JSON.stringify(products));
  }

  if (Array.isArray(apiUsers)) {
    localStorage.setItem(STORAGE.users, JSON.stringify(apiUsers.map(({ _id, __v, createdAt, updatedAt, ...user }) => user)));
  }

  if (Array.isArray(apiOrders)) {
    localStorage.setItem(STORAGE.orders, JSON.stringify(apiOrders.map(({ _id, __v, createdAt, updatedAt, ...order }) => order)));
  }

  renderProducts();
  renderCart();
  renderProfileOrders();
  updateProfileNav();
}

function loadProducts() {
  const saved = localStorage.getItem(STORAGE.products);
  if (saved) return JSON.parse(saved);
  localStorage.setItem(STORAGE.products, JSON.stringify(DEFAULT_PRODUCTS));
  return [...DEFAULT_PRODUCTS];
}

function saveProducts() {
  localStorage.setItem(STORAGE.products, JSON.stringify(products));
  syncToApi("/api/products/sync", { products });
}

function loadCart() {
  return JSON.parse(localStorage.getItem(STORAGE.cart) || "{}");
}

function loadProfile() {
  return JSON.parse(localStorage.getItem(STORAGE.profile) || "{}");
}

function saveProfile(profile) {
  localStorage.setItem(STORAGE.profile, JSON.stringify(profile));
}

function loadUsers() {
  return JSON.parse(localStorage.getItem(STORAGE.users) || "[]");
}

function saveUsers(users) {
  localStorage.setItem(STORAGE.users, JSON.stringify(users));
  syncToApi("/api/users/sync", { users });
}

function upsertUser(profile) {
  if (!profile.phone) return;
  const users = loadUsers();
  const index = users.findIndex((user) => user.phone === profile.phone);
  const previous = index >= 0 ? users[index] : {};
  const user = {
    ...previous,
    name: profile.name,
    phone: profile.phone,
    password: profile.password,
    city: profile.city,
    address: profile.address,
    discount: Number(previous.discount || profile.discount || 0),
    registeredAt: previous.registeredAt || profile.registeredAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  if (index >= 0) users[index] = user;
  else users.unshift(user);
  saveUsers(users);
}

function getUserDiscount(phone) {
  const user = loadUsers().find((item) => item.phone === phone);
  return Math.max(0, Math.min(90, Number(user?.discount || 0)));
}

function loadOrders() {
  return JSON.parse(localStorage.getItem(STORAGE.orders) || "[]");
}

function saveOrders(orders) {
  localStorage.setItem(STORAGE.orders, JSON.stringify(orders));
  syncToApi("/api/orders/sync", { orders });
}

function saveCart() {
  localStorage.setItem(STORAGE.cart, JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = Object.values(cart).reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll("[data-cart-count]").forEach((node) => {
    node.textContent = count;
  });
}

function updateProfileNav() {
  const profile = loadProfile();
  document.querySelectorAll('a[href="profile.html"]').forEach((link) => {
    if (!link.classList.contains("pill")) return;
    link.innerHTML = profile.loggedIn && profile.name
      ? `👤 ${profile.name}`
      : "👤 Профиль";
  });
}

function productCard(product) {
  return `
    <article class="product-card" data-product="${product.id}">
      <img src="${product.image}" alt="${product.name}">
      <span class="badge">${product.badge || categoryLabel(product.category) || "Вкусно"}</span>
      <div class="product-body">
        <h3>${product.name}</h3>
        <p>${product.description || "Свежая позиция Food Court Armenia."}</p>
        <div class="buy-row">
          <span class="price">${money(Number(product.price))}</span>
          <button class="btn" data-add="${product.id}">В корзину</button>
        </div>
      </div>
    </article>
  `;
}

function getSearchTerm() {
  const input = document.querySelector("[data-search]");
  return input ? input.value.trim().toLowerCase() : "";
}

function filteredProducts(base = products) {
  const term = getSearchTerm();
  return base.filter((product) => {
    const byCategory = currentFilter === "all" || product.category === currentFilter;
    const byText = !term || `${product.name} ${product.description}`.toLowerCase().includes(term);
    return byCategory && byText;
  });
}

function renderProducts() {
  document.querySelectorAll("[data-products]").forEach((grid) => {
    const mode = grid.dataset.products;
    const base = mode === "popular" ? products.filter((product) => product.popular) : products;
    const items = filteredProducts(base);
    grid.innerHTML = items.length ? items.map(productCard).join("") : `<div class="empty">Ничего не найдено. Попробуйте другой запрос или категорию.</div>`;
  });

  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === currentFilter);
  });
}

function addToCart(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  cart[id] = cart[id] || { id, qty: 0 };
  cart[id].qty += 1;
  saveCart();
  renderCart();
  toast(`${product.name} добавлен в корзину`);
}

function changeQty(id, delta) {
  if (!cart[id]) return;
  cart[id].qty += delta;
  if (cart[id].qty <= 0) delete cart[id];
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  delete cart[id];
  saveCart();
  renderCart();
}

function cartLines() {
  return Object.values(cart)
    .map((line) => {
      const product = products.find((item) => item.id === line.id);
      return product ? { ...product, qty: line.qty } : null;
    })
    .filter(Boolean);
}

function renderCart() {
  const list = document.querySelector("[data-cart-list]");
  const summary = document.querySelector("[data-cart-summary]");
  if (!list && !summary) return;

  const lines = cartLines();
  const subtotal = lines.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);
  const delivery = subtotal > 8000 || subtotal === 0 ? 0 : 700;
  const profile = loadProfile();
  const discountPercent = profile.loggedIn ? getUserDiscount(profile.phone) : 0;
  const discount = Math.round(subtotal * discountPercent / 100);
  const total = subtotal - discount + delivery;

  if (list) {
    list.innerHTML = lines.length ? lines.map((item) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div>
          <strong>${item.name}</strong>
          <p>${money(Number(item.price))}</p>
        </div>
        <div class="cart-controls">
          <div class="qty">
            <button class="icon-btn" data-qty="${item.id}" data-delta="-1">-</button>
            <strong>${item.qty}</strong>
            <button class="icon-btn" data-qty="${item.id}" data-delta="1">+</button>
          </div>
          <button class="pill" data-remove="${item.id}">Удалить</button>
        </div>
      </div>
    `).join("") : `<div class="empty">Корзина пока пустая. Добавьте что-нибудь вкусное из меню.</div>`;
  }

  if (summary) {
    summary.innerHTML = `
      <div class="summary-row"><span>Товары</span><strong>${money(subtotal)}</strong></div>
      ${discount ? `<div class="summary-row"><span>Ваша скидка ${discountPercent}%</span><strong>-${money(discount)}</strong></div>` : ""}
      <div class="summary-row"><span>Доставка</span><strong>${delivery ? money(delivery) : "Бесплатно"}</strong></div>
      <div class="summary-row summary-total"><span>Итого</span><strong>${money(total)}</strong></div>
      <button class="btn" data-checkout style="width:100%;margin-top:16px">Оформить заказ</button>
      <p style="color:var(--muted);line-height:1.45">Для оформления нужен зарегистрированный профиль.</p>
    `;
  }
}

function createOrder() {
  const lines = cartLines();
  if (!lines.length) {
    toast("Корзина пустая");
    return;
  }

  const profile = loadProfile();
  if (!profile.loggedIn || !profile.phone) {
    toast("Сначала зарегистрируйтесь");
    window.setTimeout(() => {
      location.href = "profile.html";
    }, 700);
    return;
  }
  upsertUser(profile);

  const subtotal = lines.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);
  const discountPercent = getUserDiscount(profile.phone);
  const discount = Math.round(subtotal * discountPercent / 100);
  const delivery = subtotal > 8000 ? 0 : 700;
  const order = {
    id: `FC-${Date.now()}`,
    date: new Date().toLocaleString("ru-RU"),
    status: "Новый заказ",
    customer: {
      name: profile.name,
      phone: profile.phone,
      city: profile.city,
      address: profile.address,
      discount: discountPercent
    },
    items: lines.map((item) => ({
      id: item.id,
      name: item.name,
      qty: item.qty,
      price: Number(item.price)
    })),
    subtotal,
    discount,
    total: subtotal - discount + delivery
  };
  const orders = loadOrders();
  orders.unshift(order);
  saveOrders(orders);
  cart = {};
  saveCart();
  renderCart();
  renderProfileOrders();
  toast("Заказ отправлен в админку");
}

function toast(message) {
  let node = document.querySelector(".toast");
  if (!node) {
    node = document.createElement("div");
    node.className = "toast";
    document.body.appendChild(node);
  }
  node.textContent = message;
  node.classList.add("show");
  window.setTimeout(() => node.classList.remove("show"), 1800);
}

function setupFilters() {
  document.addEventListener("click", (event) => {
    const filter = event.target.closest("[data-filter]");
    if (filter) {
      currentFilter = filter.dataset.filter;
      renderProducts();
    }

    const add = event.target.closest("[data-add]");
    if (add) addToCart(add.dataset.add);

    const qty = event.target.closest("[data-qty]");
    if (qty) changeQty(qty.dataset.qty, Number(qty.dataset.delta));

    const remove = event.target.closest("[data-remove]");
    if (remove) removeFromCart(remove.dataset.remove);

    const checkout = event.target.closest("[data-checkout]");
    if (checkout) createOrder();
  });

  document.querySelectorAll("[data-search]").forEach((input) => {
    input.addEventListener("input", renderProducts);
  });
}

function setupCityModal() {
  const modal = document.querySelector("[data-city-modal]");
  if (!modal) return;
  const savedCity = localStorage.getItem(STORAGE.city);
  const openButtons = document.querySelectorAll("[data-open-city]");
  const close = modal.querySelector("[data-close-modal]");
  const form = modal.querySelector("form");

  if (!savedCity) window.setTimeout(() => modal.classList.add("show"), 600);
  openButtons.forEach((button) => button.addEventListener("click", () => modal.classList.add("show")));
  close.addEventListener("click", () => modal.classList.remove("show"));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const city = form.city.value.trim();
    const address = form.address.value.trim();
    localStorage.setItem(STORAGE.city, `${city}, ${address}`);
    document.querySelectorAll("[data-city-label]").forEach((node) => {
      node.textContent = city || "Ереван";
    });
    modal.classList.remove("show");
    toast("Адрес доставки сохранен");
  });

  document.querySelectorAll("[data-city-label]").forEach((node) => {
    node.textContent = savedCity ? savedCity.split(",")[0] : "Ереван";
  });
}

function setupCookie() {
  const cookie = document.querySelector("[data-cookie]");
  if (!cookie || localStorage.getItem(STORAGE.cookies)) return;
  cookie.classList.add("show");
  cookie.querySelector("button").addEventListener("click", () => {
    localStorage.setItem(STORAGE.cookies, "1");
    cookie.classList.remove("show");
  });
}

function setupProfile() {
  const form = document.querySelector("[data-profile-form]");
  const status = document.querySelector("[data-profile-status]");
  const title = document.querySelector("[data-profile-title]");
  const submit = document.querySelector("[data-profile-submit]");
  const actions = document.querySelector("[data-profile-actions]");
  const edit = document.querySelector("[data-profile-edit]");
  const logout = document.querySelector("[data-profile-logout]");
  if (!form) return;
  const profile = loadProfile();
  Object.keys(profile).forEach((key) => {
    if (form[key]) form[key].value = profile[key];
  });
  if (profile.loggedIn) upsertUser(profile);
  renderProfileState();
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const wasLoggedIn = Boolean(loadProfile().loggedIn);
    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.name || !data.phone || !data.password || data.password.length < 4) {
      toast("Заполните имя, телефон и пароль");
      return;
    }
    const savedUser = loadUsers().find((user) => user.phone === data.phone);
    const profileData = {
      ...data,
      discount: Number(savedUser?.discount || 0),
      loggedIn: true,
      registeredAt: savedUser?.registeredAt || new Date().toISOString()
    };
    saveProfile(profileData);
    upsertUser(profileData);
    renderProfileState();
    renderProfileOrders();
    updateProfileNav();
    toast(wasLoggedIn ? "Данные сохранены" : "Вы вошли в профиль");
  });

  if (logout) {
    logout.addEventListener("click", () => {
      const saved = loadProfile();
      saveProfile({ ...saved, loggedIn: false });
      renderProfileState();
      renderProfileOrders();
      updateProfileNav();
      toast("Вы вышли из профиля");
    });
  }

  if (edit) {
    edit.addEventListener("click", () => {
      form.classList.remove("hidden");
      if (actions) actions.classList.add("hidden");
      if (title) title.textContent = "Изменить данные";
      if (submit) submit.textContent = "Сохранить изменения";
    });
  }

  function renderProfileState() {
    const saved = loadProfile();
    if (!status) return;
    if (saved.loggedIn) {
      status.classList.remove("hidden");
      status.innerHTML = `<strong>Вы вошли как ${saved.name || "гость"}</strong><br>${saved.phone || ""}<br>${saved.city || ""} ${saved.address || ""}`;
      if (saved.discount) status.innerHTML += `<br><strong>Персональная скидка: ${saved.discount}%</strong>`;
      form.classList.add("hidden");
      if (title) title.textContent = "Профиль";
      if (submit) submit.textContent = "Сохранить изменения";
      if (actions) actions.classList.remove("hidden");
    } else {
      status.classList.remove("hidden");
      status.innerHTML = "Зарегистрируйтесь, чтобы оформлять заказы и видеть историю покупок.";
      form.classList.remove("hidden");
      if (title) title.textContent = "Регистрация";
      if (submit) submit.textContent = "Зарегистрироваться / войти";
      if (actions) actions.classList.add("hidden");
    }
  }
}

function renderProfileOrders() {
  const holder = document.querySelector("[data-profile-orders]");
  if (!holder) return;
  const panel = document.querySelector("[data-profile-orders-panel]");
  const profile = loadProfile();
  const orders = loadOrders().filter((order) => order.customer.phone && order.customer.phone === profile.phone);
  if (!profile.loggedIn || !orders.length) {
    if (panel) panel.classList.add("hidden");
    holder.innerHTML = "";
    return;
  }
  if (panel) panel.classList.remove("hidden");
  holder.innerHTML = orders.length ? orders.map((order) => `
    <div class="order-card">
      <div class="order-top">
        <div>
          <strong>${order.id}</strong>
          <span>${order.status}</span>
        </div>
        <strong>${money(order.total)}</strong>
      </div>
      <div class="order-meta">${order.date}</div>
      <div class="order-items">${order.items.map((item) => `<span>${item.name} x${item.qty}</span>`).join("")}</div>
    </div>
  `).join("") : "";
}

function userStats(user) {
  const orders = loadOrders().filter((order) => order.customer.phone === user.phone);
  return {
    orders: orders.length,
    spent: orders.reduce((sum, order) => sum + Number(order.total || 0), 0)
  };
}

function setupAdmin() {
  const login = document.querySelector("[data-admin-login]");
  const workspace = document.querySelector("[data-admin-workspace]");
  const list = document.querySelector("[data-admin-list]");
  const ordersList = document.querySelector("[data-admin-orders]");
  const usersList = document.querySelector("[data-admin-users]");
  const userStatsBox = document.querySelector("[data-admin-user-stats]");
  const form = document.querySelector("[data-admin-form]");
  const categorySelect = document.querySelector("[data-category-select]");
  if (!login || !workspace || !list || !form) return;

  const unlock = () => {
    login.classList.add("hidden");
    workspace.classList.remove("hidden");
    renderAdminUsers();
    renderAdminOrders();
    renderAdminList();
  };

  if (localStorage.getItem(STORAGE.admin) === "1") unlock();

  login.addEventListener("submit", (event) => {
    event.preventDefault();
    if (login.password.value === "admin123") {
      localStorage.setItem(STORAGE.admin, "1");
      unlock();
    } else {
      toast("Пароль: admin123");
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    const newCategory = data.newCategory.trim();
    const category = newCategory ? categorySlug(newCategory) : data.category;
    if (newCategory) CATEGORY_LABELS[category] = newCategory;
    const index = products.findIndex((item) => item.id === data.id);
    const existing = index >= 0 ? products[index] : null;
    const uploadedImage = await readImageFile(formData.get("photoFile"));
    const image = uploadedImage || data.image.trim() || existing?.image || "";
    if (!image) {
      toast("Добавьте фото: ссылку или файл");
      return;
    }
    const product = {
      id: data.id || `product-${Date.now()}`,
      name: data.name,
      category,
      categoryName: newCategory || categoryLabel(category),
      price: Number(data.price),
      image,
      badge: data.badge || "New",
      popular: data.popular === "on",
      description: data.description
    };
    if (index >= 0) products[index] = product;
    else products.push(product);
    saveProducts();
    form.reset();
    renderCategoryOptions(category);
    renderAdminList();
    renderProducts();
    toast("Товар сохранен");
  });

  list.addEventListener("click", (event) => {
    const edit = event.target.closest("[data-edit-product]");
    const del = event.target.closest("[data-delete-product]");
    if (edit) {
      const product = products.find((item) => item.id === edit.dataset.editProduct);
      if (!product) return;
      Object.keys(product).forEach((key) => {
        if (!form[key]) return;
        if (form[key].type === "checkbox") form[key].checked = Boolean(product[key]);
        else form[key].value = product[key];
      });
      if (form.image && product.image.startsWith("data:image")) form.image.value = "";
      if (form.photoFile) form.photoFile.value = "";
      if (form.newCategory) form.newCategory.value = "";
      renderCategoryOptions(product.category);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    if (del) {
      products = products.filter((item) => item.id !== del.dataset.deleteProduct);
      delete cart[del.dataset.deleteProduct];
      saveProducts();
      saveCart();
      renderAdminList();
      toast("Товар удален");
    }
  });

  if (usersList) {
    usersList.addEventListener("click", (event) => {
      const saveDiscount = event.target.closest("[data-save-discount]");
      if (!saveDiscount) return;
      const phone = saveDiscount.dataset.saveDiscount;
      const input = usersList.querySelector(`[data-discount-phone="${phone}"]`);
      const users = loadUsers();
      const user = users.find((item) => item.phone === phone);
      if (!user || !input) return;
      user.discount = Math.max(0, Math.min(90, Number(input.value || 0)));
      saveUsers(users);
      const profile = loadProfile();
      if (profile.phone === phone) {
        saveProfile({ ...profile, discount: user.discount });
        updateProfileNav();
        renderCart();
      }
      renderAdminUsers();
      toast("Скидка сохранена");
    });
  }

  function renderAdminList() {
    list.innerHTML = products.map((product) => `
      <div class="admin-item">
        <img src="${product.image}" alt="${product.name}">
        <div>
          <strong>${product.name}</strong><br>
          <small>${product.categoryName || categoryLabel(product.category)} · ${money(Number(product.price))}</small>
        </div>
        <div>
          <button class="icon-btn" data-edit-product="${product.id}" title="Изменить">✎</button>
          <button class="icon-btn" data-delete-product="${product.id}" title="Удалить">×</button>
        </div>
      </div>
    `).join("");
  }

  function renderAdminOrders() {
    if (!ordersList) return;
    const orders = loadOrders();
    ordersList.innerHTML = orders.length ? orders.map((order) => `
      <div class="order-card is-new">
        <div class="order-top">
          <div>
            <strong>${order.id}</strong>
            <span>${order.status}</span>
          </div>
          <strong>${money(order.total)}</strong>
        </div>
        <div class="order-meta">
          <span>${order.date}</span>
          <span>${order.customer.name || "Клиент"}</span>
          <span>${order.customer.phone || "без телефона"}</span>
        </div>
        <div class="order-address">${order.customer.city || ""} ${order.customer.address || ""}</div>
        <div class="order-items">${order.items.map((item) => `<span>${item.name} x${item.qty}</span>`).join("")}</div>
      </div>
    `).join("") : `<div class="empty">Пока заказов нет.</div>`;
  }

  function renderAdminUsers() {
    if (!usersList || !userStatsBox) return;
    const users = loadUsers();
    const today = new Date().toLocaleDateString("ru-RU");
    const todayCount = users.filter((user) => (
      new Date(user.registeredAt).toLocaleDateString("ru-RU") === today
    )).length;
    const totalSpent = users.reduce((sum, user) => sum + userStats(user).spent, 0);

    userStatsBox.innerHTML = `
      <div class="stat-card"><strong>${users.length}</strong><span>Всего клиентов</span></div>
      <div class="stat-card"><strong>${todayCount}</strong><span>Сегодня</span></div>
      <div class="stat-card"><strong>${money(totalSpent)}</strong><span>Выручка клиентов</span></div>
    `;

    usersList.innerHTML = users.length ? users.map((user) => {
      const stats = userStats(user);
      return `
        <div class="user-card">
          <div class="user-main">
            <div>
              <strong>${user.name || "Клиент"}</strong>
              <span>${user.phone || "без телефона"}</span>
            </div>
            <div class="user-money">${money(stats.spent)}</div>
          </div>
          <div class="order-meta">
            <span>${user.city || "город не указан"}</span>
            <span>${user.address || "адрес не указан"}</span>
            <span>Регистрация: ${new Date(user.registeredAt).toLocaleDateString("ru-RU")}</span>
            <span>Заказов: ${stats.orders}</span>
          </div>
          <div class="discount-row">
            <label>Скидка % <input data-discount-phone="${user.phone}" type="number" min="0" max="90" value="${Number(user.discount || 0)}"></label>
            <button class="btn" type="button" data-save-discount="${user.phone}">Сохранить скидку</button>
          </div>
        </div>
      `;
    }).join("") : `<div class="empty">Пока никто не зарегистрировался.</div>`;
  }

  function renderCategoryOptions(selected = categorySelect.value) {
    const categories = new Map(Object.entries(CATEGORY_LABELS));
    products.forEach((product) => {
      categories.set(product.category, product.categoryName || categoryLabel(product.category));
    });
    categorySelect.innerHTML = [...categories]
      .map(([value, label]) => `<option value="${value}">${label}</option>`)
      .join("");
    categorySelect.value = selected;
  }

  renderCategoryOptions();
}

function markActiveNav() {
  const file = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".side-link, .top-actions a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === file) link.classList.add("active");
  });
}

setupFilters();
setupCityModal();
setupCookie();
setupProfile();
renderProfileOrders();
setupAdmin();
markActiveNav();
renderProducts();
renderCart();
updateCartCount();
updateProfileNav();
bootstrapFromApi();

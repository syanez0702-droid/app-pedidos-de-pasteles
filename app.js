// ==============================
// CATÁLOGO EDITABLE DE MAGIA
// Reemplaza estos ejemplos por los productos, fotos y precios reales.
// Las imágenes pueden ser enlaces públicos o archivos propios publicados.
// ==============================
const WHATSAPP_NUMBER = "593000000000"; // Reemplazar por el número real, solo dígitos y código de país.

const products = [
  {
    id: "pastel-fresas",
    name: "Pastel de fresas",
    description: "Bizcocho suave con crema y fresas frescas.",
    price: 28.00,
    image: "https://images.unsplash.com/photo-156 케?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "pastel-chocolate",
    name: "Pastel de chocolate",
    description: "Capas de chocolate con una cobertura delicada.",
    price: 30.00,
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "pastel-vainilla",
    name: "Pastel de vainilla",
    description: "Una opción clásica, suave y perfecta para compartir.",
    price: 26.00,
    image: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=80"
  }
];

// Aquí guardamos las cantidades elegidas por el cliente.
const cart = {};
const productList = document.getElementById("product-list");
const orderItems = document.getElementById("order-items");
const orderTotal = document.getElementById("order-total");
const itemCount = document.getElementById("item-count");
const dateInput = document.getElementById("delivery-date");
const whatsappButton = document.getElementById("whatsapp-button");

// Formato de precios para Ecuador: dólares estadounidenses.
function formatPrice(value) {
  return new Intl.NumberFormat("es-EC", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2
  }).format(value);
}

// Evita mostrar fechas anteriores a hoy.
function setMinimumDate() {
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];
  dateInput.min = localToday;
}

// Dibuja las tarjetas del catálogo.
function renderProducts() {
  productList.innerHTML = products.map((product) => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy">
      </div>
      <div class="product-info">
        <div class="product-topline">
          <h3 class="product-name">${product.name}</h3>
          <span class="product-price">${formatPrice(product.price)}</span>
        </div>
        <p class="product-description">${product.description}</p>
        <button class="add-button" type="button" data-add="${product.id}">
          ${cart[product.id] ? `Agregado · ${cart[product.id]}` : "Agregar al pedido +"}
        </button>
      </div>
    </article>
  `).join("");
}

// Calcula el total y la cantidad de productos seleccionados.
function getCartSummary() {
  let total = 0;
  let quantity = 0;
  const selected = [];

  products.forEach((product) => {
    const amount = cart[product.id] || 0;
    if (amount > 0) {
      const lineTotal = amount * product.price;
      total += lineTotal;
      quantity += amount;
      selected.push({ ...product, amount, lineTotal });
    }
  });

  return { total, quantity, selected };
}

// Actualiza el resumen del pedido y el total en pantalla.
function renderOrder() {
  const summary = getCartSummary();
  orderTotal.textContent = formatPrice(summary.total);
  itemCount.textContent = `${summary.quantity} ${summary.quantity === 1 ? "producto" : "productos"}`;
  whatsappButton.disabled = summary.quantity === 0;

  if (summary.selected.length === 0) {
    orderItems.innerHTML = '<p class="empty-state">Todavía no agregas productos. Explora nuestros pasteles para comenzar.</p>';
    return;
  }

  orderItems.innerHTML = summary.selected.map((product) => `
    <div class="order-line">
      <span class="order-line-name">${product.name}</span>
      <span class="order-line-price">${formatPrice(product.lineTotal)}</span>
      <div class="quantity-control" aria-label="Cantidad de ${product.name}">
        <button type="button" data-minus="${product.id}" aria-label="Quitar una unidad de ${product.name}">−</button>
        <span>${product.amount}</span>
        <button type="button" data-plus="${product.id}" aria-label="Agregar una unidad de ${product.name}">+</button>
      </div>
    </div>
  `).join("");
}

// Añade una unidad de un producto.
function changeQuantity(productId, difference) {
  const nextAmount = (cart[productId] || 0) + difference;
  if (nextAmount <= 0) {
    delete cart[productId];
  } else {
    cart[productId] = nextAmount;
  }
  renderProducts();
  renderOrder();
}

// Construye el mensaje y abre WhatsApp.
function sendWhatsAppOrder() {
  const summary = getCartSummary();
  const selectedDate = dateInput.value;

  if (summary.quantity === 0) {
    alert("Agrega al menos un producto para continuar.");
    return;
  }

  if (!selectedDate) {
    alert("Selecciona la fecha en la que deseas recibir tu pedido.");
    dateInput.focus();
    return;
  }

  const [year, month, day] = selectedDate.split("-");
  const readableDate = `${day}/${month}/${year}`;
  const lines = summary.selected.map((product) =>
    `• ${product.name} x ${product.amount} — ${formatPrice(product.lineTotal)}`
  );

  const message = [
    "¡Hola, equipo MAGIA! Quisiera realizar este pedido:",
    "",
    `Fecha deseada de entrega: ${readableDate}`,
    "Modalidad: entrega a domicilio",
    "",
    "Mi pedido:",
    ...lines,
    "",
    `Total estimado (sin envío): ${formatPrice(summary.total)}`,
    "",
    "Por favor, confirmen la disponibilidad y el costo de entrega. ¡Muchas gracias!"
  ].join("\n");

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
}

// Eventos para agregar productos y modificar cantidades.
productList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) changeQuantity(button.dataset.add, 1);
});

orderItems.addEventListener("click", (event) => {
  const plusButton = event.target.closest("[data-plus]");
  const minusButton = event.target.closest("[data-minus]");
  if (plusButton) changeQuantity(plusButton.dataset.plus, 1);
  if (minusButton) changeQuantity(minusButton.dataset.minus, -1);
});

whatsappButton.addEventListener("click", sendWhatsAppOrder);

// Inicio de la aplicación.
setMinimumDate();
renderProducts();
renderOrder();

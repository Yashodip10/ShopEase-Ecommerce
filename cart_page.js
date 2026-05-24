// cart-page.js – Cart page rendering & order placement

function renderCartPage() {
  const container = document.getElementById('cart-content');
  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div style="font-size:4rem">🛍️</div>
        <h3>Your cart is empty</h3>
        <p style="margin-bottom:1.5rem">Add products from the catalog to get started.</p>
        <a href="index.html" class="btn-primary" style="text-decoration:none;padding:0.75rem 2rem">Browse Products</a>
      </div>`;
    return;
  }

  const rows = cart.map(item => `
    <tr>
      <td><img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/55'"/></td>
      <td><strong>${item.name}</strong></td>
      <td>₹${item.price.toLocaleString('en-IN')}</td>
      <td>
        <div class="qty-control">
          <button onclick="changeQty(${item.id}, -1)">−</button>
          <span>${item.qty}</span>
          <button onclick="changeQty(${item.id}, +1)">+</button>
        </div>
      </td>
      <td><strong>₹${(item.price * item.qty).toLocaleString('en-IN')}</strong></td>
      <td><button class="btn-remove" onclick="removeItem(${item.id})">Remove</button></td>
    </tr>
  `).join('');

  const total = getCartTotal();

  container.innerHTML = `
    <table class="cart-table">
      <thead>
        <tr>
          <th>Image</th><th>Product</th><th>Price</th><th>Qty</th><th>Subtotal</th><th>Action</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="cart-summary">
      <div class="cart-total">Total: ₹${total.toLocaleString('en-IN')}</div>
      <button class="btn-secondary" onclick="confirmClear()">🗑 Clear Cart</button>
      <button class="btn-primary" onclick="showOrderForm()">Proceed to Order →</button>
    </div>
  `;
}

function changeQty(id, delta) {
  updateQty(id, delta);
  renderCartPage();
}

function removeItem(id) {
  removeFromCart(id);
  renderCartPage();
}

function confirmClear() {
  if (confirm('Are you sure you want to clear the entire cart?')) {
    clearCart();
    renderCartPage();
  }
}

function showOrderForm() {
  document.getElementById('order-form-section').classList.remove('hidden');
  document.getElementById('order-form-section').scrollIntoView({ behavior: 'smooth' });
}

function hideOrderForm() {
  document.getElementById('order-form-section').classList.add('hidden');
}

function placeOrder() {
  const name    = document.getElementById('f-name').value.trim();
  const phone   = document.getElementById('f-phone').value.trim();
  const city    = document.getElementById('f-city').value.trim();
  const address = document.getElementById('f-address').value.trim();
  const payment = document.getElementById('f-payment').value;

  if (!name || !phone || !city || !address) {
    alert('Please fill all required fields marked with *');
    return;
  }
  if (!/^\d{10}$/.test(phone)) {
    alert('Please enter a valid 10-digit phone number.');
    return;
  }

  const cart = getCart();
  const orderId = 'ORD-' + Date.now();
  const order = {
    orderId,
    customer: {
      name,
      phone,
      email: document.getElementById('f-email').value.trim(),
      city,
      address
    },
    payment,
    items: cart.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty,
                            subtotal: i.price * i.qty })),
    totalAmount: getCartTotal(),
    status: 'Confirmed',
    timestamp: new Date().toISOString()
  };

  // Save to localStorage orders list
  const orders = JSON.parse(localStorage.getItem('shopease_orders') || '[]');
  orders.unshift(order);
  localStorage.setItem('shopease_orders', JSON.stringify(orders));

  // Also export as JSON (simulate billing export)
  exportOrderJSON(order);

  // Send to PHP backend (if running on XAMPP)
  sendOrderToBackend(order);

  clearCart();
  document.getElementById('dialog-msg').textContent =
    `Order ID: ${orderId} | Total: ₹${order.totalAmount.toLocaleString('en-IN')} | Thank you, ${name}!`;
  document.getElementById('success-dialog').classList.remove('hidden');
}

function exportOrderJSON(order) {
  const blob = new Blob([JSON.stringify(order, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${order.orderId}.json`;
  a.click();
}

async function sendOrderToBackend(order) {
  try {
    const res = await fetch('save_order.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });
    if (!res.ok) throw new Error('PHP not available');
    console.log('Order saved to database.');
  } catch (e) {
    console.warn('PHP backend not reachable – order saved locally only.', e.message);
  }
}

function goHome() {
  window.location.href = 'index.html';
}

document.addEventListener('DOMContentLoaded', renderCartPage);
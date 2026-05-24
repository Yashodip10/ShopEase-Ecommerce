// cart.js – Cart operations (localStorage-based)

function getCart() {
  return JSON.parse(localStorage.getItem('shopease_cart') || '[]');
}

function saveCart(cart) {
  localStorage.setItem('shopease_cart', JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product || product.stock === 0) return;

  let cart = getCart();
  const existing = cart.find(i => i.id === productId);

  if (existing) {
    if (existing.qty < product.stock) {
      existing.qty += 1;
    } else {
      alert('Maximum available stock reached!');
      return;
    }
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price,
                image: product.image, qty: 1 });
  }

  saveCart(cart);
  showToast();
}

function removeFromCart(productId) {
  let cart = getCart().filter(i => i.id !== productId);
  saveCart(cart);
}

function updateQty(productId, delta) {
  let cart = getCart();
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }
  saveCart(cart);
}

function clearCart() {
  localStorage.removeItem('shopease_cart');
  updateCartBadge();
}

function getCartTotal() {
  return getCart().reduce((sum, i) => sum + i.price * i.qty, 0);
}

function getCartCount() {
  return getCart().reduce((sum, i) => sum + i.qty, 0);
}

function updateCartBadge() {
  const el = document.getElementById('cart-count');
  if (el) el.textContent = getCartCount();
}

function showToast() {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 2200);
}

// Init badge on load
document.addEventListener('DOMContentLoaded', updateCartBadge);
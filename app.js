// app.js – Product catalog rendering & search/filter

function getStockLabel(stock) {
  if (stock === 0) return { label: 'Out of Stock', cls: 'out' };
  if (stock <= 5) return { label: `Only ${stock} left`, cls: 'low' };
  return { label: 'In Stock', cls: '' };
}

function renderProducts(list) {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  if (list.length === 0) {
    grid.innerHTML = `<p style="color:var(--muted);grid-column:1/-1;text-align:center;padding:3rem">No products found.</p>`;
    return;
  }

  grid.innerHTML = list.map(p => {
    const s = getStockLabel(p.stock);
    const disabled = p.stock === 0 ? 'disabled' : '';
    return `
      <div class="product-card">
        <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='https://via.placeholder.com/400x300?text=Product'"/>
        <div class="product-info">
          <span class="product-category">${p.category}</span>
          <div class="product-name">${p.name}</div>
          <div class="product-desc">${p.description}</div>
          <div class="product-price">₹${p.price.toLocaleString('en-IN')}</div>
        </div>
        <div class="card-footer">
          <span class="stock-badge ${s.cls}">${s.label}</span>
          <button class="btn-add" onclick="addToCart(${p.id})" ${disabled}>
            ${p.stock === 0 ? 'Unavailable' : '+ Add to Cart'}
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function filterProducts() {
  const query = document.getElementById('search')?.value.toLowerCase() || '';
  const cat = document.getElementById('category-filter')?.value || 'all';

  const filtered = PRODUCTS.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(query) ||
                        p.description.toLowerCase().includes(query);
    const matchCat = cat === 'all' || p.category === cat;
    return matchSearch && matchCat;
  });

  renderProducts(filtered);
}

// Initial render
document.addEventListener('DOMContentLoaded', () => {
  renderProducts(PRODUCTS);
});
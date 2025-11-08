// main.js
(function(){
  const doc = document.documentElement;
  const toggle = document.getElementById('themeToggle');
  const nav = document.getElementById('nav');
  const openBtn = document.getElementById('navOpen');
  const closeBtn = document.getElementById('navClose');
  const cartBtn = document.getElementById('cartButton');
  const cartPanel = document.getElementById('cartPanel');
  const cartBackdrop = document.getElementById('cartBackdrop');
  const cartClose = document.getElementById('cartClose');
  const cartItemsEl = document.getElementById('cartItems');
  const cartTotalEl = document.getElementById('cartTotal');
  const cartCountEl = document.getElementById('cartCount');

  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
  const stored = localStorage.getItem('theme');
  if (stored === 'dark' || (!stored && prefersDark.matches)) {
    doc.classList.add('dark');
    toggle.textContent = '☀️';
  }
  toggle.addEventListener('click', () => {
    doc.classList.toggle('dark');
    const isDark = doc.classList.contains('dark');
    toggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  });
  openBtn.addEventListener('click', () => nav.classList.add('open'));
  closeBtn.addEventListener('click', () => nav.classList.remove('open'));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      nav.classList.remove('open');
      cartPanel.classList.remove('open');
      cartBackdrop.classList.remove('open');
    }
  });

  // Cart state
  const CART_KEY = 'cart.items';
  function getCart(){ try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch { return []; } }
  function setCart(items){ localStorage.setItem(CART_KEY, JSON.stringify(items)); updateBadge(items); }
  function updateBadge(items){ const count = items.reduce((a,i)=>a+i.qty,0); cartCountEl.textContent = String(count); }
  function formatMAD(n){ return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' MAD'; }
  function addToCart(product){ const items=getCart(); const idx=items.findIndex(i=>i.id===product.id); if(idx>-1){ items[idx].qty+=1; } else { items.push({ ...product, qty:1 }); } setCart(items); renderCart(); }
  function removeFromCart(id){ const items=getCart().filter(i=>i.id!==id); setCart(items); renderCart(); }
  function renderCart(){ const items=getCart(); cartItemsEl.innerHTML = items.map(i => (`<li class="cart-item"><img src="${i.image}" alt="${i.name}"><div><h4>${i.name}</h4><p class="price">${formatMAD(i.price)} × ${i.qty}</p></div><button data-remove="${i.id}" class="btn">Remove</button></li>`)).join(''); const total = items.reduce((a,i)=>a+i.price*i.qty,0); cartTotalEl.textContent = formatMAD(total); }

  document.body.addEventListener('click', e => {
    const target = e.target;
    if (target && target.classList && target.classList.contains('add-to-cart')) {
      const card = target.closest('[data-id]');
      if (card) {
        const product = {
          id: card.getAttribute('data-id'),
          name: card.getAttribute('data-name') || card.querySelector('h3').textContent,
          price: parseInt(card.getAttribute('data-price'), 10) || 0,
          image: card.getAttribute('data-image') || card.querySelector('img').getAttribute('src')
        };
        addToCart(product);
      }
    }
    if (target && target.hasAttribute && target.hasAttribute('data-remove')) {
      removeFromCart(target.getAttribute('data-remove'));
    }
  });

  cartBtn.addEventListener('click', () => { renderCart(); cartPanel.classList.add('open'); cartBackdrop.classList.add('open'); });
  cartClose.addEventListener('click', () => { cartPanel.classList.remove('open'); cartBackdrop.classList.remove('open'); });
  cartBackdrop.addEventListener('click', () => { cartPanel.classList.remove('open'); cartBackdrop.classList.remove('open'); });

  // init
  updateBadge(getCart());
})();

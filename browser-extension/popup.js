const resultsEl = document.getElementById('results');
const inputEl = document.getElementById('q');
const btnEl = document.getElementById('go');

async function loadProducts(query = '') {
  resultsEl.textContent = 'Loading...';
  try {
    const qs = query.trim() ? `&query=${encodeURIComponent(query.trim())}` : '';
    const res = await fetch(`https://devs.you/agent-api/v1/products?page=1&limit=8${qs}`, {
      headers: { Accept: 'application/json' }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const list = data.items || data.products || [];
    resultsEl.textContent = '';
    if (list.length === 0) {
      const fallback = document.createElement('a');
      fallback.className = 'item';
      fallback.href = `https://devs.you/search?q=${encodeURIComponent(query.trim())}`;
      fallback.target = '_blank';
      fallback.textContent = `Search full discussions for "${query.trim()}" on devs.you →`;
      resultsEl.appendChild(fallback);
      return;
    }
    for (const item of list) {
      const a = document.createElement('a');
      a.className = 'item';
      a.href = item.canonicalUrl || `https://devs.you/products/${item.slug}`;
      a.target = '_blank';
      a.textContent = item.name || item.slug;
      const sub = document.createElement('span');
      sub.className = 'sub';
      sub.textContent = (item.summary || item.subtitle || item.category || '').slice(0, 80);
      a.appendChild(sub);
      resultsEl.appendChild(a);
    }
  } catch (err) {
    resultsEl.textContent = `Unable to reach devs.you (${err.message}).`;
  }
}

btnEl.addEventListener('click', () => loadProducts(inputEl.value));
inputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') loadProducts(inputEl.value);
});

loadProducts();

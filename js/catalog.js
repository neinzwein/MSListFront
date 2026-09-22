// js/catalog.js
const Catalog = {
  init() {
    this.grid = document.getElementById('catalog-grid');
    this.search = document.getElementById('catalog-search');
    this.groupSelect = document.getElementById('catalog-group');
    
    this.renderGroups();
    this.render();
    
    this.search.addEventListener('input', () => this.render());
    this.groupSelect.addEventListener('change', () => this.render());
  },
  
  renderGroups() {
    const groups = [...new Set(CATALOG_DATA.map(o => o.group))].sort((a, b) => a - b);
    groups.forEach(g => {
      const opt = document.createElement('option');
      opt.value = g;
      opt.textContent = GROUPS[g] || `Группа ${g}`;
      this.groupSelect.appendChild(opt);
    });
  },
  
  render() {
    const query = this.search.value.toLowerCase().trim();
    const group = this.groupSelect.value;
    
    const filtered = CATALOG_DATA.filter(obj => {
      if (group && String(obj.group) !== group) return false;
      if (query) {
        const hay = (obj.name + ' ' + obj.synonyms.join(' ')).toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
    
    this.grid.innerHTML = filtered.map(obj => this.renderCard(obj)).join('');
    this.grid.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', (e) => this.handleAction(e));
    });
    this.grid.querySelectorAll('input[type="number"]').forEach(inp => {
      inp.addEventListener('change', (e) => this.handleInput(e));
    });
  },
  
  renderCard(obj) {
    const inCart = Cart.getQty(obj.id);
    const available = obj.available;
    const stockClass = available === 0 ? 'card__stock--empty' : available <= 2 ? 'card__stock--low' : '';
    const photo = obj.photo ? `<img src="${obj.photo}" alt="${obj.name}">` : '📦';
    
    return `
      <div class="card ${inCart > 0 ? 'card--in-cart' : ''}" data-id="${obj.id}">
        <div class="card__photo">${photo}</div>
        <div class="card__body">
          <div class="card__group">${GROUPS[obj.group] || ''}</div>
          <div class="card__title">${obj.name}</div>
          <div class="card__stock ${stockClass}">
            ${available > 0 ? `Доступно: ${available} шт.` : 'Нет в наличии'}
          </div>
          <div class="card__controls">
            <div class="card__qty">
              <button data-action="dec" data-id="${obj.id}" ${inCart === 0 ? 'disabled' : ''}>−</button>
              <input type="number" data-id="${obj.id}" value="${inCart}" min="0" max="${available}">
              <button data-action="inc" data-id="${obj.id}" ${inCart >= available ? 'disabled' : ''}>+</button>
            </div>
          </div>
        </div>
      </div>
    `;
  },
  
  handleAction(e) {
    const action = e.target.dataset.action;
    const id = e.target.dataset.id;
    const obj = CATALOG_DATA.find(o => o.id === id);
    const current = Cart.getQty(id);
    
    if (action === 'inc' && current < obj.available) {
      Cart.setQty(id, current + 1);
    } else if (action === 'dec' && current > 0) {
      Cart.setQty(id, current - 1);
    }
    this.render();
  },
  
  handleInput(e) {
    const id = e.target.dataset.id;
    const obj = CATALOG_DATA.find(o => o.id === id);
    let value = parseInt(e.target.value) || 0;
    value = Math.max(0, Math.min(value, obj.available));
    Cart.setQty(id, value);
    this.render();
  }
};

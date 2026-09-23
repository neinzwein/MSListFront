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

    // Делегирование клика по фото — открыть лайтбокс
    this.grid.addEventListener('click', (e) => {
      const img = e.target.closest('.variant__photo-img');
      if (img) {
        e.stopPropagation();
        openLightbox(img.dataset.photo, img.dataset.caption);
      }
    });
  },

  renderGroups() {
    GROUPS.forEach(g => {
      const opt = document.createElement('option');
      opt.value = g;
      opt.textContent = g;
      this.groupSelect.appendChild(opt);
    });
  },

  render() {
    const query = this.search.value.toLowerCase().trim();
    const group = this.groupSelect.value;

    const filtered = CATALOG_DATA.filter(obj => {
      if (group && obj.group !== group) return false;
      if (query) {
        const hay = (obj.name + ' ' + obj.variants.map(v => v.label).join(' ')).toLowerCase();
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
    const hasMultipleVariants = obj.variants.length > 1;
    const variantsHtml = obj.variants
      .map(v => this.renderVariant(obj, v, hasMultipleVariants))
      .join('');

    return `
      <div class="card" data-id="${obj.id}">
        <div class="card__header">
          <div class="card__group">${obj.group}</div>
          <div class="card__title">${obj.name}</div>
        </div>
        <div class="card__variants">${variantsHtml}</div>
      </div>
    `;
  },

  renderVariant(obj, v, showLabel) {
    const inCart = Cart.getQty(v.id);
    const stockClass = v.available === 0
      ? 'variant__stock--empty'
      : v.available <= 2 ? 'variant__stock--low' : '';

    const photoHtml = v.photo
      ? `<img src="${v.photo}" alt="${obj.name} ${v.label}" loading="lazy"
              data-photo="${v.photo}"
              data-caption="${obj.name} — ${v.label}"
              class="variant__photo-img">`
      : '';

    const labelHtml = showLabel
      ? `<div class="variant__label">${v.label}</div>`
      : '';

    return `
      <div class="variant ${inCart > 0 ? 'variant--in-cart' : ''}">
        <div class="variant__photo">${photoHtml}</div>
        <div class="variant__info">
          ${labelHtml}
          <div class="variant__stock ${stockClass}">
            ${v.available > 0 ? `Доступно: ${v.available} шт.` : 'Нет в наличии'}
          </div>
        </div>
        <div class="card__qty">
          <button data-action="dec" data-id="${v.id}" ${inCart === 0 ? 'disabled' : ''}>−</button>
          <input type="number" data-id="${v.id}" value="${inCart}" min="0" max="${v.available}">
          <button data-action="inc" data-id="${v.id}" ${inCart >= v.available ? 'disabled' : ''}>+</button>
        </div>
      </div>
    `;
  },

  handleAction(e) {
    const action = e.target.dataset.action;
    const id = e.target.dataset.id;
    const info = findVariant(id);
    if (!info) return;

    const current = Cart.getQty(id);
    if (action === 'inc' && current < info.variant.available) {
      Cart.setQty(id, current + 1);
    } else if (action === 'dec' && current > 0) {
      Cart.setQty(id, current - 1);
    }
    this.render();
  },

  handleInput(e) {
    const id = e.target.dataset.id;
    const info = findVariant(id);
    if (!info) return;

    let value = parseInt(e.target.value) || 0;
    value = Math.max(0, Math.min(value, info.variant.available));
    Cart.setQty(id, value);
    this.render();
  }
};

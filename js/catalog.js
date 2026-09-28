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

    this.grid.addEventListener('click', (e) => {
      const img = e.target.closest('.variant__photo-img');
      if (img) {
        e.stopPropagation();
        openLightbox(img.dataset.photo, img.dataset.caption, img.dataset.sheetName);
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

    // НЕ фильтруем по available — недоступные видны, но помечены.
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
    if (obj.id === 'info_stands') {
      return this.renderStandCard(obj);
    }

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

  renderStandCard(obj) {
    const stand = obj.variants[0];
    const panels = obj.variants.slice(1);

    const standHtml = this.renderVariant(obj, stand, true);
    const panelsHtml = panels.map(v => this.renderPanel(obj, v)).join('');

    const schemeHtml = obj.panelsImage
      ? `<div class="card__panels-scheme">
           <img src="${obj.panelsImage}"
                alt="Схема сменных панелей"
                loading="lazy"
                data-photo="${obj.panelsImage}"
                data-caption="${obj.name} — схема сменных панелей"
                data-sheet-name=""
                class="variant__photo-img">
         </div>`
      : '';

    return `
      <div class="card" data-id="${obj.id}">
        <div class="card__header">
          <div class="card__group">${obj.group}</div>
          <div class="card__title">${obj.name}</div>
        </div>

        <div class="card__variants">${standHtml}</div>
        ${schemeHtml}

        <div class="card__panels-title">Сменные панели (ферробумага)</div>
        <div class="card__panels">${panelsHtml}</div>
      </div>
    `;
  },

  renderVariant(obj, v, showLabel) {
    const inCart = Cart.getQty(v.id);
    const isUnavailable = !v.available || v.available <= 0;

    const photoHtml = v.photo
      ? `<img src="${v.photo}" alt="${obj.name} ${v.label}" loading="lazy"
              data-photo="${v.photo}"
              data-caption="${obj.name}${showLabel ? ' — ' + v.label : ''}"
              data-sheet-name="${v.sheetName || ''}"
              class="variant__photo-img">`
      : '';

    const labelHtml = showLabel
      ? `<div class="variant__label">${v.label}</div>`
      : '';

    const statusHtml = isUnavailable
      ? `<div class="variant__stock variant__stock--unavailable">Нет в наличии</div>`
      : '';

    return `
      <div class="variant ${inCart > 0 ? 'variant--in-cart' : ''} ${isUnavailable ? 'variant--unavailable' : ''}">
        <div class="variant__photo">${photoHtml}</div>
        <div class="variant__info">
          ${labelHtml}
          ${statusHtml}
        </div>
        <div class="card__qty">
          <button data-action="dec" data-id="${v.id}" ${inCart === 0 ? 'disabled' : ''}>−</button>
          <input type="number" data-id="${v.id}" value="${inCart}" min="0" max="${v.available}"
                 ${isUnavailable ? 'disabled' : ''}>
          <button data-action="inc" data-id="${v.id}" ${isUnavailable || inCart >= v.available ? 'disabled' : ''}>+</button>
        </div>
      </div>
    `;
  },

  renderPanel(obj, v) {
    const inCart = Cart.getQty(v.id);
    const isUnavailable = !v.available || v.available <= 0;

    const statusHtml = isUnavailable
      ? `<div class="panel__stock panel__stock--unavailable">Нет в наличии</div>`
      : '';

    return `
      <div class="panel ${inCart > 0 ? 'panel--in-cart' : ''} ${isUnavailable ? 'panel--unavailable' : ''}">
        <div class="panel__label">${v.label}</div>
        ${statusHtml}
        <div class="card__qty">
          <button data-action="dec" data-id="${v.id}" ${inCart === 0 ? 'disabled' : ''}>−</button>
          <input type="number" data-id="${v.id}" value="${inCart}" min="0" max="${v.available}"
                 ${isUnavailable ? 'disabled' : ''}>
          <button data-action="inc" data-id="${v.id}" ${isUnavailable || inCart >= v.available ? 'disabled' : ''}>+</button>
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

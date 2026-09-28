// js/presentation.js
const Presentation = {
  items: {},

  init() {
    this.grid = document.getElementById('pres-grid');
    this.search = document.getElementById('pres-search');
    this.groupSelect = document.getElementById('pres-group');
    this.generateBtn = document.getElementById('pres-generate');

    this.renderGroups();
    this.render();

    this.search.addEventListener('input', () => this.render());
    this.groupSelect.addEventListener('change', () => this.render());

    this.grid.addEventListener('click', (e) => {
      const img = e.target.closest('.variant__photo-img');
      if (img) {
        e.stopPropagation();
        openLightbox(img.dataset.photo, img.dataset.caption, img.dataset.sheetName);
        return;
      }
      const btn = e.target.closest('[data-pres-action]');
      if (btn) {
        e.preventDefault();
        this.handleAction(btn.dataset.presAction, btn.dataset.id);
      }
    });

    this.generateBtn.addEventListener('click', () => this.generate());

    const closeBtn = document.getElementById('pres-result-close');
    const modal = document.getElementById('pres-result');
    if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.remove('modal--visible'));
    if (modal) modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('modal--visible');
    });
  },

  renderGroups() {
    if (!this.groupSelect) return;
    GROUPS.forEach(g => {
      const opt = document.createElement('option');
      opt.value = g;
      opt.textContent = g;
      this.groupSelect.appendChild(opt);
    });
  },

  getQty(id) { return this.items[id] || 0; },

  setQty(id, qty) {
    const info = findVariant(id);
    if (!info) return;
    const max = Math.max(0, Number(info.variant.available) || 0);
    qty = Math.max(0, Math.min(qty, max));
    if (qty <= 0) delete this.items[id];
    else this.items[id] = qty;
    this.render();
  },

  handleAction(action, id) {
    const info = findVariant(id);
    if (!info) return;
    const current = this.getQty(id);
    if (action === 'inc' && current < info.variant.available) this.setQty(id, current + 1);
    else if (action === 'dec' && current > 0) this.setQty(id, current - 1);
  },

  render() {
    if (!this.grid) return;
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
  },

  renderCard(obj) {
    if (obj.id === 'info_stands') {
      return this.renderStandCard(obj);
    }

    const multiple = obj.variants.length > 1;
    const variantsHtml = obj.variants.map(v => this.renderVariant(v, multiple)).join('');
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

    const standHtml = this.renderVariant(stand, true);
    const panelsHtml = panels.map(v => this.renderPanel(v)).join('');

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

  renderVariant(v, showLabel) {
    const inCart = this.getQty(v.id);
    const unavail = !v.available || v.available <= 0;
    const photo = v.photo
      ? `<img src="${v.photo}" alt="" loading="lazy"
              class="variant__photo-img"
              data-photo="${v.photo}"
              data-caption="">
         ` : '';
    const label = showLabel ? `<div class="variant__label">${v.label}</div>` : '';
    const status = unavail ? `<div class="variant__stock variant__stock--unavailable">Нет в наличии</div>` : '';

    return `
      <div class="variant ${inCart > 0 ? 'variant--in-cart' : ''} ${unavail ? 'variant--unavailable' : ''}">
        <div class="variant__photo">${photo}</div>
        <div class="variant__info">
          ${label}
          ${status}
        </div>
        <div class="card__qty">
          <button data-pres-action="dec" data-id="${v.id}" ${inCart === 0 ? 'disabled' : ''}>−</button>
          <input type="number" value="${inCart}" readonly>
          <button data-pres-action="inc" data-id="${v.id}" ${unavail || inCart >= v.available ? 'disabled' : ''}>+</button>
        </div>
      </div>
    `;
  },

  renderPanel(v) {
    const inCart = this.getQty(v.id);
    const unavail = !v.available || v.available <= 0;
    const status = unavail ? `<div class="panel__stock panel__stock--unavailable">Нет в наличии</div>` : '';

    return `
      <div class="panel ${inCart > 0 ? 'panel--in-cart' : ''} ${unavail ? 'panel--unavailable' : ''}">
        <div class="panel__label">${v.label}</div>
        ${status}
        <div class="card__qty">
          <button data-pres-action="dec" data-id="${v.id}" ${inCart === 0 ? 'disabled' : ''}>−</button>
          <input type="number" value="${inCart}" readonly>
          <button data-pres-action="inc" data-id="${v.id}" ${unavail || inCart >= v.available ? 'disabled' : ''}>+</button>
        </div>
      </div>
    `;
  },

  getData() {
    return Object.entries(this.items).map(([id, qty]) => {
      const info = findVariant(id);
      if (!info) return null;
      return {
        id,
        qty,
        sheetName: info.variant.sheetName || '',
        label: info.variant.label || ''
      };
    }).filter(Boolean);
  },

  async generate() {
    const objects = this.getData();
    if (!objects.length) {
      showToast('Выберите хотя бы один объект', 'error');
      return;
    }

    this.generateBtn.disabled = true;
    this.generateBtn.textContent = 'Генерация...';

    try {
      const res = await API.generatePresentation(objects);
      if (!res.success) {
        showToast(res.error || 'Ошибка генерации', 'error');
        return;
      }
      this.showResult(res);
    } catch (e) {
      showToast('Ошибка: ' + e.message, 'error');
    } finally {
      this.generateBtn.disabled = false;
      this.generateBtn.textContent = 'Создать презентацию';
    }
  },

  showResult(res) {
    const modal = document.getElementById('pres-result');
    const info = document.getElementById('pres-result-info');
    const openLink = document.getElementById('pres-open-slides');
    if (openLink && res.fileId) {
      openLink.href = 'https://docs.google.com/presentation/d/' + res.fileId + '/edit';
    }
    document.getElementById('pres-download-pptx').href = res.pptxUrl;
    document.getElementById('pres-download-pdf').href = res.pdfUrl;

    let msg = 'Слайдов в презентации: ' + res.slideCount + '. Ссылки живут, пока файл в Drive.';
    if (res.shareWarning) {
      msg += ' ⚠️ Не удалось открыть доступ по ссылке — скачать файл сможет только владелец Drive.';
    }
    info.textContent = msg;
    modal.classList.add('modal--visible');
  }
};

// js/cart.js
const Cart = {
  items: {},

  init() {
    this.body = document.getElementById('cart-body');
    this.count = document.getElementById('cart-count');
    this.submitBtn = document.getElementById('submit-application');
    this.cartEl = document.getElementById('cart');
    this.toggleBtn = document.getElementById('cart-toggle');

    this.toggleBtn.addEventListener('click', () => {
      this.cartEl.classList.toggle('cart--collapsed');
      this.toggleBtn.textContent = this.cartEl.classList.contains('cart--collapsed') ? '+' : '−';
    });

    this.submitBtn.addEventListener('click', () => this.submit());
    this.render();
  },

  getQty(id) {
    return this.items[id] || 0;
  },

  setQty(id, qty) {
    const info = findVariant(id);
    if (!info) return;

    const maxAvailable = Math.max(0, Number(info.variant.available) || 0);
    qty = Math.max(0, Math.min(qty, maxAvailable));

    if (info.obj.mode === 'single' && qty > 0) {
      info.obj.variants.forEach(v => {
        if (v.id !== id) delete this.items[v.id];
      });
    }

    if (qty <= 0) {
      delete this.items[id];
    } else {
      this.items[id] = qty;
    }

    this.render();
  },

  render() {
    const entries = Object.entries(this.items);
    this.count.textContent = entries.length;

    if (entries.length === 0) {
      this.body.innerHTML = '<p class="cart__empty">Объекты не выбраны</p>';
      return;
    }

    this.body.innerHTML = entries.map(([id, qty]) => {
      const info = findVariant(id);
      if (!info) return '';
      // Для отображения в корзине — полное имя с вариантом
      const displayLabel = info.obj.variants.length > 1
        ? `${info.obj.name} — ${info.variant.label}`
        : info.obj.name;
      return `
        <div class="cart__item">
          <span class="cart__item-name">${displayLabel}</span>
          <span class="cart__item-qty">${qty} шт.</span>
          <button class="cart__remove" data-remove="${id}">×</button>
        </div>
      `;
    }).join('');

    this.body.querySelectorAll('[data-remove]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.setQty(e.target.dataset.remove, 0);
        Catalog.render();
      });
    });
  },

  // ВАЖНО: label — чистый, без префикса «Объект — ...»
  // Именно это уходит в payload.objects и дальше в столбец E.
  getData() {
    return Object.entries(this.items).map(([id, qty]) => {
      const info = findVariant(id);
      let label = '';
      let sheetName = id;
      let groupNum = null;
      if (info) {
        label = info.variant.label || '';
        sheetName = info.variant.sheetName || info.obj.name;
        groupNum = info.variant.groupNum || null;
      }
      return { id, qty, label, sheetName, groupNum };
    });
  },

  getCatalogForAI() {
    return CATALOG_DATA.map(obj => ({
      name: obj.name,
      group: obj.group,
      variants: obj.variants.map(v => ({
        id: v.id,
        label: v.label,
        sheetName: v.sheetName,
        groupNum: v.groupNum,
        available: v.available
      }))
    }));
  },

  clear() {
    this.items = {};
    this.render();
  },

  async submit() {
    const form = document.getElementById('application-form');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    const textEl = document.getElementById('raw-text');
    const textValue = textEl ? textEl.value.trim() : '';

    const objects = this.getData();
    const hasAnyField = data.event || data.date_start || data.place ||
                        data.responsible || textValue;
    if (objects.length === 0 && !hasAnyField) {
      showToast('Заполните форму, выберите объекты или вставьте текст', 'error');
      return;
    }

    const dateErr = validateDates(data);
    if (dateErr) {
      showToast(dateErr, 'error');
      if (typeof validateAllDates === 'function') validateAllDates();
      return;
    }

    const payload = {
      action: 'submitApplication',
      event: data.event || '',
      participants: data.participants || '',
      date_start: data.date_start || '',
      date_end: data.date_end || '',
      install: data.install || '',
      dismantle: data.dismantle || '',
      place: data.place || '',
      responsible: data.responsible || '',
      text: textValue,
      objects: objects,
      catalog: this.getCatalogForAI()
    };

    this.submitBtn.disabled = true;
    this.submitBtn.textContent = textValue && objects.length === 0
      ? 'Распознаём текст...'
      : 'Отправка...';

    try {
      const result = await API.post(payload);
      if (result.success) {
        showToast('Заявка отправлена!', 'success');
        this.clear();
        form.reset();
        if (textEl) textEl.value = '';
        setTimeout(() => {
          window.location.href = 'success.html?id=' + result.applicationId;
        }, 1500);
      } else {
        showToast(result.error || 'Ошибка отправки', 'error');
      }
    } catch (err) {
      showToast('Ошибка соединения: ' + err.message, 'error');
    } finally {
      this.submitBtn.disabled = false;
      this.submitBtn.textContent = 'Отправить заявку';
    }
  }
};

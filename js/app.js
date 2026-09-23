// js/app.js
document.addEventListener('DOMContentLoaded', () => {
  // Роутинг по табам
  document.querySelectorAll('.nav__btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav__btn').forEach(b => b.classList.remove('nav__btn--active'));
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('tab--active'));

      btn.classList.add('nav__btn--active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('tab--active');
    });
  });

  // Инициализация модулей
  Catalog.init();
  Cart.init();

  // Обработка текстового режима
  document.getElementById('parse-text').addEventListener('click', async () => {
    const text = document.getElementById('raw-text').value.trim();
    if (!text) {
      showToast('Вставьте текст заявки', 'error');
      return;
    }

    const btn = document.getElementById('parse-text');
    btn.disabled = true;
    btn.textContent = 'Распознавание...';

    try {
      const result = await API.post({
        action: 'parseText',
        token: CONFIG.API_TOKEN,
        text: text
      });

      if (result.success) {
        const form = document.getElementById('application-form');
        if (result.event) form.event.value = result.event;
        if (result.date_start) form.date_start.value = result.date_start;
        if (result.install) form.install.value = result.install;
        if (result.dismantle) form.dismantle.value = result.dismantle;
        if (result.place) form.place.value = result.place;
        if (result.responsible) form.responsible.value = result.responsible;

        if (result.objects && result.objects.length) {
          result.objects.forEach(o => Cart.setQty(o.id, o.qty));
          Catalog.render();
        }

        document.querySelector('[data-tab="form"]').click();
        showToast('Распознано! Проверьте данные', 'success');
      } else {
        showToast('Не удалось распознать: ' + (result.error || ''), 'error');
      }
    } catch (err) {
      showToast('Ошибка: ' + err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Распознать через ИИ';
    }
  });

  // ==== Лайтбокс ====
  const lightbox = document.getElementById('lightbox');
  const lightboxClose = document.getElementById('lightbox-close');

  // Клик по фону — закрыть
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Клик по крестику — закрыть
  lightboxClose.addEventListener('click', (e) => {
    e.stopPropagation();
    closeLightbox();
  });

  // Esc — закрыть
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });
});

// ==== Уведомления ====
function showToast(message, type = '') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = 'toast toast--visible' + (type ? ' toast--' + type : '');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.className = 'toast';
  }, 3000);
}

// ==== Просмотр фото ====
function openLightbox(src, caption) {
  const box = document.getElementById('lightbox');
  const img = document.getElementById('lightbox-img');
  const cap = document.getElementById('lightbox-caption');

  img.src = src;
  cap.textContent = caption || '';
  box.classList.add('lightbox--visible');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const box = document.getElementById('lightbox');
  box.classList.remove('lightbox--visible');
  document.body.style.overflow = '';
}

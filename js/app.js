// js/app.js
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.nav__btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav__btn').forEach(b => b.classList.remove('nav__btn--active'));
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('tab--active'));

      btn.classList.add('nav__btn--active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('tab--active');
    });
  });

  Catalog.init();
  Cart.init();

  // ==== Авто-подстановка даты конца ====
  const startEl = document.getElementById('date-start');
  const endEl = document.getElementById('date-end');

  if (startEl && endEl) {
    let manualEnd = false; // пользователь вручную менял дату конца

    const syncEnd = () => {
      if (!manualEnd) {
        endEl.value = startEl.value;
      }
    };

    // Срабатывает и при выборе из календаря, и при ручном вводе
    startEl.addEventListener('input', syncEnd);
    startEl.addEventListener('change', syncEnd);

    // Если пользователь сам меняет дату конца — больше её не трогаем
    endEl.addEventListener('input', (e) => {
      // e.isTrusted === true, если событие от реального пользователя,
      // а не от нашего скрипта
      if (e.isTrusted) {
        manualEnd = !!endEl.value;
      }
    });
  }

  // ==== Лайтбокс ====
  const lightbox = document.getElementById('lightbox');
  const lightboxClose = document.getElementById('lightbox-close');

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  lightboxClose.addEventListener('click', (e) => {
    e.stopPropagation();
    closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });
});

function showToast(message, type = '') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = 'toast toast--visible' + (type ? ' toast--' + type : '');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.className = 'toast';
  }, 3000);
}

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

// js/data.js
// mode: 'single' — выбрать можно только один вариант (например, арка 7500 ИЛИ 5000)
// режим по умолчанию 'multi' — можно задать количество для каждого варианта независимо (флаги: и красные, и белые)

const CATALOG_DATA = [
  // ========== АРКИ ==========
  {
    id: 'arch',
    name: 'Входная двусторонняя арка',
    group: 'Арки',
    mode: 'single',
    variants: [
      { id: 'obj_01', label: '7500 мм', available: 1, photo: 'assets/objects/obj_01.png' },
      { id: 'obj_02', label: '5000 мм', available: 1, photo: 'assets/objects/obj_02.png' }
    ]
  },

  // ========== ОБЪЕМНЫЕ НАДПИСИ ==========
  {
    id: 'hashtag_ms',
    name: 'Объемная надпись #МОСКОВСКИЙ СПОРТ на подиуме',
    group: 'Объемные надписи',
    mode: 'single',
    variants: [
      { id: 'obj_03', label: 'Красные буквы', available: 1, photo: 'assets/objects/obj_03.png' },
      { id: 'obj_04', label: 'Белые буквы',   available: 1, photo: 'assets/objects/obj_04.png' }
    ]
  },
  {
    id: 'hashtag_sport_mos_ru',
    name: 'Объемная надпись #SPORT.MOS.RU на подиуме',
    group: 'Объемные надписи',
    variants: [
      { id: 'obj_05', label: 'Стандарт', available: 0, photo: 'assets/objects/obj_05.png' }
    ]
  },
  {
    id: 'vsemaled',
    name: 'Объемная надпись #ВСЕНАЛЁД на подиуме',
    group: 'Объемные надписи',
    variants: [
      { id: 'obj_07', label: 'Стандарт', available: 1, photo: 'assets/objects/obj_07.png' }
    ]
  },
  {
    id: 'vsemalyzhi',
    name: 'Объемная надпись #ВСЕНАЛЫЖИ на подиуме',
    group: 'Объемные надписи',
    variants: [
      { id: 'obj_08', label: 'Стандарт', available: 1, photo: 'assets/objects/obj_08.png' }
    ]
  },

  // ========== БРЕНДВОЛЫ И СТЕНДЫ ==========
  {
    id: 'brandwall',
    name: 'Брендвол всепогодный с объемным логотипом',
    group: 'Брендволы и стенды',
    variants: [
      { id: 'obj_06', label: 'Стандарт', available: 1, photo: 'assets/objects/obj_06.png' }
    ]
  },
  {
    id: 'stand_ms',
    name: 'Стенд с объемным логотипом «Московский спорт»',
    group: 'Брендволы и стенды',
    variants: [
      { id: 'obj_09', label: 'Стандарт', available: 1, photo: 'assets/objects/obj_09.png' }
    ]
  },
  {
    id: 'finish_arches',
    name: 'Интерактивный стенд «Финишная арка»',
    group: 'Брендволы и стенды',
    variants: [
      { id: 'obj_10', label: '№1', available: 1, photo: 'assets/objects/obj_10.png' },
      { id: 'obj_11', label: '№2', available: 1, photo: 'assets/objects/obj_11.png' }
    ]
  },

  // ========== ЛОГОТИПЫ ==========
  {
    id: 'logo_low',
    name: 'Логотип объемный (на низком подиуме)',
    group: 'Логотипы',
    variants: [
      { id: 'obj_12', label: 'Стандарт', available: 2, photo: 'assets/objects/obj_12.png' }
    ]
  },
  {
    id: 'logo_big',
    name: 'Логотип объемный большой',
    group: 'Логотипы',
    variants: [
      { id: 'obj_13', label: 'Стандарт', available: 1, photo: 'assets/objects/obj_13.png' }
    ]
  },
  {
    id: 'logo_small',
    name: 'Логотип объемный малый',
    group: 'Логотипы',
    variants: [
      { id: 'obj_14', label: 'Стандарт', available: 0, photo: 'assets/objects/obj_14.png' }
    ]
  },
  {
    id: 'logo_red_low',
    name: 'Объемный логотип на подиуме (красный низ, белый лого)',
    group: 'Логотипы',
    variants: [
      { id: 'obj_15', label: 'Стандарт', available: 2, photo: 'assets/objects/obj_15.png' }
    ]
  },
  {
    id: 'logo_light',
    name: 'Объемный логотип на подиуме (светящийся)',
    group: 'Логотипы',
    variants: [
      { id: 'obj_16', label: 'Стандарт', available: 1, photo: 'assets/objects/obj_16.png' }
    ]
  },

  // ========== ХЕШТЕГИ ==========
  {
    id: 'hashtag',
    name: 'Объемная надпись с хэштегом #МОСКОВСКИЙ СПОРТ',
    group: 'Хештеги',
    variants: [
      { id: 'obj_17', label: 'Стандарт', available: 5, photo: 'assets/objects/obj_17.png' }
    ]
  },

  // ========== ПЬЕДЕСТАЛЫ ==========
  {
    id: 'pedestal_universal_big',
    name: 'Пьедестал универсальный (большой)',
    group: 'Пьедесталы',
    variants: [
      { id: 'obj_18', label: 'Стандарт', available: 1, photo: 'assets/objects/obj_18.png' }
    ]
  },
  {
    id: 'pedestal_individual_big',
    name: 'Пьедестал индивидуальный (большой)',
    group: 'Пьедесталы',
    variants: [
      { id: 'obj_19', label: 'Стандарт', available: 1, photo: 'assets/objects/obj_19.png' }
    ]
  },
  {
    id: 'pedestal_individual_small',
    name: 'Пьедестал индивидуальный (малый)',
    group: 'Пьедесталы',
    variants: [
      { id: 'obj_20', label: 'Стандарт', available: 1, photo: 'assets/objects/obj_20.png' }
    ]
  },
  {
    id: 'pedestal_universal_small',
    name: 'Пьедестал универсальный (малый)',
    group: 'Пьедесталы',
    variants: [
      { id: 'obj_21', label: 'Стандарт', available: 0, photo: 'assets/objects/obj_21.png' }
    ]
  },

  // ========== БОЧКИ ==========
  {
    id: 'barrels',
    name: 'Брендированные бочки',
    group: 'Бочки',
    variants: [
      { id: 'obj_22', label: 'Стандарт', available: 20, photo: 'assets/objects/obj_22.png' }
    ]
  },
  {
    id: 'barrel_chess',
    name: 'Брендированная бочка для игры в шахматы',
    group: 'Бочки',
    variants: [
      { id: 'obj_25', label: 'Стандарт', available: 10, photo: 'assets/objects/obj_25.png' }
    ]
  },

  // ========== СТОЙКИ И ПАНЕЛИ ==========
  {
    id: 'info_stands',
    name: 'Информационные стойки/стойки навигации',
    group: 'Стойки',
    variants: [
      // Сама стойка
      { id: 'obj_26', label: 'Стойка', available: 6, photo: 'assets/objects/obj_26.png' },

      // Малые панели (740×645) — на треть стороны
      { id: 'panel_vip',        label: 'VIP (740×645)',              available: 3, photo: 'assets/objects/panel_vip.png' },
      { id: 'panel_entrance',   label: 'ВХОД (740×645)',             available: 3, photo: 'assets/objects/panel_entrance.png' },
      { id: 'panel_arrows_sm',  label: 'Стрелки (740×645)',          available: 3, photo: 'assets/objects/panel_arrows_sm.png' },
      { id: 'panel_parking',    label: 'Парковка Р (740×645)',       available: 3, photo: 'assets/objects/panel_parking.png' },
      { id: 'panel_parking_in', label: 'Въезд на парковку (740×645)', available: 3, photo: 'assets/objects/panel_parking_in.png' },
      { id: 'panel_ms_sm',      label: 'МОСКОВСКИЙ СПОРТ (740×645)', available: 3, photo: 'assets/objects/panel_ms_sm.png' },
      { id: 'panel_welcome_sm', label: 'Добро пожаловать (740×645)', available: 3, photo: 'assets/objects/panel_welcome_sm.png' },
      { id: 'panel_logo_white', label: 'Белый логотип (740×645)',    available: 3, photo: 'assets/objects/panel_logo_white.png' },
      { id: 'panel_exit',       label: 'ВЫХОД (740×645)',            available: 3, photo: 'assets/objects/panel_exit.png' },

      // Большие панели (740×1935) — на всю сторону
      { id: 'panel_reg',        label: 'РЕГИСТРАЦИЯ (740×1935)',         available: 3, photo: 'assets/objects/panel_reg.png' },
      { id: 'panel_ms_lg',      label: 'МОСКОВСКИЙ СПОРТ (740×1935)',    available: 3, photo: 'assets/objects/panel_ms_lg.png' },
      { id: 'panel_welcome_lg', label: 'ДОБРО ПОЖАЛОВАТЬ (740×1935)',    available: 3, photo: 'assets/objects/panel_welcome_lg.png' },
      { id: 'panel_parking_lg', label: 'ВЪЕЗД НА ПАРКОВКУ (740×1935)',   available: 3, photo: 'assets/objects/panel_parking_lg.png' },
      { id: 'panel_arrows_lg',  label: 'Стрелки (740×1935)',             available: 3, photo: 'assets/objects/panel_arrows_lg.png' }
    ]
  },

  // ========== ФЛАГИ ==========
  {
    id: 'winds',
    name: 'Флаги виндеры',
    group: 'Флаги',
    variants: [
      { id: 'obj_23a', label: 'Красные', available: 43, photo: 'assets/objects/obj_23a.png' },
      { id: 'obj_23b', label: 'Белые',   available: 43, photo: 'assets/objects/obj_23b.png' }
    ]
  },
  {
    id: 'flags_mast',
    name: 'Флаги мачты уличные',
    group: 'Флаги',
    variants: [
      { id: 'obj_28a', label: 'Красные', available: 20, photo: 'assets/objects/obj_28a.png' },
      { id: 'obj_28b', label: 'Белые',   available: 20, photo: 'assets/objects/obj_28b.png' }
    ]
  },

  // ========== ФАНБАРЬЕРЫ ==========
  {
    id: 'fence_covers',
    name: 'Чехлы на фанбарьеры',
    group: 'Фанбарьеры',
    variants: [
      { id: 'obj_24a', label: 'Красные', available: 45, photo: 'assets/objects/obj_24a.png' },
      { id: 'obj_24b', label: 'Белые',   available: 45, photo: 'assets/objects/obj_24b.png' }
    ]
  },

  // ========== МЕБЕЛЬ ==========
  {
    id: 'bean_bag',
    name: 'Кресло-мешок',
    group: 'Мебель',
    variants: [
      { id: 'obj_29', label: 'Стандарт', available: 20, photo: 'assets/objects/obj_29.png' }
    ]
  }
];

// Список групп для фильтра (порядок как в каталоге)
const GROUPS = [
  'Арки',
  'Объемные надписи',
  'Брендволы и стенды',
  'Логотипы',
  'Хештеги',
  'Пьедесталы',
  'Бочки',
  'Стойки',
  'Флаги',
  'Фанбарьеры',
  'Мебель'
];

// Найти вариант по его ID (obj_01, obj_23a, panel_vip...)
function findVariant(variantId) {
  for (const obj of CATALOG_DATA) {
    const v = obj.variants.find(x => x.id === variantId);
    if (v) return { obj, variant: v };
  }
  return null;
}

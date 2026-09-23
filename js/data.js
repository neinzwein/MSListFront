// js/data.js

const CATALOG_DATA = [
  {
    id: 'arch',
    name: 'Входная двусторонняя арка',
    group: 'Арки',
    mode: 'single',
    variants: [
      { id: 'obj_01', label: '7500 мм', available: 1, photo: 'assets/objects/obj_01.png',
        sheetName: 'Входная двусторонняя арка (7500 мм)' },
      { id: 'obj_02', label: '5000 мм', available: 1, photo: 'assets/objects/obj_02.png',
        sheetName: 'Входная двусторонняя арка (5000 мм)' }
    ]
  },

  {
    id: 'hashtag_ms',
    name: 'Объемная надпись #МОСКОВСКИЙ СПОРТ на подиуме',
    group: 'Объемные надписи',
    variants: [
      { id: 'obj_03', label: 'Красные буквы', available: 1, photo: 'assets/objects/obj_03.png',
        sheetName: 'Объемная надпись #МОСКОВСКИЙ СПОРТ на подиуме (с красными буквами)' },
      { id: 'obj_04', label: 'Белые буквы', available: 1, photo: 'assets/objects/obj_04.png',
        sheetName: 'Объемная надпись #МОСКОВСКИЙ СПОРТ на подиуме (с белыми буквами)' }
    ]
  },
  {
    id: 'hashtag_sport_mos_ru',
    name: 'Объемная надпись #SPORT.MOS.RU на подиуме',
    group: 'Объемные надписи',
    variants: [
      { id: 'obj_05', label: 'Стандарт', available: 0, photo: 'assets/objects/obj_05.png',
        sheetName: 'Объемная надпись #SPORT.MOS.RU на подиуме' }
    ]
  },
  {
    id: 'vsemaled',
    name: 'Объемная надпись #ВСЕНАЛЁД на подиуме',
    group: 'Объемные надписи',
    variants: [
      { id: 'obj_07', label: 'Стандарт', available: 1, photo: 'assets/objects/obj_07.png',
        sheetName: 'Объемная надпись #ВСЕНАЛЁД на подиуме' }
    ]
  },
  {
    id: 'vsemalyzhi',
    name: 'Объемная надпись #ВСЕНАЛЫЖИ на подиуме',
    group: 'Объемные надписи',
    variants: [
      { id: 'obj_08', label: 'Стандарт', available: 1, photo: 'assets/objects/obj_08.png',
        sheetName: 'Объемная надпись #ВСЕНАЛЫЖИ на подиуме' }
    ]
  },

  {
    id: 'brandwall',
    name: 'Брендвол всепогодный с объемным логотипом',
    group: 'Брендволы и стенды',
    variants: [
      { id: 'obj_06', label: 'Стандарт', available: 1, photo: 'assets/objects/obj_06.png',
        sheetName: 'Брендвол всепогодный с объемным логотипом' }
    ]
  },
  {
    id: 'stand_ms',
    name: 'Стенд с объемным логотипом «Московский спорт»',
    group: 'Брендволы и стенды',
    variants: [
      { id: 'obj_09', label: 'Стандарт', available: 1, photo: 'assets/objects/obj_09.png',
        sheetName: 'Стенд с объемным логотипом «Московский спорт»' }
    ]
  },
  {
    id: 'finish_arches',
    name: 'Интерактивный стенд «Финишная арка»',
    group: 'Брендволы и стенды',
    variants: [
      { id: 'obj_10', label: '№1', available: 1, photo: 'assets/objects/obj_10.png',
        sheetName: 'Интерактивный стенд «Финишная арка №1»' },
      { id: 'obj_11', label: '№2', available: 1, photo: 'assets/objects/obj_11.png',
        sheetName: 'Интерактивный стенд «Финишная арка №2»' }
    ]
  },

  {
    id: 'logo_low',
    name: 'Логотип объемный (на низком подиуме)',
    group: 'Логотипы',
    variants: [
      { id: 'obj_12', label: 'Стандарт', available: 2, photo: 'assets/objects/obj_12.png',
        sheetName: 'Логотип объемный (на низком подиуме)' }
    ]
  },
  {
    id: 'logo_big',
    name: 'Логотип объемный большой',
    group: 'Логотипы',
    variants: [
      { id: 'obj_13', label: 'Стандарт', available: 1, photo: 'assets/objects/obj_13.png',
        sheetName: 'Логотип объемный большой' }
    ]
  },
  {
    id: 'logo_small',
    name: 'Логотип объемный малый',
    group: 'Логотипы',
    variants: [
      { id: 'obj_14', label: 'Стандарт', available: 0, photo: 'assets/objects/obj_14.png',
        sheetName: 'Логотип объемный малый' }
    ]
  },
  {
    id: 'logo_red_low',
    name: 'Объемный логотип на подиуме (красный низ, белый лого)',
    group: 'Логотипы',
    variants: [
      { id: 'obj_15', label: 'Стандарт', available: 2, photo: 'assets/objects/obj_15.png',
        sheetName: 'Объемный логотип на подиуме односторонний (красный низ белый лого)' }
    ]
  },
  {
    id: 'logo_light',
    name: 'Объемный логотип на подиуме (светящийся)',
    group: 'Логотипы',
    variants: [
      { id: 'obj_16', label: 'Стандарт', available: 1, photo: 'assets/objects/obj_16.png',
        sheetName: 'Объемный логотип на подиуме односторонний (светящийся)' }
    ]
  },

  {
    id: 'hashtag',
    name: 'Объемная надпись с хэштегом #МОСКОВСКИЙ СПОРТ',
    group: 'Хештеги',
    variants: [
      { id: 'obj_17', label: 'Стандарт', available: 5, photo: 'assets/objects/obj_17.png',
        sheetName: 'Объемная надпись с хэштегом #МОСКОВСКИЙ СПОРТ' }
    ]
  },

  {
    id: 'pedestal_universal_big',
    name: 'Пьедестал универсальный (большой)',
    group: 'Пьедесталы',
    variants: [
      { id: 'obj_18', label: 'Стандарт', available: 1, photo: 'assets/objects/obj_18.png',
        sheetName: 'Пьедестал для награждения призеров универсальный (большой)' }
    ]
  },
  {
    id: 'pedestal_individual_big',
    name: 'Пьедестал индивидуальный (большой)',
    group: 'Пьедесталы',
    variants: [
      { id: 'obj_19', label: 'Стандарт', available: 1, photo: 'assets/objects/obj_19.png',
        sheetName: 'Пьедестал для награждения призеров индивидуальный (большой)' }
    ]
  },
  {
    id: 'pedestal_individual_small',
    name: 'Пьедестал индивидуальный (малый)',
    group: 'Пьедесталы',
    variants: [
      { id: 'obj_20', label: 'Стандарт', available: 1, photo: 'assets/objects/obj_20.png',
        sheetName: 'Пьедестал для награждения призеров индивидуальный (малый)' }
    ]
  },
  {
    id: 'pedestal_universal_small',
    name: 'Пьедестал универсальный (малый)',
    group: 'Пьедесталы',
    variants: [
      { id: 'obj_21', label: 'Стандарт', available: 0, photo: 'assets/objects/obj_21.png',
        sheetName: 'Пьедестал для награждения призеров универсальный (малый)' }
    ]
  },

  {
    id: 'barrels',
    name: 'Брендированные бочки',
    group: 'Бочки',
    variants: [
      { id: 'obj_22', label: 'Стандарт', available: 20, photo: 'assets/objects/obj_22.png',
        sheetName: 'Брендированные бочки' }
    ]
  },
  {
    id: 'barrel_chess',
    name: 'Брендированная бочка для игры в шахматы',
    group: 'Бочки',
    variants: [
      { id: 'obj_25', label: 'Стандарт', available: 10, photo: 'assets/objects/obj_25.png',
        sheetName: 'Брендированная бочка для игры в шахматы' }
    ]
  },

  {
    id: 'info_stands',
    name: 'Информационные стойки/стойки навигации',
    group: 'Стойки',
    variants: [
      { id: 'obj_26', label: 'Стойка', available: 6, photo: 'assets/objects/obj_26.png',
        sheetName: 'Информационные стойки/стойки навигации' },

      { id: 'panel_ms_vertical', label: 'МОСКОВСКИЙ СПОРТ (740×1935)', available: 3, photo: 'assets/objects/panel_ms_vertical.png',
        sheetName: 'Сменная панель МОСКОВСКИЙ СПОРТ (740×1935)' },
      { id: 'panel_welcome_vertical', label: 'ДОБРО ПОЖАЛОВАТЬ (740×1935)', available: 3, photo: 'assets/objects/panel_welcome_vertical.png',
        sheetName: 'Сменная панель ДОБРО ПОЖАЛОВАТЬ (740×1935)' },
      { id: 'panel_pattern_ms', label: 'Узор с логотипом (740×1935)', available: 3, photo: 'assets/objects/panel_pattern_ms.png',
        sheetName: 'Сменная панель Узор с логотипом (740×1935)' },

      { id: 'panel_vip', label: 'VIP (740×645)', available: 3, photo: 'assets/objects/panel_vip.png',
        sheetName: 'Сменная панель VIP (740×645)' },
      { id: 'panel_arrows', label: 'Стрелки (740×645)', available: 3, photo: 'assets/objects/panel_arrows.png',
        sheetName: 'Сменная панель Стрелки (740×645)' },
      { id: 'panel_ms_fire', label: 'Логотип с огнём (740×645)', available: 3, photo: 'assets/objects/panel_ms_fire.png',
        sheetName: 'Сменная панель Логотип с огнём (740×645)' },
      { id: 'panel_ms_fire_h', label: 'Логотип с текстом (740×645)', available: 3, photo: 'assets/objects/panel_ms_fire_h.png',
        sheetName: 'Сменная панель Логотип с текстом (740×645)' },
      { id: 'panel_entrance', label: 'ВХОД (740×645)', available: 3, photo: 'assets/objects/panel_entrance.png',
        sheetName: 'Сменная панель ВХОД (740×645)' },
      { id: 'panel_exit', label: 'ВЫХОД (740×645)', available: 3, photo: 'assets/objects/panel_exit.png',
        sheetName: 'Сменная панель ВЫХОД (740×645)' },
      { id: 'panel_first_aid', label: 'Аптечка (740×645)', available: 3, photo: 'assets/objects/panel_first_aid.png',
        sheetName: 'Сменная панель Аптечка (740×645)' },
      { id: 'panel_wc', label: 'Туалет (740×645)', available: 3, photo: 'assets/objects/panel_wc.png',
        sheetName: 'Сменная панель Туалет (740×645)' },
      { id: 'panel_registration', label: 'РЕГИСТРАЦИЯ (740×645)', available: 3, photo: 'assets/objects/panel_registration.png',
        sheetName: 'Сменная панель РЕГИСТРАЦИЯ (740×645)' },
      { id: 'panel_parking', label: 'Парковка (740×645)', available: 3, photo: 'assets/objects/panel_parking.png',
        sheetName: 'Сменная панель Парковка (740×645)' }
    ]
  },

  {
    id: 'winds',
    name: 'Флаги виндеры',
    group: 'Флаги',
    variants: [
      { id: 'obj_23a', label: 'Красные', available: 40, photo: 'assets/objects/obj_23a.png',
        sheetName: 'Флаги виндеры' },
      { id: 'obj_23b', label: 'Белые', available: 40, photo: 'assets/objects/obj_23b.png',
        sheetName: 'Флаги виндеры' }
    ]
  },
  {
    id: 'flags_mast',
    name: 'Флаги мачты уличные',
    group: 'Флаги',
    variants: [
      { id: 'obj_28a', label: 'Красные', available: 20, photo: 'assets/objects/obj_28a.png',
        sheetName: 'Флаги мачты уличные' },
      { id: 'obj_28b', label: 'Белые', available: 20, photo: 'assets/objects/obj_28b.png',
        sheetName: 'Флаги мачты уличные' }
    ]
  },

  {
    id: 'fence_covers',
    name: 'Чехлы на фанбарьеры',
    group: 'Фанбарьеры',
    variants: [
      { id: 'obj_24a', label: 'Красные', available: 40, photo: 'assets/objects/obj_24a.png',
        sheetName: 'Чехлы на фанбарьеры' },
      { id: 'obj_24b', label: 'Белые', available: 40, photo: 'assets/objects/obj_24b.png',
        sheetName: 'Чехлы на фанбарьеры' }
    ]
  },

  {
    id: 'bean_bag',
    name: 'Кресло-мешок',
    group: 'Мебель',
    variants: [
      { id: 'obj_29', label: 'Стандарт', available: 20, photo: 'assets/objects/obj_29.png',
        sheetName: 'Кресло-мешок' }
    ]
  }
];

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

function findVariant(variantId) {
  for (const obj of CATALOG_DATA) {
    const v = obj.variants.find(x => x.id === variantId);
    if (v) return { obj, variant: v };
  }
  return null;
}

/*
  Всё содержимое мастерской в одном месте.
  Новый проект = новый объект в WORKSHOP.projects (поля описаны ниже).
  Новый рендер = файлы assets/renders/<id>-1600.webp и <id>-720.webp + объект в WORKSHOP.renders.
*/
window.WORKSHOP = {
  links: {
    channel:  { label: 'Telegram-канал', handle: '@aurums2347', url: 'https://t.me/aurums2347', icon: 'telegram', note: 'Новые работы и новости' },
    personal: { label: 'Написать мне',   handle: '@aurum2347',  url: 'https://t.me/aurum2347',  icon: 'telegram', note: 'Личные сообщения в Telegram' },
    github:   { label: 'GitHub',         handle: 'Aurum2347',   url: 'https://github.com/Aurum2347', icon: 'github', note: 'Исходники проектов' },
    youtube:  { label: 'YouTube',        handle: '@aurumm2347', url: 'https://www.youtube.com/@aurumm2347', icon: 'youtube', note: 'Видео' },
    tiktok:   { label: 'TikTok',         handle: '@aurum2347',  url: 'https://www.tiktok.com/@aurum2347', icon: 'tiktok', note: 'Короткие видео' }
  },

  // Типы проектов в каталоге (порядок = порядок фильтров).
  kinds: {
    app:        { many: 'Приложения',   one: 'Приложение' },
    game:       { many: 'Игры',         one: 'Игра' },
    tool:       { many: 'Инструменты',  one: 'Инструмент' },
    minecraft:  { many: 'Minecraft',    one: 'Minecraft' },
    experiment: { many: 'Эксперименты', one: 'Эксперимент' }
  },

  /*
    id       — латиница, уникальный
    title    — название
    kind     — ключ из kinds
    summary  — одно-два предложения: что это
    meta     — короткая строка справа в каталоге (платформа, статус)
    tags     — необязательно: доп. слова для поиска (не показываются)
    url      — куда ведёт карточка (сайт проекта или репозиторий)
    repo     — репозиторий (если отличается от url)
    featured — если задано, проект показывается крупно в «Избранном»:
               { order, lead, facts:[], visual, accent, cta, image }
  */
  projects: [
    {
      id: 'playly', title: 'Playly', kind: 'app',
      summary: 'Музыкальный плеер для своей локальной музыки. Без рекламы, без аккаунта и без интернета для прослушивания.',
      meta: 'Windows · Linux · Android',
      url: 'playly/', repo: 'https://github.com/Aurum2347/Playly',
      featured: {
        order: 1, visual: 'playly', accent: '#e9e9e9',
        lead: 'Мой музыкальный плеер для локальных файлов. Интерфейс, который приятно открывать каждый день.',
        facts: ['Релиз 2.1', 'Плейлисты и тексты песен', 'Эквалайзер на 15 полос', 'Мини-плеер', '44 языка интерфейса'],
        cta: 'Сайт Playly'
      }
    },
    {
      id: 'minimate', title: 'Minimate', kind: 'minecraft',
      summary: 'Галерея моих Minecraft-рендеров из Mine-imator: поиск, сортировка, случайная работа, RU и EN.',
      meta: '44 работы',
      url: 'https://aurum2347.github.io/Minimate/', repo: 'https://github.com/Aurum2347/Minimate',
      featured: {
        order: 2, visual: 'minimate', accent: '#d8b46a',
        lead: 'В Minecraft можно сделать больше, чем кажется. Здесь собраны мои эксперименты со светом, композицией и атмосферой.',
        facts: ['Mine-imator', '44 рендера', 'С 2024 года'],
        cta: 'Открыть Minimate',
        // Лента на витрине: assets/minimate/<id>.webp (высота 320)
        strip: [
          { id: 'dark-meeting', title: 'Мрачная встреча', date: '2026-10-21' },
          { id: 'sugar-rush', title: 'Сахарный приход', date: '2026-10-10' },
          { id: 'golden-field-friends', title: 'Друзья на закате', date: '2026-09-30' },
          { id: 'frog-adventure', title: 'Жабье приключение', date: '2026-09-30' },
          { id: 'kotyara-youtube-banner', title: 'Котяра на складе', date: '2025-12-06' },
          { id: 'oneshot-niko-render', title: 'OneShot', date: '2025-10-12' }
        ]
      }
    },
    {
      id: 'square', title: 'Square', kind: 'game',
      summary: '25 уровней, боссы и маленький квадрат, которому нужно выжить. Запускается в браузере.',
      meta: 'Браузер',
      url: 'https://aurum2347.github.io/square/', repo: 'https://github.com/Aurum2347/square',
      featured: {
        order: 3, visual: 'square', accent: '#ffce44',
        lead: 'Маленький квадрат против всего экрана. Короткие уровни, боссы и много ярких опасностей.',
        facts: ['25 уровней', 'Боссы', 'Играть в браузере'],
        cta: 'Играть'
      }
    },
    {
      id: 'memora', title: 'Memora', kind: 'app',
      summary: 'Заметки в формате ленты небольших постов: теги, поиск, календарь и граф связей. Хранит всё в обычных .md файлах.',
      meta: 'Windows · 1.0.0',
      url: 'https://github.com/Aurum2347/Memora',
      featured: {
        order: 4, visual: 'memora', accent: '#d4d4d4',
        lead: 'Простое место для идей. Заметки как короткие посты, а не как бесконечные документы.',
        facts: ['Теги и поиск', 'Календарь', 'Граф связей', 'Markdown-файлы'],
        cta: 'На GitHub'
      }
    },
    {
      id: 'theoretical', title: 'Теоретический Minecraft', kind: 'game',
      summary: 'Мастерская по мотивам Minecraft: раскладываешь блоки и собираешь рецепты на верстаке. Работает офлайн.',
      meta: 'В процессе',
      url: 'https://aurum2347.github.io/Theoretical-thoughts/', repo: 'https://github.com/Aurum2347/Theoretical-thoughts'
    },
    {
      id: 'localchat', title: 'LocalChat', kind: 'app',
      summary: 'Чат для локальной сети без интернета: общий и личные чаты, передача файлов до 500 МБ.',
      meta: 'Python · v0.1',
      url: 'https://github.com/Aurum2347/LocalChat'
    },
    {
      id: 'justconvert', title: 'JustConvert', kind: 'tool', tags: 'конвертер видео mp3 звук',
      summary: 'Быстро достать аудио из видео: MP4 в MP3, WAV, OGG или WEBM прямо в браузере. Просто перетащи файл.',
      meta: 'Браузер',
      url: 'https://aurum2347.github.io/JustConvert/', repo: 'https://github.com/Aurum2347/JustConvert'
    },
    {
      id: 'gif2png', title: 'gif2png', kind: 'tool', tags: 'конвертер кадры анимация',
      summary: 'Раскладывает GIF на отдельные PNG-кадры и отдаёт их одним ZIP-архивом.',
      meta: 'Браузер',
      url: 'https://aurum2347.github.io/gif2png/', repo: 'https://github.com/Aurum2347/gif2png'
    },
    {
      id: 'm2p', title: 'm2p', kind: 'tool', tags: 'конвертер документ',
      summary: 'Редактор, который превращает Markdown в PDF.',
      meta: 'Браузер',
      url: 'https://aurum2347.github.io/m2p/', repo: 'https://github.com/Aurum2347/m2p'
    },
    {
      id: 'graphdb', title: 'GraphDB Viewer', kind: 'tool',
      summary: 'Открывает базу SQLite и показывает её как граф из узлов и связей.',
      meta: 'Браузер',
      url: 'https://aurum2347.github.io/GraphDB-browser/', repo: 'https://github.com/Aurum2347/GraphDB-browser'
    },
    {
      id: 'xp-things', title: 'XP Things', kind: 'tool',
      summary: 'Оборачивает картинку в окно в стиле Windows XP и сохраняет прозрачный PNG. Удобно для футажей.',
      meta: 'Браузер',
      url: 'https://aurum2347.github.io/xp-things/', repo: 'https://github.com/Aurum2347/xp-things'
    },
    {
      id: 'stock', title: 'The Stock', kind: 'tool',
      summary: 'Моя энциклопедия полезных инструментов и сервисов. Синхронизируется с GitBook.',
      meta: 'Сайт',
      url: 'https://aurum2347.github.io/stock/', repo: 'https://github.com/Aurum2347/stock'
    },
    {
      id: 'block-render', title: 'Minecraft Block Render', kind: 'minecraft',
      summary: 'Рисует блок Minecraft в изометрии, как в инвентаре, с отдельной текстурой для каждой грани.',
      meta: 'Браузер',
      url: 'https://aurum2347.github.io/Minecraft-Block-Render/', repo: 'https://github.com/Aurum2347/Minecraft-Block-Render'
    },
    {
      id: 'notlinux', title: 'NotLinuxTerminal', kind: 'experiment',
      summary: 'Ненастоящий Linux-терминал в браузере: больше сотни команд, игры и квесты.',
      meta: 'Браузер',
      url: 'https://aurum2347.github.io/NotLinuxTerminal/', repo: 'https://github.com/Aurum2347/NotLinuxTerminal'
    },
    {
      id: 'something', title: 'Что то?', kind: 'experiment',
      summary: 'Небольшой 3D-эксперимент без особого смысла. Зато любопытно.',
      meta: 'three.js',
      url: 'https://aurum2347.github.io/something/', repo: 'https://github.com/Aurum2347/something'
    },
    {
      id: 'aboutyou', title: 'About You', kind: 'experiment',
      summary: 'Цифровой отпечаток: показывает, что любой сайт может узнать о посетителе.',
      meta: 'Браузер',
      url: 'https://aurum2347.github.io/aboutyou/', repo: 'https://github.com/Aurum2347/aboutyou'
    },
    {
      id: 'coal', title: 'Coal', kind: 'experiment',
      summary: 'Сайт, на котором можно активировать уголь. Да, буквально.',
      meta: 'Шутка',
      url: 'https://aurum2347.github.io/coal/', repo: 'https://github.com/Aurum2347/coal'
    }
  ],

  // Избранные рендеры (все из Minimate). w/h — размер файла -1600.
  renders: [
    { id: 'campfire-cave-rest', title: 'Привал у костра', date: '2025-12-28', w: 1600, h: 900,
      alt: 'Персонаж в алмазном шлеме сидит у яркого костра в пещере, рядом фонарь и кирка.' },
    { id: 'pipng-intro-render', title: 'Золотой горизонт', date: '2026-10-23', w: 1600, h: 900,
      alt: 'Персонаж стоит в золотом поле на фоне яркого заката, раскинув руки навстречу свету.' },
    { id: 'night-city-swordsman', title: 'Ночной страж', date: '2026-10-17', w: 1600, h: 900,
      alt: 'Персонаж в кепке с мечом на ночной улице города, яркие фонари и светящиеся окна.' },
    { id: 'starfall', title: 'Звездопад', date: '2026-03-21', w: 1600, h: 900,
      alt: 'Одинокий персонаж сидит у костра и смотрит на падающие звёзды, рядом воткнут меч.' },
    { id: 'pipng-campfire', title: 'Ночной костёр с pipng', date: '2026-10-12', w: 1600, h: 666,
      alt: 'Персонаж отдыхает у костра в ночном лесу, над горизонтом фейерверки.' },
    { id: 'winter-snow-banner', title: 'Зимний стрит', date: '2026-10-14', w: 1600, h: 900,
      alt: 'Персонаж в чёрной толстовке со смартфоном на заснеженной новогодней улице.' },
    { id: 'through-patches-of-violet', title: 'Through patches of violet', date: '2025-10-12', w: 1600, h: 900,
      alt: 'Эндермен и персонаж-человек в зелёном коридоре у яркого портала, эффект глитча.' },
    { id: 'deep-night', title: 'Глубокая ночь', date: '2026-08-01', w: 1600, h: 900,
      alt: 'Стив с факелом на вершине скалы в глубокой пещере, над ним квадратная луна.' },
    { id: 'dock-rest', title: 'Отдых у причала', date: '2026-10-11', w: 1600, h: 900,
      alt: 'Персонаж с трезубцем лежит на деревянном причале в вечернем свете фонаря.' },
    { id: 'bread-evening', title: 'Хлебный вечер', date: '2026-08-08', w: 1600, h: 900,
      alt: 'Персонаж с головой-блоком земли в фуражке держит хлеб на фоне гор и луны.' },
    { id: 'warden-city-mael1a', title: 'Город Вардена', date: '2025-11-27', w: 1600, h: 900,
      alt: 'Персонаж с киркой на фоне древнего города, глитч и бирюзовая подсветка.' },
    { id: 'suncore-end-opening', title: 'Открытие Энда', date: '2025-01-25', w: 1600, h: 900,
      alt: 'Превью для проекта Suncore: персонажи парят у портала Края, объёмный текст «Открытие Энда».' }
  ]
};

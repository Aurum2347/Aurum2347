/* Переводы, язык интерфейса, форматирование дат */
'use strict';
window.MM = window.MM || {};
const translations = {
    ru: {
        // общие строки и главная страница
        filter_all: 'Все',
        filter_renders: 'Рендеры',
        filter_animations: 'Анимации',
        filter_available: 'Доступные',
        sort_label: 'Сортировка:',
        tech_type: 'Тип',
        tech_date: 'Дата создания',
        download_project: 'Скачать проект',
        too_big_tooltip: 'Исходники слишком много весят, чтобы выложить их здесь. Напиши мне в Telegram',
        disabled_tooltip: 'Скачивание исходников временно отключено. Скоро вернётся!',
        video_error: 'Не удалось воспроизвести видео',
        video_open: 'Открыть файл',
        mi_title: 'Скачать Mine-imator CB',
        mi_text: 'Не грузит сайт? Тогда можешь попробовать скачать с нашего личного архива, не бойся, тут вирусов нет.',
        mi_official: 'Официальный сайт',
        mi_archive: 'Личный архив',
        copy_image: 'Копировать картинку',
        footer_text: 'Все работы созданы в Mine-imator.',
        footer_home: 'Другие проекты автора',
        toast_loop_on: 'Повтор включён',
        toast_loop_off: 'Повтор выключен',
        toast_screenshot: 'Скриншот сохранён',
        type_render: 'Рендер',
        type_animation: 'Анимация',
        video: 'Видео',
        loading: 'Загрузка проектов...',
        version_title: 'Выберите версию',
        version_subtitle: 'Личный архив Mine-imator CB',
        version_name_110: 'Версия 1.1.0',
        version_name_100: 'Версия 1.0.0',
        version_latest: 'Последняя версия',
        version_stable: 'Стабильная версия',
        back: 'Назад',
        sound_on: 'Звук включён',
        sound_off: 'Звук выключен',
        page_title: 'Minimate',
        meta_description: 'Minecraft-рендеры Aurum2347, созданные в Mine-imator.',
        skip_to_gallery: 'К галерее',
        projects_title: 'Мои работы',
        search_placeholder: 'Поиск работ...',
        search_label: 'Поиск по названию и описанию',
        search_clear: 'Очистить поиск',
        sound: 'Звук',
        language: 'Язык',
        splash_more: 'Ещё фраза',
        hero_author: 'Minecraft-рендеры от Aurum2347, сделанные в Mine-imator',
        hero_scroll: 'К галерее',
        hero_random: 'Случайная работа',
        stat_works: 'работ',
        stat_frames: 'кадров',
        stat_years: 'годы',
        filters_label: 'Фильтры',
        years_label: 'Годы',
        sort_date_new: 'Сначала новые',
        sort_date_old: 'Сначала старые',
        sort_name_az: 'По названию (А–Я)',
        sort_name_za: 'По названию (Я–А)',
        results_all: 'Всего: {count}',
        results_count: 'Найдено: {count} из {total}',
        no_results: 'Ничего не нашлось',
        no_results_text: 'Попробуй другой запрос или сбрось фильтры',
        no_results_query: 'По запросу «{q}» ничего нет. Попробуй другое слово или сбрось фильтры',
        reset_filters: 'Сбросить фильтры',
        load_more: 'Показать ещё ({n})',
        empty_data_title: 'Пока нет работ',
        empty_data_text: 'Скоро здесь появятся новые рендеры',
        load_error_title: 'Не удалось загрузить работы',
        load_error_text: 'Проверь соединение и обнови страницу',
        retry: 'Повторить',
        no_preview: 'Нет превью',
        splashes: '"Отрендерено с любовью!","Ни один крипер не пострадал!","Кадр за кадром!","Теперь с тенями!","Свет на максимум!","Ключевые кадры!","Рендер ещё идёт...","Сохраняйся чаще!","Без шейдеров!","Пиксели ручной работы!","Свет, камера, Стив!","Блоки в 4K!","Без вирусов!","На 100% кубическое!","Кулер уже взлетел!","Почти без шума!","Сделано в Mine-imator!","Где мой таймлайн?","Ctrl+S спасает жизни!"',
        // просмотрщик, модалки, тосты
        close: 'Закрыть',
        prev_image: 'Предыдущий кадр',
        next_image: 'Следующий кадр',
        prev_work: 'Предыдущая работа',
        next_work: 'Следующая работа',
        work_pos: 'Работа {n} из {total}',
        image_pos: 'Кадр {n} из {total}',
        thumbs_label: 'Кадры работы',
        thumb_label: 'Кадр {n}',
        img_alt: '{name}, кадр {n}',
        img_loading: 'Загрузка кадра…',
        img_error: 'Не удалось загрузить кадр',
        zoom_in: 'Приблизить',
        zoom_out: 'Отдалить',
        zoom_reset: 'Сбросить масштаб',
        zoom_original: 'оригинал',
        fullscreen: 'Во весь экран',
        info_image: 'Этот кадр',
        info_work: 'О работе',
        info_resolution: 'Разрешение',
        info_filesize: 'Размер оригинала',
        info_format: 'Формат',
        info_unknown: 'нет данных',
        originals_total: 'Оригиналы: {n} {files}, {size}',
        originals_count: 'Оригиналы: {n} {files}',
        download_original: 'Скачать оригинал',
        copy_link: 'Ссылка на кадр',
        copy_link_title: 'Скопировать ссылку на эту работу и кадр',
        project_file: 'Файл проекта',
        dl_lost: 'Файл проекта утерян',
        dl_lost_text: 'Исходник не сохранился — осталась только картинка.',
        dl_too_big: 'Проект слишком большой',
        dl_disabled: 'Скачивание временно отключено',
        dl_unknown: 'Файл проекта недоступен',
        dl_ready: 'Исходник можно скачать и открыть в Mine-imator.',
        mi_get: 'Скачать Mine-imator',
        tg_write: 'Написать автору в Telegram',
        video_play: 'Смотреть видео',
        video_loop: 'Повтор',
        video_shot: 'Сохранить кадр',
        keys_hint: '← → кадры · Shift + ← → работы · 1–9 кадр · колесо или двойной клик — зум · Esc — закрыть',
        toast_title_success: 'Достижение получено!',
        toast_title_error: 'Что-то пошло не так',
        toast_title_info: 'Готово',
        toast_downloaded: 'Оригинал скачан',
        toast_download_error: 'Не удалось скачать файл',
        toast_copied: 'Картинка в буфере обмена',
        toast_copy_error: 'Не удалось скопировать картинку',
        toast_copy_unsupported: 'Этот браузер не умеет копировать картинки',
        toast_link_copied: 'Ссылка скопирована',
        toast_link_error: 'Не удалось скопировать ссылку',
        toast_screenshot_error: 'Не удалось сохранить кадр',
        toasts_label: 'Уведомления',
        meme_label: 'Секрет',
        meme_alt: 'Секретный мем',
        mi_gif_alt: 'Персонаж Mine-imator машет рукой',
        badge_new: 'НОВАЯ',
        badge_old: 'СТАРАЯ',
        // общие строки и главная страница
        info_frames: 'Кадров',
        plurals: {
            works: { one: 'работа', few: 'работы', many: 'работ', other: 'работы' },
            frames: { one: 'кадр', few: 'кадра', many: 'кадров', other: 'кадра' },
            files: { one: 'файл', few: 'файла', many: 'файлов', other: 'файла' }
        }
    },
    en: {
        // общие строки и главная страница
        filter_all: 'All',
        filter_renders: 'Renders',
        filter_animations: 'Animations',
        filter_available: 'Available',
        sort_label: 'Sort:',
        tech_type: 'Type',
        tech_date: 'Created',
        download_project: 'Download project',
        too_big_tooltip: 'Source files are too heavy to host here. Message me on Telegram',
        disabled_tooltip: 'Source downloads are temporarily disabled. Back soon!',
        video_error: 'Could not play this video',
        video_open: 'Open file',
        mi_title: 'Download Mine-imator CB',
        mi_text: "Site not loading? Try downloading from our personal archive, don't worry, no viruses here.",
        mi_official: 'Official site',
        mi_archive: 'Personal archive',
        copy_image: 'Copy image',
        footer_text: 'All works created in Mine-imator.',
        footer_home: "Author's other projects",
        toast_loop_on: 'Loop enabled',
        toast_loop_off: 'Loop disabled',
        toast_screenshot: 'Screenshot saved',
        type_render: 'Render',
        type_animation: 'Animation',
        video: 'Video',
        loading: 'Loading projects...',
        version_title: 'Select version',
        version_subtitle: 'Personal archive of Mine-imator CB',
        version_name_110: 'Version 1.1.0',
        version_name_100: 'Version 1.0.0',
        version_latest: 'Latest version',
        version_stable: 'Stable version',
        back: 'Back',
        sound_on: 'Sound enabled',
        sound_off: 'Sound disabled',
        page_title: 'Minimate',
        meta_description: 'Minecraft renders by Aurum2347, made in Mine-imator.',
        skip_to_gallery: 'Skip to gallery',
        projects_title: 'My works',
        search_placeholder: 'Search works...',
        search_label: 'Search by name and description',
        search_clear: 'Clear search',
        sound: 'Sound',
        language: 'Language',
        splash_more: 'Another splash',
        hero_author: 'Minecraft renders by Aurum2347, made in Mine-imator',
        hero_scroll: 'To the gallery',
        hero_random: 'Random work',
        stat_works: 'works',
        stat_frames: 'frames',
        stat_years: 'years',
        filters_label: 'Filters',
        years_label: 'Years',
        sort_date_new: 'Newest first',
        sort_date_old: 'Oldest first',
        sort_name_az: 'By name (A–Z)',
        sort_name_za: 'By name (Z–A)',
        results_all: 'Total: {count}',
        results_count: 'Found: {count} of {total}',
        no_results: 'Nothing found',
        no_results_text: 'Try another search or reset the filters',
        no_results_query: 'Nothing matches “{q}”. Try another word or reset the filters',
        reset_filters: 'Reset filters',
        load_more: 'Show more ({n})',
        empty_data_title: 'No works yet',
        empty_data_text: 'New renders will appear here soon',
        load_error_title: 'Could not load the works',
        load_error_text: 'Check your connection and reload the page',
        retry: 'Retry',
        no_preview: 'No preview',
        splashes: '"Rendered with love!","No creepers were harmed!","Frame by frame!","Now with shadows!","Lights maxed out!","Keyframes!","Still rendering...","Save often!","No shaders needed!","Hand-crafted pixels!","Lights, camera, Steve!","Blocks in 4K!","Virus-free!","100% cubic!","My fan just took off!","Almost noise-free!","Made in Mine-imator!","Where is my timeline?","Ctrl+S saves lives!"',
        // просмотрщик, модалки, тосты
        close: 'Close',
        prev_image: 'Previous image',
        next_image: 'Next image',
        prev_work: 'Previous work',
        next_work: 'Next work',
        work_pos: 'Work {n} of {total}',
        image_pos: 'Image {n} of {total}',
        thumbs_label: 'Images of this work',
        thumb_label: 'Image {n}',
        img_alt: '{name}, image {n}',
        img_loading: 'Loading image…',
        img_error: 'Could not load the image',
        zoom_in: 'Zoom in',
        zoom_out: 'Zoom out',
        zoom_reset: 'Reset zoom',
        zoom_original: 'original',
        fullscreen: 'Fullscreen',
        info_image: 'This image',
        info_work: 'About the work',
        info_resolution: 'Resolution',
        info_filesize: 'Original size',
        info_format: 'Format',
        info_unknown: 'unknown',
        originals_total: 'Originals: {n} {files}, {size}',
        originals_count: 'Originals: {n} {files}',
        download_original: 'Download original',
        copy_link: 'Link to image',
        copy_link_title: 'Copy a link to this work and image',
        project_file: 'Project file',
        dl_lost: 'Project file is lost',
        dl_lost_text: 'The source did not survive — only the image is left.',
        dl_too_big: 'Project is too large',
        dl_disabled: 'Downloads are temporarily off',
        dl_unknown: 'Project file unavailable',
        dl_ready: 'You can download the source and open it in Mine-imator.',
        mi_get: 'Get Mine-imator',
        tg_write: 'Message the author on Telegram',
        video_play: 'Play video',
        video_loop: 'Loop',
        video_shot: 'Save frame',
        keys_hint: '← → images · Shift + ← → works · 1–9 image · wheel or double-click to zoom · Esc to close',
        toast_title_success: 'Achievement get!',
        toast_title_error: 'Something went wrong',
        toast_title_info: 'Done',
        toast_downloaded: 'Original downloaded',
        toast_download_error: 'Download failed',
        toast_copied: 'Image copied to clipboard',
        toast_copy_error: 'Could not copy the image',
        toast_copy_unsupported: 'This browser cannot copy images',
        toast_link_copied: 'Link copied',
        toast_link_error: 'Could not copy the link',
        toast_screenshot_error: 'Could not save the frame',
        toasts_label: 'Notifications',
        meme_label: 'Secret',
        meme_alt: 'Secret meme',
        mi_gif_alt: 'Mine-imator character waving',
        badge_new: 'NEW',
        badge_old: 'OLD',
        // общие строки и главная страница
        info_frames: 'Images',
        plurals: {
            works: { one: 'work', other: 'works' },
            frames: { one: 'frame', other: 'frames' },
            files: { one: 'file', other: 'files' }
        }
    }
};

// ===== Язык: определение, сохранение, применение =====
const LANG_KEY = 'minimate-lang';
function detectLang() {
    try {
        const saved = localStorage.getItem(LANG_KEY);
        if (saved === 'ru' || saved === 'en') return saved;
    } catch (e) {}
    const list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'ru'];
    // русский по умолчанию: для ru/uk/be/kk и всех, у кого нет английского первым
    const first = String(list[0] || 'ru').toLowerCase();
    return first.startsWith('en') ? 'en' : (/^(ru|uk|be|kk)/.test(first) ? 'ru' : 'en');
}
let currentLang = detectLang();

function t(key, params = {}) {
    const dict = translations[currentLang] || translations.ru;
    let text = dict[key] !== undefined ? dict[key] : (translations.ru[key] !== undefined ? translations.ru[key] : key);
    if (typeof text !== 'string') return text;
    Object.keys(params).forEach(p => {
        text = text.replace(`{${p}}`, params[p]);
    });
    return text;
}
// Число со словом: 1 работа, 3 работы, 5 работ / 1 work, 5 works
function plural(n, key) {
    const forms = t('plurals')[key] || {};
    let cat = 'other';
    try { cat = new Intl.PluralRules(currentLang).select(n); } catch (e) {}
    return forms[cat] || forms.other || '';
}
// Локализованное поле проекта (строка или {ru, en})
function localized(value, fallback = '') {
    if (!value) return fallback;
    if (typeof value === 'string') return value;
    return value[currentLang] || value.ru || value.en || fallback;
}
function updateTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
    document.querySelectorAll('[data-i18n-alt]').forEach(el => { el.alt = t(el.dataset.i18nAlt); });
    document.documentElement.lang = currentLang;
    document.title = t('page_title');
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = t('meta_description');
    const langText = document.getElementById('langBtnText');
    if (langText) langText.textContent = currentLang.toUpperCase();
    document.querySelectorAll('.lang-option').forEach(opt => {
        const on = opt.dataset.lang === currentLang;
        opt.classList.toggle('active', on);
        opt.setAttribute('aria-checked', on ? 'true' : 'false');
    });
}
function setLang(lang) {
    if (lang !== 'ru' && lang !== 'en') return;
    if (lang === currentLang) return;
    currentLang = lang;
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    updateTranslations();
    MM.emit('lang', lang);
}

// ===== Даты =====
const MONTHS = {
    ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
};
function parseDate(str) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(str || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(str);
}
// Абсолютная дата: «21 ноября 2026» / «November 21, 2026»
function formatDateAbs(str) {
    const d = parseDate(str);
    if (isNaN(d)) return '';
    const m = MONTHS[currentLang][d.getMonth()];
    return currentLang === 'ru' ? `${d.getDate()} ${m} ${d.getFullYear()}` : `${m} ${d.getDate()}, ${d.getFullYear()}`;
}

// ===== Простая шина событий =====
const listeners = {};
MM.on = (name, fn) => { (listeners[name] = listeners[name] || []).push(fn); };
MM.emit = (name, ...args) => { (listeners[name] || []).forEach(fn => fn(...args)); };
Object.assign(MM, { t, plural, localized, setLang, updateTranslations, formatDateAbs, parseDate });
Object.defineProperty(MM, 'lang', { get: () => currentLang });

// Размер файла: 4.5 MB (как в старом поле weight: двоичные мегабайты)
function formatBytes(n) {
    if (!(n >= 0)) return '';
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(n < 10240 ? 1 : 0) + ' KB';
    if (n < 1073741824) return (n / 1048576).toFixed(1) + ' MB';
    return (n / 1073741824).toFixed(2) + ' GB';
}
MM.formatBytes = formatBytes;

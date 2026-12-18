DESIGN_SYSTEM.md — Dynalasers.ru
Версия: 1.0
Область: многостраничный B2B-сайт продажи и внедрения аппаратов ручной лазерной сварки.
Стек: HTML5, Tailwind CSS (CDN), Alpine.js, FontAwesome.
Тема: единственная, тёмная. Светлая тема не поддерживается; допускается одна светлая секция-вставка (см. 2.4).
---
1. Принципы
Один герой-объект на экран (аппарат), тёмная студийная подача.
Цифры и характеристики приоритетнее декора.
Распределение цвета: 85% тёмные нейтральные, 10% синий, 5% оранжевый.
Один оранжевый CTA на экран.
Интерактивные элементы подсвечиваются свечением (glow), статичные остаются плоскими.
---
2. Цвет
2.1 CSS-переменные
```css
:root {
  /* Фон */
  --bg-primary:        #0B1120;  /* фон страницы, hero */
  --bg-secondary:      #0F172A;  /* чередующиеся секции */
  --bg-surface:        #131C31;  /* карточки, панели */
  --bg-surface-raised: #1E293B;  /* шапка таблиц, hover, поля форм */

  /* Границы */
  --border-subtle:     #243247;  /* рамки карточек, разделители */
  --border-strong:     #334155;  /* hover, поля, secondary-кнопки */

  /* Текст */
  --text-primary:      #F1F5F9;  /* заголовки, ключевые значения */
  --text-secondary:    #94A3B8;  /* описания, подписи */
  --text-muted:        #64748B;  /* единицы измерения, мета */
  --text-on-accent:    #FFFFFF;  /* текст на --accent-primary */
  --text-on-secondary: #0B1120;  /* текст на --accent-secondary */

  /* Акценты */
  --accent-primary:        #0369A1;  /* основные кнопки (контраст с белым ≈ 5.9:1) */
  --accent-primary-hover:  #0284C7;  /* hover кнопок, линии, иконки, маркеры */
  --accent-glow:           #38BDF8;  /* hotspots, focus-ring, свечение, ссылки */
  --accent-secondary:      #F97316;  /* hot CTA, «В наличии», акции */
  --accent-secondary-hover:#EA580C;

  /* Статусы */
  --status-success:    #22C55E;

  /* Светлая вставка (опционально, макс. 1 секция на страницу) */
  --bg-light:          #F8FAFC;
  --text-on-light:     #0F172A;
  --border-on-light:   #E2E8F0;

  /* Эффекты */
  --glow-accent:       0 0 24px rgba(56, 189, 248, 0.25);
  --hero-radial:       radial-gradient(60% 50% at 50% 40%, rgba(2, 132, 199, 0.16) 0%, rgba(11, 17, 32, 0) 70%);
  --overlay-zebra:     rgba(255, 255, 255, 0.02);
}
```
2.2 Пары текст/фон (контраст)
Текст	Фон	Назначение
`--text-primary`	`--bg-primary` / `--bg-surface`	Основной текст
`--text-secondary`	`--bg-primary` / `--bg-surface`	Описания
`--text-on-accent`	`--accent-primary`	Primary-кнопка
`--text-on-secondary`	`--accent-secondary`	Hot CTA
`--text-on-light`	`--bg-light`	Светлая вставка
2.3 Ограничения
`--accent-primary-hover` (`#0284C7`) с белым текстом даёт около 4.1:1. Не использовать для мелкого текста; только для линий, иконок, hover крупных элементов.
`--accent-glow` не использовать как фон кнопок и плашек, только как свечение, focus-ring, тонкие линии, ссылки на тёмном.
`--text-muted` допустим только для единиц измерения и мета-информации размером не менее 13 px.
Зелёный `--status-success` не использовать для подсветки «лучшего» значения в сравнении с TIG/MIG; для этого использовать `--accent-glow`.
2.4 Светлая секция-вставка
Допустима одна на страницу (например, сравнительная таблица). Фон `--bg-light`, текст `--text-on-light`, границы `--border-on-light`, акценты без изменений.
---
3. Типографика
3.1 Семейства
Роль	Шрифт	Веса	Fallback
Заголовки (`--font-display`)	Unbounded	500, 600	`Inter, sans-serif`
Текст и интерфейс (`--font-sans`)	Inter	400, 500, 600	`system-ui, sans-serif`
Моно (`--font-mono`)	JetBrains Mono	400, 500	`ui-monospace, monospace`
Все три семейства поддерживают кириллицу. Подключение:
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@500;600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap&subset=cyrillic" rel="stylesheet">
```
Загружаются только перечисленные веса. `display=swap` обязателен.
3.2 Размеры
Токен	Mobile (<768)	Desktop (≥1024)	Fluid (`clamp`)	line-height	letter-spacing	Шрифт / вес
`h1`	32 px	64 px	`clamp(2rem, 1.2rem + 3.2vw, 4rem)`	1.1	-0.01em	Unbounded 600
`h2`	26 px	40 px	`clamp(1.625rem, 1.1rem + 1.8vw, 2.5rem)`	1.15	-0.01em	Unbounded 600
`h3`	18 px	22 px	`clamp(1.125rem, 1rem + 0.5vw, 1.375rem)`	1.25	0	Inter 600
`body`	16 px	18 px	`clamp(1rem, 0.95rem + 0.2vw, 1.125rem)`	1.6	0	Inter 400
`body-sm`	14 px	14 px	0.875rem	1.5	0	Inter 400
`table`	13 px	14 px	`clamp(0.8125rem, 0.78rem + 0.1vw, 0.875rem)`	1.4	0	JetBrains Mono 400 (значения) / Inter 500 (названия параметров)
`table-head`	12 px	12 px	0.75rem	1.3	0.08em, uppercase	Inter 600
`index`	12 px	14 px	0.75rem → 0.875rem	1	0.08em, uppercase	JetBrains Mono 500
`button`	15 px	16 px	0.9375rem → 1rem	1	0	Inter 600
```css
:root {
  --font-display: 'Unbounded', 'Inter', sans-serif;
  --font-sans:    'Inter', system-ui, sans-serif;
  --font-mono:    'JetBrains Mono', ui-monospace, monospace;

  --fs-h1:   clamp(2rem, 1.2rem + 3.2vw, 4rem);
  --fs-h2:   clamp(1.625rem, 1.1rem + 1.8vw, 2.5rem);
  --fs-h3:   clamp(1.125rem, 1rem + 0.5vw, 1.375rem);
  --fs-body: clamp(1rem, 0.95rem + 0.2vw, 1.125rem);
  --fs-body-sm: 0.875rem;
  --fs-table:   clamp(0.8125rem, 0.78rem + 0.1vw, 0.875rem);
  --fs-table-head: 0.75rem;
  --fs-index:   clamp(0.75rem, 0.72rem + 0.1vw, 0.875rem);
}
```
3.3 Правила
Unbounded только для `h1`, `h2` и крупных цифр. Максимум 2 строки на заголовок.
Unbounded не использовать для абзацев, кнопок, меню, таблиц.
Все числовые значения (мощность, размеры, вес, артикулы, индексы) набираются `--font-mono` с `font-variant-numeric: tabular-nums`.
Единицы измерения выводятся отдельным `span` цвета `--text-muted`.
Минимальный размер любого текста: 12 px (только `table-head`, `index`), для остального 13 px.
Для длинных русских слов в `h1`/`h2` задавать `overflow-wrap: break-word; hyphens: auto` и `lang="ru"`.
---
4. Сетка и отступы
4.1 Контейнер и колонки
Параметр	Mobile (<768)	Tablet (768–1023)	Desktop (≥1024)
Max-width контейнера	100%	100%	1280 px
Боковые поля	16 px	24 px	24 px
Колонок	4	8	12
Gutter	16 px	24 px	24 px
4.2 Шкала отступов (шаг 8 px)
```css
:root {
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;
  --space-7: 40px;
  --space-8: 56px;
  --space-9: 64px;
  --space-10: 96px;
}
```
Контекст	Mobile	Desktop
Вертикальный отступ секции	`--space-8` – `--space-9` (56–64)	`--space-10` (96)
Заголовок секции → контент	`--space-6` (32)	`--space-7` (40)
Padding карточки	`--space-4` – `--space-5` (16–24)	`--space-5` (24)
Gap между карточками	`--space-4` (16)	`--space-5` (24)
Gap внутри группы элементов	`--space-2` – `--space-4`	`--space-2` – `--space-4`
---
5. Скругления, границы, эффекты
```css
:root {
  --radius-card: 12px;  /* карточки, изображения, панели, внешний контур таблиц */
  --radius-btn:  8px;   /* кнопки, поля форм */
  --radius-tag:  6px;   /* бейджи, теги, плашки статусов */
  --radius-none: 0;     /* corner brackets, внутренние ячейки таблиц */

  --border-width: 1px;
  --bracket-width: 1.5px;
  --bracket-size: 24px;  /* длина плеча corner-bracket (мобильный: 20px) */
}
```
Круглые «таблетки» (`border-radius: 9999px`) не использовать, кроме точек пагинации и hotspots.
Тени: крупные drop-shadow не использовать. Глубина создаётся границей `1px solid var(--border-subtle)` и фоном `--bg-surface`.
Свечение `--glow-accent` допустимо только для hover, focus и активных hotspots.
Hero-подсветка: `background-image: var(--hero-radial)` позади аппарата.
---
6. Компоненты
6.1 Кнопки
Общие параметры: высота 48 px (mobile и desktop), padding `0 24px`, `border-radius: var(--radius-btn)`, `font: 600 var(--fs-button) var(--font-sans)`, зона нажатия не менее 44×44 px, `transition: 150ms ease`.
Вариант	Фон	Текст	Граница	Hover	Назначение
`btn-primary`	`--accent-primary`	`--text-on-accent`	нет	фон `--accent-primary-hover`	Запросить КП, консультация
`btn-hot`	`--accent-secondary`	`--text-on-secondary`	нет	фон `--accent-secondary-hover`	Записаться на демо, получить КП (1 на экран)
`btn-secondary`	transparent	`--text-primary`	`1px solid var(--border-strong)`	граница `--accent-glow`	Вторичное действие
`btn-link`	transparent	`--accent-glow`	нет	подчёркивание, стрелка → смещается на 4 px	Навигационные ссылки
Состояния:
`:focus-visible`: `outline: 2px solid var(--accent-glow); outline-offset: 2px`.
`:disabled`: `opacity: .5; cursor: not-allowed`.
Тексты кнопок: глагол + объект («Запросить КП», «Записаться на демо», «Скачать паспорт PDF»). Запрещены «Подробнее», «Отправить», «Нажмите здесь».
Максимум одна главная кнопка на экран; допустима пара «главная + `btn-secondary`».
6.2 Карточки
Общие параметры: `background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: var(--radius-card); padding: var(--space-5)`.
Hover: `border-color: var(--accent-primary-hover); transform: translateY(-2px)`.
Карточка модели (каталог), порядок блоков:
Фото аппарата на градиенте `--bg-secondary` → `--bg-surface`, corner brackets при hover.
Бейдж мощности (`--font-mono`, рамка `--accent-primary-hover`), пример: `1800 Вт`.
Название (`h3`) и одна строка назначения.
Три ключевых параметра в формате «параметр — значение».
Плашка «В наличии» (`--accent-secondary`, текст `--text-on-secondary`, `--radius-tag`), если модель на складе.
Нижняя панель: `btn-primary` «Запросить КП» и `btn-link` «Характеристики».
Карточка отрасли (bento): фото процесса, индекс `01`, название отрасли, цифра эффекта, стрелка. Размеры плиток в сетке: 1 крупная (span 2×2) + малые (span 1×1).
Карточка преимущества: индекс (`index`), заголовок `h3`, 1–2 строки текста, цифра-доказательство в `--font-mono`.
Кейс: три колонки «Задача → Решение → Результат»; результат в цифрах `--font-mono`.
Hotspot-карточка (glass, не более 2 блоков на страницу): `background: rgba(19, 28, 49, 0.6); backdrop-filter: blur(12px); border: 1px solid var(--border-subtle)`.
6.3 Таблица характеристик
```css
.spec-table { width: 100%; border-collapse: separate; border-spacing: 0;
  border: 1px solid var(--border-subtle); border-radius: var(--radius-card); overflow: hidden;
  font-size: var(--fs-table); }
.spec-table thead th { background: var(--bg-surface-raised); color: var(--text-secondary);
  font: 600 var(--fs-table-head) var(--font-sans); text-transform: uppercase; letter-spacing: .08em;
  text-align: left; padding: 14px 16px; }
.spec-table td { padding: 14px 16px; border-top: 1px solid var(--border-subtle);
  font-family: var(--font-mono); font-variant-numeric: tabular-nums; color: var(--text-primary); }
.spec-table td:first-child { font-family: var(--font-sans); font-weight: 500; color: var(--text-secondary); }
.spec-table tbody tr:nth-child(even) { background: var(--overlay-zebra); }
.spec-table .group-row td { background: var(--bg-surface); font: 600 .75rem var(--font-sans);
  text-transform: uppercase; letter-spacing: .08em; color: var(--accent-glow); }
.spec-table .unit { color: var(--text-muted); margin-left: 4px; }
.spec-table .is-recommended { box-shadow: inset 0 0 0 1px var(--accent-primary-hover); }
```
Правила:
Высота строки 48–56 px.
Группировка параметров строками-заголовками: «Мощность и режимы», «Охлаждение», «Габариты и вес», «Комплектация».
Сравнение моделей (М30 / М50 / М70 / D70): рекомендуемая колонка выделяется `.is-recommended` и меткой «Хит»; турбо-режим D70 отмечается маркером.
Первая колонка закреплена: `position: sticky; left: 0; background: var(--bg-surface)`.
Таблица «Сравнение с TIG/MIG»: строки — скорость, расход газа, деформация, срок обучения оператора; лучшее значение окрашивается `--accent-glow`.
Под таблицей: `btn-secondary` «Скачать ТХ в PDF» и `btn-primary` «Запросить КП на эту модель».
6.4 Формы
Поля: высота 48 px, `background: var(--bg-surface-raised)`, `border: 1px solid var(--border-strong)`, `border-radius: var(--radius-btn)`, focus: граница `--accent-glow`.
Форма лида (первый шаг): не более 3 полей (имя, телефон, модель или отрасль).
Сообщения об ошибках: текст `#F87171`, иконка слева, под полем.
6.5 Прочие элементы
Индексы секций: формат `01 / 06`, `index`, цвет `--text-secondary`, линия-разделитель 1 px `--border-subtle`.
Маркер H2: квадрат 8×8 px `--accent-primary-hover` перед заголовком; фон под буквами не использовать.
Corner brackets: 4 уголка `--accent-primary-hover`, `--bracket-width`, `--bracket-size`, прямые углы.
Иконки: линейные, 1.5 px, цвет `--accent-glow`, размер 20 / 24 px.
Ghost-слово на фоне секции: не более одного короткого слова, `opacity: .04–.05`, только на десктопе.
---
7. Адаптив
7.1 Брейкпоинты
Токен	Ширина	Tailwind
`mobile`	0–639 px	по умолчанию
`sm`	≥640 px	`sm:`
`tablet`	≥768 px	`md:`
`desktop`	≥1024 px	`lg:`
`wide`	≥1280 px	`xl:`
Подход: mobile-first.
7.2 Правила по компонентам
Компонент	Mobile (<768)	Tablet (768–1023)	Desktop (≥1024)
Сетка	4 колонки, 1 колонка контента	8 колонок, 2 колонки карточек	12 колонок, 3–4 колонки карточек
Меню	Бургер (Alpine.js), полноэкранная панель	Бургер	Горизонтальное меню + utility-бар
Utility-бар	Скрыт, телефон и КП в бургере	Скрыт	Виден
Hero	Аппарат над заголовком, колонка; hotspots заменены списком характеристик	Колонка, hotspots 3 шт.	Две колонки, до 4 hotspots с линиями
Нижняя полоса фактов в hero	1 колонка (3 строки)	3 колонки	3 колонки
Bento-сетка отраслей	1 колонка, плитки одинакового размера	2 колонки	Сетка с крупной плиткой 2×2
Карточки моделей	1 колонка	2 колонки	3–4 колонки
Таблица ТХ	Горизонтальный скролл с закреплённой первой колонкой и градиентной тенью-подсказкой справа, либо аккордеон по группам	Горизонтальный скролл при переполнении	Полная ширина
Шаги «Как мы внедряем»	Вертикальный список с индексами	Горизонтальные 3 шага	Горизонтальные 5 шагов
Боковая пагинация секций	Скрыта	Скрыта	Видна
CTA-полоса	Колонка: текст + кнопка на всю ширину	В строку	В строку
Sticky CTA	Нижняя панель 56 px с `btn-hot` «Запросить КП»	Нет	Нет
Ghost-слова	Скрыты	Скрыты	Видны
Corner brackets	Длина плеча 20 px	24 px	24 px
7.3 Общие требования
Горизонтального скролла страницы нет ни на одной ширине от 320 px.
Минимальная поддерживаемая ширина: 320 px.
Кнопки в формах и CTA на mobile занимают 100% ширины контейнера.
Изображения: `max-width: 100%`, `height: auto`, `loading="lazy"` для всего ниже первого экрана, фиксированные `width`/`height` или `aspect-ratio` для исключения сдвига вёрстки.
Видео и WebGL: не автозапуск на mobile; обязателен постер; загрузка только после взаимодействия.
Hero не использует автопереключаемый слайдер.
---
8. Движение
Появление блоков: `opacity 0 → 1` и `translateY(16px) → 0`, длительность 300–400 мс, `ease-out`, один раз при входе во viewport.
Hover карточек и кнопок: 150–200 мс.
Hotspots: пульсация 2 с, `infinite`.
Обязательная поддержка:
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
```
---
9. Доступность
Контраст основного текста не менее 4.5:1, крупного (≥24 px) не менее 3:1.
`:focus-visible` определён для всех интерактивных элементов.
Таблицы размечаются `<table>`, `<thead>`, `<th scope="col|row">`; не использовать изображения таблиц.
Hotspots доступны с клавиатуры (`tabindex="0"`, `aria-describedby`).
Все изображения имеют `alt`; декоративные имеют `alt=""`.
Меню и модалки (Alpine.js) управляют `aria-expanded`, закрываются по `Esc`, возвращают фокус.
---
10. Конфигурация Tailwind
```js
tailwind.config = {
  theme: {
    extend: {
      colors: {
        bg:      { primary: '#0B1120', secondary: '#0F172A', surface: '#131C31', raised: '#1E293B', light: '#F8FAFC' },
        line:    { subtle: '#243247', strong: '#334155' },
        ink:     { primary: '#F1F5F9', secondary: '#94A3B8', muted: '#64748B' },
        accent:  { primary: '#0369A1', 'primary-hover': '#0284C7', glow: '#38BDF8',
                   secondary: '#F97316', 'secondary-hover': '#EA580C' },
        success: '#22C55E'
      },
      fontFamily: {
        display: ['Unbounded', 'Inter', 'sans-serif'],
        sans:    ['Inter', 'system-ui', 'sans-serif'],
        mono:    ['JetBrains Mono', 'ui-monospace', 'monospace']
      },
      borderRadius: { card: '12px', btn: '8px', tag: '6px' },
      maxWidth: { container: '1280px' },
      boxShadow: { glow: '0 0 24px rgba(56, 189, 248, 0.25)' }
    }
  }
}
```
---
11. Запреты
Визуал
Не воспроизводить тематику и элементы референсов (кристаллы, шлемы, ПК-корпуса, гейминговая эстетика).
Не использовать неоновые радужные градиенты; допустимые цвета ограничены разделом 2.
Не использовать синий, оранжевый и жёлтый как равноправные акценты.
Не использовать glassmorphism чаще чем в 2 блоках на страницу.
Не использовать AI-изображения с искажёнными швами, горелками, руками. В кадре только реальные фото аппаратов, швов, мастерских.
Не изображать лазерный шов с брызгами и дугой, характерными для MIG/TIG.
Не использовать гранжевые текстуры и спортивную агрессивную подачу.
Типографика и контент
Не использовать Unbounded для абзацев и мелкого текста.
Не использовать текст меньше 13 px (кроме `table-head` и `index`) и контраст ниже 4.5:1.
Не оставлять lorem ipsum и заглушки в релизе.
Не использовать общие формулировки без цифр («инновационные решения», «передовые технологии»).
UX и конверсия
Не размещать характеристики в изображениях.
Не использовать форму первого шага длиннее 3 полей.
Не размещать более одной оранжевой кнопки на экране.
Не использовать автопереключаемый слайдер в hero.
Не публиковать цены «от» без пояснения условий; использовать «КП за 1 рабочий день» или фактическую цену.
Не превышать 6–8 секций на главной; одна секция — одна задача.
Не уменьшать шрифт таблицы ниже 13 px ради вписывания на mobile.
Технические
Не подключать тяжёлые WebGL-сцены и видео без постера и lazy-load.
Не загружать лишние начертания шрифтов (допустимо 2–3 веса на семейство).
Не использовать `localStorage`/сторонние скрипты без необходимости для первого экрана.
---
12. Чек-лист приёмки
[ ] Все переменные из раздела 2 объявлены в `:root`.
[ ] `h1`, `h2`, `body`, `table` соответствуют разделу 3.2 на 320, 768, 1024, 1280 px.
[ ] На каждом экране не более одной `btn-hot`.
[ ] Белый текст на кнопках стоит только на `--accent-primary`.
[ ] Значения в таблицах набраны `--font-mono` с `tabular-nums`.
[ ] Таблица ТХ корректно скроллится на 320 px, первая колонка закреплена.
[ ] Нет горизонтального скролла страницы на 320 px.
[ ] Работает `prefers-reduced-motion`.
[ ] Focus-ring виден на всех интерактивных элементах.

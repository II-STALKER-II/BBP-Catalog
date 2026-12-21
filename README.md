# FINAL DAWN · DayZ

[Головна](https://ii-stalker-ii.github.io/FINALDAWN/) · [Правила](https://ii-stalker-ii.github.io/FINALDAWN/rules/) · [Моди](https://ii-stalker-ii.github.io/FINALDAWN/mods/) · [Каталог BBP](https://ii-stalker-ii.github.io/FINALDAWN/catalog/)

## Де вносити зміни

- `index.html` — головна сторінка. Стилі сторінок сайту зберігаються в `assets/css/`.
- `rules/index.html` та `mods/index.html` — правила й моди. Старі адреси з розширенням .html перенаправляють на ці сторінки.
- `catalog/index.html` — розмітка каталогу. Оформлення — `css/reactor.css`, поведінка — `js/catalog.js` у папці каталогу.
- `catalog/data/items.json` — 1 692 записи. Поля за порядком — classname, назва, шлях PAA, опис, категорія (0–3), ключ прев’ю.
- Папки `ceilings`, `flooring`, `murals`, `wallpaper` у `catalog/data/` відповідають стелям, підлозі, панно й шпалерам. Ключ прев’ю містить папку, номер JSON та індекс з нуля. Порожній ключ означає відсутність зображення. Не зсувайте індекси під час редагування.
- Зображення оформлення BBP — Jon Black.

Для локальної перевірки виконайте `python -m http.server 8000` у корені й відкрийте http://localhost:8000/catalog/.

[Історія змін](docs/changelog.md)

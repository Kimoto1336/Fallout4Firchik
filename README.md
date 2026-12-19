# Fallout4Firchik — Wasteland Database

Русскоязычный справочник по **Fallout 4** в стиле ретро-терминала Vault-Tec. Это статический сайт: для запуска не нужны сервер, Node.js, сборщик или сторонние JavaScript-библиотеки.

## Возможности

- Разделы: консольные команды, оружие, броня и экипировка, боеприпасы.
- Поиск по названию, Form ID и DLC; фильтры и сортировка.
- Карточки предметов с описанием, подтверждёнными характеристиками, Form ID и командой player.additem.
- Отметки квестовых наград и связки между предметами и боеприпасами.
- Изображения загружаются при просмотре из открытой Fallout Wiki через MediaWiki API; при недоступности изображения показывается заглушка.
- Сжатая база data/db.json.gz загружается браузером через встроенный DecompressionStream.

## Состав базы

159 записей оружия, 232 записи брони/экипировки, 36 записей боеприпасов и 23 консольные команды. В базе присутствуют шесть официальных DLC. Числовые характеристики отображаются только там, где они подтверждены источниками.

## Структура

- index.html — точка входа сайта.
- assets/css/style.css — оформление.
- assets/js/app.js — логика интерфейса.
- assets/favicon.svg — значок сайта.
- data/db.json.gz — сжатая база для браузера.
- data/db.json — исходная JSON-база для редактирования.
- build_data.py, patch_project.py — скрипты сборки и проверки базы.
- .github/workflows/deploy-pages.yml — автоматическая публикация на GitHub Pages.

## Локальный запуск

Из корня проекта:

```bash
python -m http.server 8000
```

Открой http://localhost:8000. Не открывай index.html через file://: браузер может блокировать загрузку базы. Нужен современный браузер с поддержкой DecompressionStream.

## GitHub Pages

Репозиторий: https://github.com/Kimoto1336/Fallout4Firchik

GitHub Actions проверяет JSON, сжатую базу и JavaScript, собирает из файлов сайта каталог публикации и отправляет его в GitHub Pages при каждом push в main. Архив ZIP не нужен для развертывания: сайт публикуется напрямую из index.html, assets и data/db.json.gz.

Ожидаемый адрес сайта: https://kimoto1336.github.io/Fallout4Firchik/

## DLC и Form ID

Для чистой установки без сторонних плагинов стандартные префиксы официальных дополнений:

| Дополнение | Префикс |
|---|---:|
| Automatron | 01 |
| Wasteland Workshop | 02 |
| Far Harbor | 03 |
| Contraptions Workshop | 04 |
| Vault-Tec Workshop | 05 |
| Nuka-World | 06 |

Creation Club и пользовательские моды могут менять фактические индексы. Для проверки ID в своей игре открой консоль и выполни, например:

```text
help "Handmade Rifle" 4
```

Используй полученный Form ID в player.additem. Если ID спорный или недостаточно подтверждён, команда не показывается автоматически.

## Пересборка базы

Исходные данные создаются командами:

```bash
python build_data.py
python patch_project.py
```

После изменения базы проверь файлы:

```bash
python -m json.tool data/db.json > /dev/null
node --check assets/js/app.js
python -m gzip -t data/db.json.gz
```

## Источники

Список ссылок также хранится в массиве sources файла data/db.json. Основные справочники:

- [Fallout Cheats — Weapons](https://falloutcheats.com/items/weapon)
- [Fallout Cheats — Armor](https://falloutcheats.com/items/armor)
- [Fallout Cheats — Ammunition](https://falloutcheats.com/items/ammunition)
- [Fallout Cheats — DLC lists](https://falloutcheats.com/items/nuka-world)
- [Gamer Guides — The Problem Solver](https://www.gamerguides.com/fallout-4/database/weapons/rifles/the-problem-solver)
- [Gamepur — Marine Armor set](https://www.gamepur.com/guides/how-to-get-the-marine-armor-set-in-fallout-4)
- [Prima Games — Fallout 4 guide](https://primagames.com/eguides/fallout-4-eguide)
- [Independent Fallout Wiki](https://fallout.wiki/wiki/Fallout_4)

Фанатский проект, не связанный с Bethesda Softworks. Названия, изображения и материалы Fallout принадлежат их правообладателям.

# Fallout4Firchik — Wasteland Database

Русскоязычный справочник Fallout 4 в стиле ретро-терминала Vault-Tec. Статический сайт без сервера и сторонних библиотек: консольные команды, оружие, броня и боеприпасы.

## Что входит

- 159 видов оружия, 232 предмета брони и экипировки, 36 записей боеприпасов, 23 консольные команды.
- Русские названия всех 427 записей. Английские оригиналы сохранены для поиска и сопоставления со справочниками и Form ID.
- Поиск по русскому и английскому названию, Form ID, категории и дополнению.
- Названия сверены с русскоязычными каталогами Fallout 4 и материалами по исправлению локализации. Исправлены в том числе названия типов оружия: «Боевой карабин», «Штурмовой карабин», «Плазменный карабин», «Институтский карабин», «Самодельный карабин».
- Изображение запрашивается по точной странице предмета в ESO-UI Fallout Wiki. Резервный поиск в Fallout Wiki принимает только совпадающие по значимым словам названия файлов и отсекает скриншоты, карты и кадры интерфейса.
- Если точного изображения нет или внешний источник недоступен, вместо пустого блока отображается встроенная SVG-иконка соответствующей категории.
- Изображения располагаются внутри отдельной области иллюстрации карточки; ошибка внешней картинки не скрывает резервную иконку.
- Увеличены размеры основного текста, описаний, характеристик и названий карточек для более удобного чтения.

## Запуск локально

Из корня репозитория:

```bash
python -m http.server 8000
```

Открой <http://localhost:8000>. Не запускай через `file://`: браузеру нужен HTTP для загрузки базы. Требуется современный браузер с поддержкой `DecompressionStream`.

## GitHub Pages

Репозиторий: <https://github.com/Kimoto1336/Fallout4Firchik>

GitHub Actions проверяет JSON, gzip и все файлы JavaScript, затем публикует `index.html`, `assets` и `data/db.json.gz` при каждом push в `main`.

Сайт: <https://kimoto1336.github.io/Fallout4Firchik/>

## Основные файлы

- `index.html` — страница и подключение стилей и скриптов.
- `assets/js/app.js` — базовая логика сайта.
- `assets/js/ru-names.js` — компактный словарь русских названий и DLC.
- `assets/js/translation-refinements.js` — уточнения терминологии по открытым русскоязычным источникам.
- `assets/js/quality-fixes.js` — поиск по двум языкам, точная привязка изображений и резервные SVG-иконки.
- `assets/js/card-image-fix.js` — размещение изображения в области иллюстрации карточки.
- `assets/css/readability.css` — увеличенные размеры текста.
- `data/db.json`, `data/db.json.gz` — исходная и сжатая база.
- `build_data.py`, `patch_project.py` — скрипты сборки базы.

## Пересборка базы

```bash
python build_data.py
python patch_project.py
python -m json.tool data/db.json > /dev/null
gzip -t data/db.json.gz
node --check assets/js/app.js
node --check assets/js/ru-names.js
node --check assets/js/translation-refinements.js
node --check assets/js/quality-fixes.js
node --check assets/js/card-image-fix.js
```

## Источники русской терминологии и изображений

Названия сверялись с русскоязычными справочниками, каталогами предметов и материалами по корректировке локализации. Для спорных вариантов предпочтено название, используемое в русскоязычных игровых справочниках; английский оригинал остаётся доступен через поиск.

- [GS11 — полный список оружия Fallout 4](https://gs11.ru/fallout-4/oruzhie/oruzhie-fallout-4)
- [GS11 — карабины Fallout 4](https://gs11.ru/fallout-4/oruzhie/oruzhie-fallout-4-karabiny)
- [GS11 — боеприпасы Fallout 4](https://gs11.ru/fallout-4/predmety/boepripasy-fallout-4)
- [GS11 — самодельный карабин](https://gs11.ru/fallout-4/oruzhie/samodelnyj-karabin)
- [GS11 — боевой карабин](https://gs11.ru/fallout-4/oruzhie/boevoj-karabin)
- [GS11 — броня морской пехоты](https://gs11.ru/fallout-4/bronja-i-odezhda/bronja-morskoj-pehoty)
- [GS11 — «Праведный властелин»](https://gs11.ru/fallout-4/oruzhie/pravednyj-vlastelin)
- [Nexus Mods — Russian Localization - Fixes](https://www.nexusmods.com/fallout4/mods/2989)
- [Nexus Mods — F4 Russian Localization Fixes](https://www.nexusmods.com/fallout4/mods/18430)
- [Nexus Mods — Correction of Russian localization](https://www.nexusmods.com/fallout4/mods/52566)
- [ESO-UI Fallout Wiki — список оружия с отдельными страницами предметов и изображениями](https://wiki.eso-ui.com/index.php/Category:Fallout_4_-_Weapons)

Это фанатский проект, не связанный с Bethesda Softworks. Названия и материалы Fallout принадлежат их правообладателям.

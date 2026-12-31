# Fallout4Firchik — Wasteland Database

Бесплатный неофициальный русскоязычный справочник Fallout 4 в стиле ретро-терминала Vault-Tec. Статический сайт без сервера и сторонних библиотек: консольные команды, оружие, броня, боеприпасы, коллекционные предметы и компаньоны. Проект не связан с Bethesda Softworks, ZeniMax Media или сайтами, указанными в списке источников.

## Актуальная сборка и обслуживание

- Главная страница использует автоматически рассчитанную сводку `data/site-meta.js`; основная база, справочники и изображения загружаются только для нужного раздела. В сборке реестр картинок разбивается на небольшие файлы оружия, брони и боеприпасов. Полный реестр источников загружается лишь при раскрытии футера.
- Русские названия находятся в обычном читаемом `assets/js/ru-names.js` без повреждённой gzip-строки. Поиск двуязычный, поддерживает е/ё, заранее индексирует записи. Карты и отдельные справочники подключают свои скрипты по запросу.
- Сборка использует только локальные изображения и сохраняет схематичные иллюстрации с маркировкой «СХЕМА». Внешние иллюстрации-аналоги доступны по ссылке с атрибуцией, а не подставляются вместо точной модели.
- CI проверяет данные, уникальность ID, переходы между предметами, все локальные иллюстрации, TXT-файлы и исполняемые сценарии загрузки. Проверки запускаются при push и Pull Request; публикация выполняется после успешной сборки основной ветки. После успешного импорта иллюстраций сайт пересобирается автоматически.
- Изображения из репозитория не перекрываются устаревшим общим кэшем Actions. Версия статики определяется хешем содержимого при каждой сборке.

Для локального просмотра опубликованной сборки:

```bash
python -m pip install Pillow
python scripts/verify-webp.py
python scripts/validate-console-batches.py
node scripts/validate-localization.cjs
node scripts/validate-performance.cjs
node scripts/test-runtime.cjs
python scripts/build-site.py
python -m http.server 8000 --directory dist
```

Для просмотра исходных файлов без сборки обнови сводку `python scripts/build-site.py --update-meta` и запусти обычный HTTP-сервер в корне. Новые данные в `dist` публикуются автоматически, номера версий в HTML редактировать не требуется.

## Что входит

- 159 видов оружия, 232 предмета брони и экипировки, 36 записей боеприпасов, 23 консольные команды.
- Отдельный каталог коллекции: 20 пупсов и 139 журналов, комиксов, книг и голозаписей с бонусами, местами нахождения, условиями доступа, схематичными картами районов и подтверждёнными командами выдачи.
- Отдельный справочник 17 компаньонов: места встречи, вербовка, предпочтения, действия для повышения близости, постоянные перки и личные/знакомящие задания. Псина, Ада и собранные автоматроны отмечены как персонажи без стандартной шкалы близости.
- Для предметов базовой игры показаны подтверждённые Form ID; DLC-коды с префиксом XX требуют подстановки индекса плагина из собственного порядка загрузки. Для записей без подтверждённого ID команда выдачи не выдумывается.
- Русские отображаемые названия для всех 427 записей: оружие, броня/экипировка и боеприпасы. Английские оригиналы сохранены для двуязычного поиска, Form ID и команд консоли.
- Поиск по русскому и английскому названию, Form ID, категории и дополнению.
- Названия сверены с русскоязычными каталогами Fallout 4 и материалами по исправлению локализации. Исправлены в том числе названия типов оружия: «Боевой карабин», «Штурмовой карабин», «Плазменный карабин», «Институтский карабин», «Самодельный карабин».
- Найденные изображения хранятся локально в `assets/images` в формате WebP. Реестр `data/image-sources.json` связывает записи каталога с локальным файлом, страницей источника и метаданными; импортёр проверяет ответ, декодирует изображение и конвертирует его в WebP.
- Покрытие после сборки: **427 из 427 записей** имеют локальную иллюстрацию: 363 проверенных WebP из источников (136/159 оружия, 205/232 брони и экипировки, 22/36 боеприпасов) и 64 оригинальные схематичные SVG-иллюстрации для записей без подтверждённого права на использование точного изображения. SVG созданы для этого проекта: это не игровые скриншоты, не извлечённые модели и не официальный арт Bethesda.
- В боковом меню размещено уведомление о бесплатном и неофициальном статусе проекта. Футер автоматически строит полный список справочных страниц и источников иллюстраций по `data/db.json` и `data/image-sources.json`, но загружает и строит его только при раскрытии раздела.
- Каталоги изначально показывают 24 карточки; кнопка «Показать всё» раскрывает весь текущий список с учётом поиска и фильтров одним нажатием. Поиск имеет короткую задержку-объединение ввода, чтобы не перерисовывать сетку на каждый символ.
- База предметов и манифест изображений загружаются один раз и используют общие Promise для приложения и футера. Изображения загружаются одним механизмом отложенной загрузки без двойного `loading=lazy`.
- Сайт показывает SVG-иконку категории до тех пор, пока локальная иллюстрация не пройдёт декодирование и проверку размеров. Если локальный файл не читается, остаётся fallback, а карточка не становится пустой.
- Изображения располагаются внутри отдельной области иллюстрации карточки; при недоступности локального файла остаётся резервная иконка.
- Увеличены размеры основного текста, описаний, характеристик и названий карточек для более удобного чтения.

## Запуск локально

Сначала создай схематичные SVG для записей без повторно используемых игровых изображений, затем запусти сервер:

```bash
python scripts/generate-schematic-images.py
python -m http.server 8000
```

Открой <http://localhost:8000>. Не запускай через `file://`: браузеру нужен HTTP для загрузки базы. База загружается как обычный JSON и не требует браузерного API распаковки gzip.

## GitHub Pages

Репозиторий: <https://github.com/Kimoto1336/Fallout4Firchik>

GitHub Actions проверяет существующие локальные изображения, данные и JavaScript, формирует компактную сборку в `dist` и публикует её. Отдельный workflow отвечает за импорт новых изображений; обычное обновление сайта не скачивает их заново.

Сайт: <https://kimoto1336.github.io/Fallout4Firchik/>

## Основные файлы

- `index.html` — страница и подключение стилей и скриптов.
- `assets/js/app.js` — базовая логика сайта.
- `assets/js/ru-names.js` — читаемый словарь русских названий, DLC и квестов.
- Уточнения терминологии включены в `assets/js/ru-names.js`.
- `assets/js/quality-fixes.js` — русские карточки, страницы предметов и SVG-иконки-заглушки.
- Размещение изображения и резервной иллюстрации реализовано в `assets/js/quality-fixes.js`.
- `assets/js/catalog-localization.js` — слой русских названий и загрузка манифеста локальных изображений.
- `data/image-sources.json` — источники, локальные WebP-пути и метаданные картинок.
- `scripts/discover-images.py` — поиск изображений в медиакатегориях Fallout Wiki и миниатюр на страницах предметов, включая боеприпасы. Источники Gamer Guides сохраняются как ссылки-атрибуции, но не загружаются в локальную библиотеку. Изображения GamersDecide исключены и не зеркалируются согласно условиям сайта.
- `scripts/download-images.py` — скачивание и конвертация изображений в WebP (640 px, качество 78).
- `scripts/verify-webp.py` — проверка локальных файлов WebP и структуры/безопасности оригинальных SVG.
- `scripts/validate-performance.cjs` — структурные smoke-проверки повторных запросов данных, отложенного футера и постраничной загрузки каталога.
- `assets/css/readability.css` — увеличенные размеры текста.
- `data/db.json` — база данных, которую сайт загружает напрямую.
- `build_data.py`, `patch_project.py` — скрипты сборки базы.

## Пересборка базы

```bash
python build_data.py
python patch_project.py
python -m json.tool data/db.json > /dev/null
python -m json.tool data/image-sources.json > /dev/null
python -m pip install Pillow requests
python scripts/download-images.py
python scripts/verify-webp.py
node --check assets/js/app.js
node --check assets/js/ru-names.js
node --check assets/js/translation-refinements.js
node --check assets/js/quality-fixes.js
node --check assets/js/card-image-fix.js
node --check assets/js/catalog-localization.js
node scripts/validate-localization.cjs
```

## Источники русской терминологии, данных и изображений

Ссылки также автоматически выводятся в раскрываемом разделе футера сайта. Динамический список использует ссылки из базы предметов и манифеста изображений.

### Важные условия использования материалов

Проект бесплатный и создан для ознакомления, но это само по себе не делает все найденные в интернете изображения свободными для повторной публикации. На Fallout Wiki категории лицензий различаются: часть файлов помечена как материалы Fallout 4/Bethesda, часть — как fair use, неизвестные или Creative Commons. Лицензию нужно проверять у конкретного файла. Условия Gamer Guides запрещают систематическое скачивание и повторную публикацию их материалов без предварительного письменного разрешения. Условия GamersDecide запрещают копирование, зеркалирование и размещение ссылок на их сайт без предварительного согласия. Поэтому файлы с этих двух доменов не зеркалируются в локальной библиотеке; Gamer Guides остаётся только в виде справочных ссылок, а GamersDecide исключён из активного реестра. Nukes & Dragons используется как справочник для сверки каталога, а не как архив изображений.

### Источники русской терминологии и изображений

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
- [Fallout Wiki — Combat Rifle](https://fallout.wiki/wiki/Combat_Rifle_(Fallout_4))
- [Fallout Wiki — Assault Rifle](https://fallout.wiki/wiki/Assault_Rifle_(Fallout_4))
- [Fallout Wiki — Handmade Rifle](https://fallout.wiki/wiki/Handmade_Rifle_(Nuka-World))
- [Gamer Guides — Deliverer pistol image](https://www.gamerguides.com/fallout-4/database/weapons/pistols/deliverer)
- [Gamer Guides — Gauss Rifle image](https://www.gamerguides.com/fallout-4/database/weapons/rifles/gauss-rifle)
- [Gamer Guides — Combat Shotgun image](https://www.gamerguides.com/fallout-4/database/weapons/shotguns/combat-shotgun)
- [Gamer Guides — Shishkebab image](https://www.gamerguides.com/fallout-4/database/weapons/melee/shishkebab)
- [Gamer Guides — Railway Rifle image](https://www.gamerguides.com/fallout-4/database/weapons/rifles/railway-rifle)
- [Gamer Guides — Grognak's Axe image](https://www.gamerguides.com/fallout-4/database/weapons/melee/grognaks-axe)
- [Gamer Guides — Deathclaw Gauntlet image](https://www.gamerguides.com/fallout-4/database/weapons/unarmed/deathclaw-gauntlet)
- [Gamer Guides — Junk Jet image](https://www.gamerguides.com/fallout-4/database/weapons/heavy-guns/junk-jet)
- [Gamer Guides — Gatling Laser image](https://www.gamerguides.com/fallout-4/database/weapons/energy/gatling-laser)
- [Gamer Guides — Submachine Gun image](https://www.gamerguides.com/fallout-4/database/weapons/smgs/submachine-gun)
- [ESO-UI — 10mm pistol image](https://wiki.eso-ui.com/index.php/Fallout_4:10mm_Pistol)
- [Gamer Guides — 2mm EC icon](https://www.gamerguides.com/fallout-4/database/ammo/ammo/2mm-electromagnetic-cartridge)
- [Gamer Guides — .38 Round icon](https://www.gamerguides.com/fallout-4/database/ammo/ammo/38-round)
- [Gamer Guides — .45 Round icon](https://www.gamerguides.com/fallout-4/database/ammo/ammo/45-round)
- [Gamer Guides — .44 Round icon](https://www.gamerguides.com/fallout-4/database/ammo/ammo/44-round)
- [Gamer Guides — .45-70 Caliber icon](https://www.gamerguides.com/fallout-4/database/ammo/ammo/45-70-caliber)
- [Gamer Guides — 10mm Round icon](https://www.gamerguides.com/fallout-4/database/ammo/ammo/10mm-round)
- [Gamer Guides — Shotgun Shell icon](https://www.gamerguides.com/fallout-4/database/ammo/ammo/shotgun-shell)
- [Gamer Guides — Flare icon](https://www.gamerguides.com/fallout-4/database/ammo/ammo/flare)
- [Gamer Guides — Harpoon icon](https://www.gamerguides.com/fallout-4/database/ammo/ammo/harpoon)
- [Gamer Guides — Railway Spike icon](https://www.gamerguides.com/fallout-4/database/ammo/ammo/railway-spike)
- [Gamer Guides — 5.56 Round icon](https://www.gamerguides.com/fallout-4/database/ammo/ammo/5-56-round)
- [Gamer Guides — 7.62 Round icon](https://www.gamerguides.com/fallout-4/database/ammo/ammo/7-62-round)
- [Gamer Guides — Plasma Cartridge icon](https://www.gamerguides.com/fallout-4/database/ammo/ammo/plasma-cartridge)
- [Gamer Guides — Cryo Cell icon](https://www.gamerguides.com/fallout-4/database/ammo/ammo/cryo-cell)
- [Fallout Wiki — Disciples Metal Armor](https://fallout.wiki/wiki/Disciples_Metal_Armor)
- [Fallout Wiki — Disciples Spiked Armor](https://fallout.wiki/wiki/Disciples_Spiked_Armor)
- [Archives de Vault-Tec — Fallout 4 weapon artwork category (119 files)](https://fallout-wiki.com/Catégorie:Image_d'arme_de_Fallout_4)
- [Archives de Vault-Tec — Fallout 4 armor and clothing artwork category (179 files)](https://fallout-wiki.com/Catégorie:Image_d'armure_et_vêtement_de_Fallout_4)
- [Gamer Guides — Fallout 4 Fusion Core icon](https://www.gamerguides.com/fallout-4/database/ammo/ammo/fusion-core)
- [Gamer Guides — Fallout 4 Mini Nuke icon](https://www.gamerguides.com/fallout-4/database/ammo/ammo/mini-nuke)
- [GS11 — Raider Armor](https://gs11.ru/fallout-4/bronja-i-odezhda/rejderskaja-bronja)
- [GS11 — Combat Armor](https://gs11.ru/fallout-4/bronja-i-odezhda/boevaja-bronja)

Это фанатский проект, не связанный с Bethesda Softworks. Названия и материалы Fallout принадлежат их правообладателям.


### Дополнительные справочники и условия источников

Изображения, ранее найденные на GamersDecide.com, исключены из локальной библиотеки: условия этого сайта запрещают их копирование/зеркалирование и внешнее размещение ссылок без предварительного письменного согласия. По той же причине GamersDecide не отображается в активном списке ссылок футера.

- [Nukes & Dragons — база Fallout 4](https://nukesdragons.com/fallout-4/db)
- [Nukes & Dragons — оружие](https://nukesdragons.com/fallout-4/db/weapons)
- [Nukes & Dragons — броня](https://nukesdragons.com/fallout-4/db/armor)
- [Nukes & Dragons — боеприпасы](https://nukesdragons.com/fallout-4/db/ammo)
- [Archives de Vault-Tec — боеприпасы Fallout 4](https://fallout-wiki.com/Catégorie:Munition_de_Fallout_4)
- [Archives de Vault-Tec — лицензии файлов](https://fallout-wiki.com/MediaWiki:Licenses)
- [Gamer Guides — условия использования](https://www.gamerguides.com/terms)
- [Nexus Mods — Spherikal, Icon Library - Weapons](https://www.nexusmods.com/fallout4/mods/22824) (отдельный ресурс иконок оружия; CC BY-NC 4.0, требуется атрибуция автора)

Информация собрана из открытых публичных источников для бесплатного ознакомления. Названия, товарные знаки и изображения Fallout 4 принадлежат соответствующим правообладателям. Указание ссылки не передаёт права на материал и не предоставляет разрешение на его дальнейшее использование. Перед новым импортом изображения проверяй лицензию конкретного файла и условия сайта-источника.


### Иллюстрации записей без доступных правомерных игровых изображений

Для 64 записей, у которых не удалось подтвердить пригодный для повторной публикации точный игровой арт, сборка создаёт оригинальные схематичные SVG-иллюстрации. Они передают тип и визуальные признаки предмета, но намеренно не выдаются за скриншоты, точные 3D-модели или официальный арт Fallout 4. Внешние ограничения источников сохранены: изображения Gamer Guides не зеркалируются без письменного разрешения, а материалы GamersDecide не копируются и не используются как локальные изображения. При появлении отдельного разрешения или файла с подходящей лицензией схему можно заменить точным изображением с записью источника и условий использования.


### Получение оружия и брони по заданиям

Для всех 41 записей оружия и брони, связанных с заданиями, в карточке предмета добавлен раздел «Как получить»: русское название задания, способ его открыть, конкретный этап/выбор/место, где забрать предмет, и ссылки на прохождение. Отдельно отмечено, когда задание не обязательно (предмет лежит в открытом мире) или когда запись является реквизитом, а не функциональным оружием. Для «Оплота Атома» исправлена цепочка: это награда за «Реформацию», а не за «Очищение земли».

### Открытые иллюстрации-аналоги

Для отдельных записей без подходящего точного игрового изображения добавлены открытые чертежи или фотографии с Wikimedia Commons с явным указанием автора и лицензии: револьвер Colt (Public Domain, Mike Cumpston), чертёж винтовки M21 (Public Domain, U.S. Army), схема механизма FN-MAG (Public Domain, KVDP), музейная граната (CC BY 2.0, quinet), чертёж Harpoon (CC BY-SA 3.0, Allocer) и эскиз защитного шлема EOD (CC BY-SA 4.0, Richard L'Abbe). Эти работы — только визуальные аналоги, не точные модели или официальный арт Fallout 4. Авторские SVG-схемы проекта сохраняются как локальная резервная иллюстрация, если внешняя картинка недоступна. Условия Creative Commons и требования атрибуции сохраняются.


### Классификация оружия

Классы 159 записей оружия теперь заданы явно в `data/db.json`, а не угадываются по фрагментам названий. В каталоге разделены пистолеты, винтовки, пистолеты-пулемёты, дробовики, тяжёлое оружие, одноручное и двуручное ближнее оружие, безоружные предметы, гранаты/маяки и мины/ловушки. За основу взяты внутриигровые классы и списки Fallout 4 Weapons в [Nukes & Dragons](https://nukesdragons.com/fallout-4/db/weapons) и руководство [Prima Games](https://primagames.com/eguides/fallout-4-eguide/inv/guns/non-automatic-rifles). В частности, к тяжёлому оружию отнесён криолятор (несмотря на энергетический тип урона), «Страйкер» — к тяжёлому оружию, а «Жаждоутолитель» — к пистолетам. У рамок Pipe, Laser, Institute и Plasma отмечена возможность смены класса при замене приклада/рукояти; категория в списке обозначает стандартную конфигурацию.

### Интерактивная карта регионов

Отдельная вкладка «Интерактивная карта» объединяет 52 записи оружия и брони с координатами районов. Переключение между Содружеством, Фар-Харбором и Нука-Уорлдом, поиск по названию/локации, фильтр по виду предмета и способу получения обновляют метки и список находок. Совпадающие координаты собираются в одну метку; выбор метки показывает связанные предметы и переходы в их подробные карточки. Из карты в карточку можно перейти напрямую, а из карты в карточке предмета — открыть соответствующий регион. Для динамических точек не ставится ложная фиксированная метка.


## Консольные BAT/TXT наборы

В разделе BAT / TXT файлы доступны 14 отдельных текстовых пакетов: материалы, облегчённый набор материалов, посевы, боеприпасы, медикаменты, крышки/отмычки, ядерные блоки, рама силовой брони, перки крафта и команды настройки персонажа. Все команды составлены для базовой игры по опубликованным Form ID; ID с переменным DLC/ESL-префиксом в основные скрипты не включены.

Скачай TXT, положи рядом с Fallout4.exe (не в Data), открой консоль в игре и запусти bat имя_файла без расширения. Например, bat materials. Перед использованием создай отдельное сохранение. В режиме Выживание стандартная консоль отключена; на консолях PlayStation/Xbox эти команды не работают.

Исходники и справочные страницы перечислены на странице BAT / TXT. Сторонние архивы не перепаковываются — ссылки ведут к авторам и оригинальным страницам.

### Дополнение игровых изображений оружия и брони

В `data/art-overrides.json` хранятся проверенные внешние изображения оружия, брони и боеприпасов, а также классификация локальных изображений: точная модель, комплект или аналог. Если исходная картинка относится к совершенно другому предмету, она отключается как резервный вариант; вместо неё остаётся категория с честной отметкой «НЕТ ФОТО». Ссылки Gamer Guides остаются справочными, а не встраиваемыми изображениями.

При сборке `scripts/build-site.py` проверяет связь каждой записи с основным каталогом, уникальность, классификацию, HTTPS-адреса и атрибуцию, затем объединяет реестры. Сборка автоматически измеряет прозрачные поля WebP: отображаемая область увеличивается без обрезки непрозрачных пикселей. Для широких скриншотов с персонажем вручную задана область экипировки, без лишнего пейзажа; исходный скриншот доступен целиком. Карточки и подробные страницы адаптируются к размеру экрана; подробная страница позволяет открыть изображение целиком. Сборка не запрашивает сторонние сайты. При сбое CDN показывается проверенный локальный резерв или категория.

`python scripts/audit-artwork.py` — отчёт по оружию, броне и боеприпасам (количество изображений, прозрачные поля, схемы, комплекты, аналоги и повторяющиеся источники). `python scripts/check-artwork-links.py --update-framing` — отдельно проверяет внешние изображения и обновляет сведения об их прозрачных полях; требуются Pillow и curl. Файлы остаются на исходных серверах; их доступность и условия использования могут меняться.


## Инструменты игрока

- **Билды персонажей** ([#builds](https://kimoto1336.github.io/Fallout4Firchik/#builds)): восемь авторских адаптаций популярных архетипов, 28 стартовых очков SPECIAL, проверенные требования первых перков, ссылки на снаряжение и источники.
- **Калькулятор поселений** ([#settlements](https://kimoto1336.github.io/Fallout4Firchik/#settlements)): план новых построек с учётом уже работающего поселения, варианты еды, воды, кроватей, генераторов и турелей, суммарные ресурсы. Защита по ориентиру еда + вода, не гарантия отсутствия нападений. Отдельно указывается потребление новых и существующих устройств, провода считаются вручную.
- **Фракции и задания** ([#factions](https://kimoto1336.github.io/Fallout4Firchik/#factions)): 4 основные фракции, 29 ключевых заданий, награды, последствия решений и концовки. Поздние сюжетные сведения не выводятся до включения спойлеров.
- **Генератор TXT** ([#bats](https://kimoto1336.github.io/Fallout4Firchik/#bats)): выбирает оружие, броню и боеприпасы непосредственно из базы, объединяет одинаковые Form ID, проверяет количество и формат IDs. Для DLC и неопределённых кодов требуется ручное подтверждение точного Form ID. В карточках предметов есть быстрый переход к генератору. Файл формируется в браузере без серверной обработки.

Данные: `data/builds.json`, `data/settlements.json`, `data/factions.json`. Каждый раздел загружает собственный JSON только при открытии; используется общий кеш запросов. Источники указаны рядом с материалами. Проверка новых функций: `node scripts/test-player-tools.cjs` (включена в GitHub Actions).


### Совместимость оружия и боеприпасов

Все 159 записей оружия содержат `ammoProfile`: штатные боеприпасы, альтернативы после игровой модификации, расходуемые предметы и оружие без патронов. Каталог показывает тип и основной Form ID, а подробная карточка — команды с редактируемым количеством, копированием и источниками. Дополнительные 16 специальных кодов (в том числе шприцы, заряды Nuka-World и пример хлама) не требуют новых изображений и доступны также в раскрывающемся блоке раздела «Боеприпасы». DLC-коды отмечены стандартным префиксом загрузки; при иной конфигурации игры проверь его через `help`. 

Проверки автоматизированы: `node scripts/test-weapon-ammo.cjs` и сборщик `scripts/build-site.py` проверяют все связи и формат команд.

## Атмосферные фоны разделов

Для каждого из 13 маршрутов (и карточек внутри него) используется своё фоновое изображение Fallout 4. При смене раздела роутер меняет `data-background` на `body`; CSS запрашивает только соответствующий локальный WebP. Фон декоративный, не перекрывает элементы управления, остаётся затемнённым под содержимым, не движется и адаптируется к мобильным экранам. При недоступности изображения сохраняется тёмное оформление. Существующий CI проверяет формат, разрешение, полноту покрытия маршрутов и размер файла (до 130 КиБ).

Источники: официальная [галерея Fallout 4](https://fallout.bethesda.net/en-US/games/fallout-4#screenshots), [Your Journey Continues](https://fallout.bethesda.net/en-US/games/fallout-4/your-journey-continues), [Welcome Home](https://fallout.bethesda.net/en-US/games/fallout-4/welcome-home). Все изображения доступны публично в официальных материалах Bethesda; они не являются свободно лицензированными только на основании доступности. Права принадлежат Bethesda / ZeniMax; явное разрешение на повторную публикацию не проверено. Неофициальный справочный проект.

| Файл в `assets/images/backgrounds/` | Сцена | Источник |
| --- | --- | --- |
| `home.webp` | Far Harbor, туманный порт | Галерея, Screenshots |
| `cheats.webp` | Силовая броня на арене | Welcome Home |
| `map.webp` | Разрушенная трасса над Содружеством | Галерея, Screenshots |
| `weapons.webp` | Пистолет Института | Welcome Home |
| `armor.webp` | Два персонажа в экипировке Creations | Галерея, Screenshots |
| `ammo.webp` | Раскалённые стволы минигана | Your Journey Continues |
| `collectibles.webp` | Вход в Nuka-World | Галерея, Screenshots |
| `companions.webp` | Выживший и Псина | Галерея, Screenshots |
| `builds.webp` | Коготь смерти | Галерея, Screenshots |
| `settlements.webp` | Постройки поселения | Welcome Home |
| `factions.webp` | Даймонд-сити | Галерея, Screenshots |
| `items.webp` | Даймонд-сити, отдельное кадрирование | Галерея, Screenshots |
| `bats.webp` | Выживший с Псиной у разрушенной дороги | Галерея, Wallpapers |

### Эмблема сайта

Авторский знак Wasteland Database — номер 4 в кольце механизма, в зелёно-янтарной палитре интерфейса. Шапка всех разделов и favicon используют один векторный файл `assets/favicon.svg`; PNG 32×32 служит резервным favicon, PNG 180×180 — иконкой на домашнем экране Apple. При сборке адреса иконок версионируются для обновления кэша.

### Все предметы

Раздел `#items` объединяет существующие каталоги и справочный индекс Form ID из [Fallout Cheats](https://falloutcheats.com/items). Индекс загружается только при открытии раздела. Дополнительные записи не претендуют на полный экспорт игровых файлов и не включают все возможные моды. Для DLC/ESL используется поиск точного Form ID в текущей игре; не генерируются команды добавления с неподтверждённым индексом плагина.


### Светлая ретро-тема Wasteland Desktop

Оригинальная тема в эстетике начала 2000-х: синий глянец, светлые панели, зелёные основные действия, Tahoma и компактное меню. Палитра и градиенты вынесены в `assets/css/luna.css`; `assets/images/luna-icons.svg` — собственный набор из 14 цветных иконок. Фоны Fallout 4 сохранены в баннерах; картинки предметов, данные и логика разделов не изменены. В CI добавлена проверка 13 маршрутов в Chromium на ширинах 1440 и 390 px, а также поиска, расчёта поселений, спойлеров, меню и TXT-генератора. Для ручного запуска: `python scripts/build-site.py`, `python -m pip install playwright`, `python -m playwright install chromium`, `python scripts/test-luna-browser.py`.

Резервная ветка до обновления темы: `backup/pre-luna-2026-12-31`.

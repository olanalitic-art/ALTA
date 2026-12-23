# Справочники плагина

Текущие файлы в ветке main публичного ALTA на GitHub.

| Сборка | JSON (путь в репозитории) |
| --- | --- |
| Плагин ALTA (`install-stable/`) | [09_plugin/stable/alta-themes.stable.json](https://github.com/olanalitic-art/ALTA/blob/main/09_plugin/stable/alta-themes.stable.json) |
| Test — Плагин ALTA (`install-test/`) | [09_plugin/test/alta-themes.test.json](https://github.com/olanalitic-art/ALTA/blob/main/09_plugin/test/alta-themes.test.json) |

Стабильная версия использует ID `designlint-alta-inspector-stable`, тестовая — `designlint-alta-inspector-test`. URL для загрузки — соответствующий путь на raw.githubusercontent.com в ветке main.

## Обновление и сверка

Обычные правки кистей и назначений публикуем в стабильном JSON. Перед экспериментом сверяем тестовый JSON со свежей стабильной версией и сохраняем незавершённые тестовые изменения. В стабильную версию переносим конкретные проверенные правки. В тестовом справочнике на 23.12.2026 есть отдельное назначение фона Dropdown / Invalid (TextControlBackgroundInvalidBrush).

Проверка из `plugin/` на Mac Анастасии:

```sh
node scripts/check-live-catalog.mjs "$HOME/Documents/ALTA plugin/install-stable/dist/ui.html"
node scripts/check-live-catalog.mjs "$HOME/Documents/ALTA plugin/install-test/dist/ui.html"
```

Скрипт извлекает адрес из выбранной сборки. Вторым аргументом можно передать локальный снимок JSON; при проверке снимка сеть и CORS не проверяются. После публикации проверить Update в соответствующей версии Figma.

Для отката сначала определить коммит с нужной версией JSON, сверить изменения с текущими данными и восстановить только затронутый справочник или нужную правку через новый коммит. Затем проверить Update.

## Прежние адреса

- Файлы в корне `09_plugin/` используются копиями, выпущенными до разделения папок stable/test.
- `08_tests/AltaThemes_TestBrush/alta-themes.rules-pilot.json` — прежняя пилотная сборка (`install/` и старые копии Rules Pilot).
- `08_tests/AltaThemes_TestBrush/alta-themes.five-components.source-verified.json` — ранние сборки AlphaTeams.

Для дальнейших правок используем адреса из таблицы выше. Прежние файлы сохранены для старых установок.

# Справочники плагина

| Сборка | JSON в GitHub, ветка main |
| --- | --- |
| Текущая сборка в `install/` и прежняя сборка из `work/rules-pilot` | `08_tests/AltaThemes_TestBrush/alta-themes.rules-pilot.json` |
| Ранние сборки AlphaTeams в `work/plugin`, `work/dropdown`, `work/dropdown-original` | `08_tests/AltaThemes_TestBrush/alta-themes.five-components.source-verified.json` |

Опубликованный пилотный JSON совпадает по содержимому с локальным снимком `dropdown-invalid-full`. В нём восемь компонентов, включая ComboBox, ProgressBar и DropdownOpen. Старый JSON содержит шесть блоков компонентов и отличается от пилотного по данным и привязкам.

## Текущие адреса

Стабильный справочник `alta-themes.stable.json` создаём из проверенного опубликованного пилотного JSON. Тестовый `alta-themes.test.json` содержит одну дополнительную привязку для фона Dropdown / Invalid. Эту правку проверяем отдельно перед переносом в стабильный справочник. Справочники и ZIP опубликованы в папках `09_plugin/stable` и `09_plugin/test` ветки `main` на GitHub. Копии в корне `09_plugin` обслуживают ранее установленные сборки.

Сборки `install-stable` и `install-test` используют соответствующие адреса в `09_plugin` и имеют разные ID. Коллегам для перехода на стабильный адрес понадобится один раз получить новую сборку. Уже установленные сборки продолжат обращаться к прежним URL.

## Проверка

Из `plugin/` запустить `node scripts/check-live-catalog.mjs ../install/dist/ui.html`. Скрипт извлекает URL из указанной сборки. Для проверки скачанного снимка передать путь к JSON вторым аргументом. При проверке снимка сеть и CORS не проверяются.

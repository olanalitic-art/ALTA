# Плагин ALTA для Figma

Плагин показывает кисти Alta.Themes для компонента и состояния, выбранных в Figma.

## Рабочая папка

На Mac Анастасии рабочая папка — `Документы/ALTA plugin`. Исходники, README, AGENTS и docs в ней открываются через ссылки на локальную копию репозитория [ALTA](https://github.com/olanalitic-art/ALTA), каталог [09_plugin/source](https://github.com/olanalitic-art/ALTA/tree/main/09_plugin/source). Изменения в этих файлах нужно сохранять в истории Git и отправлять в ALTA. Перед редактированием сверяйте актуальность ветки.

| Путь в локальной папке | Назначение |
| --- | --- |
| `plugin/` | Актуальный код, тесты и [команды сборки](plugin/README.md). |
| `install-stable/` | Готовый Плагин ALTA, точка входа `manifest.json`. |
| `install-test/` | Готовый Test — Плагин ALTA, точка входа `manifest.json`. |
| `AGENTS.md` | [Правила для ИИ-помощника](AGENTS.md). |
| `docs/registry.md` | [Реестр компонентов](docs/registry.md). |
| `docs/decisions.md` | [Журнал решений](docs/decisions.md). |
| `mapping/` | Локальные черновики и материалы сверки. |
| `inbox/` | Входящие материалы и архив прежних версий. |

Локальные папки установки и личные материалы хранятся на компьютере. Готовые ZIP доступны на GitHub.

## Ресурсы

- [Alta.Themes в GitLab](https://rnd.owen.ru/softwaredevelopmentbureau/alta.themes) — определения кистей и назначения в приложении.
- [AltaIDE DS в Figma](https://www.figma.com/design/axdKFZbeqNIfskP18KDs32/) — переменные, компоненты и состояния макета.
- [Таблица соответствий](https://docs.google.com/document/d/1OCuOL7r-zT8Nq5kvT-aSKLJxau6CWXm0/edit) — соответствия, расхождения и вопросы.
- [Плагин на GitHub](https://github.com/olanalitic-art/ALTA/tree/main/09_plugin) — инструкция, исходники и две версии для скачивания.

## Какое изменение куда вносить

- **Обычная правка справочника.** Добавить или исправить кисть, значение или соответствие в [стабильном JSON](https://github.com/olanalitic-art/ALTA/blob/main/09_plugin/stable/alta-themes.stable.json). После публикации нажать Update в Плагине ALTA и проверить затронутые состояния в нужных темах.
- **Изменение кода, распознавания или формата JSON.** Согласовать проверку в Test — Плагин ALTA. Использовать актуальную стабильную основу и перенести конкретную проверенную правку в рабочую версию после согласования.
- **Изменение кисти или назначения в Alta.Themes.** Создать ветку от актуальной main, связать правку с основной задачей Jira и подготовить merge request в main. В заголовке указать основную задачу, в описании — изменения, ревьюер первых правок — Валера. Отправлять после согласования с владельцем. После принятия сверить данные справочника.
- **Изменение процесса.** Обновлять README и AGENTS.md при изменении путей, источников, команд и правил работы. Для очередной кисти достаточно вести справочник, таблицу и при необходимости реестр.

## Две версии

| Название | Справочник | Установочный архив |
| --- | --- | --- |
| Плагин ALTA | [stable/alta-themes.stable.json](https://github.com/olanalitic-art/ALTA/blob/main/09_plugin/stable/alta-themes.stable.json) | [Скачать рабочий ZIP](https://raw.githubusercontent.com/olanalitic-art/ALTA/main/09_plugin/stable/%D0%9F%D0%BB%D0%B0%D0%B3%D0%B8%D0%BD%20ALTA.zip) |
| Test — Плагин ALTA | [test/alta-themes.test.json](https://github.com/olanalitic-art/ALTA/blob/main/09_plugin/test/alta-themes.test.json) | [Скачать тестовый ZIP](https://raw.githubusercontent.com/olanalitic-art/ALTA/main/09_plugin/test/Test%20-%20%D0%9F%D0%BB%D0%B0%D0%B3%D0%B8%D0%BD%20ALTA.zip) |

В настольной Figma распаковать ZIP и выбрать manifest.json через Plugins → Development → Import plugin from manifest. Для обычного использования коллегам достаточно стабильной сборки. Update обновляет JSON по адресу в сборке. Для изменения кода требуется новая сборка.

Старые адреса описаны в [карте справочников](docs/catalogs.md). Для проверки изменений используем [демо в Figma](https://www.figma.com/design/axdKFZbeqNIfskP18KDs32/?node-id=205222-232).

## Выпуск новой сборки

Для двух архивов из общих исходников запустить из `plugin/` команду `node scripts/build-release.mjs`. Она сохраняет готовые комплекты в `plugin/dist/releases/`; подробнее — в [техническом README](plugin/README.md).

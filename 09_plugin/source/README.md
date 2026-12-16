# Плагин ALTA для Figma

Рабочая папка проекта — `Документы/ALTA plugin`. Плагин показывает разработчику кисти Alta.Themes для компонента и состояния, выбранных в Figma.

## Что где лежит

| Путь | Когда открывать |
| --- | --- |
| [plugin/](plugin/) | Чтобы изменить код, интерфейс или правила распознавания. Команды сборки и проверки описаны в [техническом README](plugin/README.md). |
| [install/](install/) | Чтобы запустить готовую сборку в Figma или упаковать её для коллег. Точка входа — [manifest.json](install/manifest.json). |
| [AGENTS.md](AGENTS.md) | Чтобы зафиксировать для ИИ-помощника, где работать и какие проверки выполнять. |
| [docs/registry.md](docs/registry.md) | Чтобы посмотреть, какие компоненты уже поддержаны и что осталось добавить. |
| [docs/decisions.md](docs/decisions.md) | Чтобы записать принятое решение и причину. |
| [mapping/](mapping/) | Чтобы найти материалы сверки Figma и Alta.Themes. Статусы и вопросы ведём в [таблице соответствий](https://docs.google.com/document/d/1OCuOL7r-zT8Nq5kvT-aSKLJxau6CWXm0/edit). |
| [inbox/](inbox/) | Чтобы найти входящие материалы и прежние версии. |

## Какое изменение куда вносить

- **Кисть или назначение в приложении.** Подготовить изменение в отдельной ветке Alta.Themes и отправить на ревью через merge request. После принятия проверить, нужно ли обновить справочник плагина. [Alta.Themes в GitLab](https://rnd.owen.ru/softwaredevelopmentbureau/alta.themes)
- **Данные для плагина.** Стабильная и тестовая сборки читают отдельные JSON из папок `09_plugin/stable` и `09_plugin/test` ветки `main` на GitHub. После публикации JSON нажать **Update** и проверить затронутый компонент в Figma. Пересборка для обновления данных по этому адресу не нужна. [Текущий справочник](https://github.com/olanalitic-art/ALTA/blob/main/09_plugin/stable/alta-themes.stable.json)
- **Поведение, интерфейс или адрес справочника.** Изменить код в `plugin/`, пересобрать и обновить файлы в `install/dist/`. Закрыть и снова запустить плагин из этой папки.
- **Порядок работы.** Обновить этот README, если поменялись пути, источник данных или способ выпуска. Указания для ИИ-помощника обновлять в `AGENTS.md`.

## Проверка и передача коллегам

1. Запустить копию из `Документы/ALTA plugin/install`. Если в меню Figma есть одноимённые записи, сверить путь через **Plugins → Development → Manage plugins in development**.
2. Проверить изменённый компонент и кнопку **Update**. Для правок цвета сверить Light и Dark с таблицей. [Страница демо в Figma](https://www.figma.com/design/axdKFZbeqNIfskP18KDs32/?node-id=205222-232)
3. Упаковать `install/` целиком. В комплекте должны быть `manifest.json`, `dist/code.js` и `dist/ui.html`. Для локальной установки коллега распаковывает ZIP и выбирает `manifest.json` через **Plugins → Development → Import plugin from manifest**.

## Стабильная и тестовая сборки

- [Плагин ALTA](install-stable/manifest.json) читает `alta-themes.stable.json`. ZIP для коллег называется `Плагин ALTA.zip`.
- [Test — Плагин ALTA](install-test/manifest.json) читает `alta-themes.test.json`. Используем для экспериментов.
- [Предыдущая пилотная сборка](install/manifest.json) читает `alta-themes.rules-pilot.json`.

Сборки проверены на локальных снимках опубликованных справочников. У каждой сборки собственный ID в Figma. URL и команды сверки описаны в [карте справочников](docs/catalogs.md).

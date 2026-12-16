# Реестр компонентов

Обновлено 02.12.2026. Alta.Themes — GitLab, ветка main, версия 1.0.21. Figma — страницы файла AltaIDE DS.

Статусы плагина: ✅ работает · ○ не поддержан.
Соответствие: **точно** — подтверждено плагином; **вероятно** — по названию и смыслу, нужно проверить глазами; **?** — не нашла.

## 1. Есть в Alta.Themes

| Alta.Themes | Страница в Figma | Соответствие | Плагин | Комментарий |
| --- | --- | --- | --- | --- |
| Button | ◇ Button | точно | ✅ | Loading и Active не найдены в исходнике |
| TextBox | ◇ Input | точно | ✅ | Возможно, на нём же ◇ Textarea и ◇ Search |
| CheckBox | ◇ Checkbox | точно | ✅ | Indeterminate нет в исходнике |
| RadioButton | ◇ Radio | точно | ✅ | Invalid нет в исходнике |
| ToggleButton | ◇ Toggle | точно | ✅ | Вариант SlideSwitch |
| ComboBox | ◇ Dropdown | вероятно | ○ | |
| AutoCompleteBox | ◇ Autocomplete | вероятно | ○ | |
| CompletionBox | ◇ Autocomplete | вероятно | ○ | Выпадающий список подсказок |
| ButtonSpinner | ◇ Input Number | вероятно | ○ | Кнопки +/− у числового поля |
| RepeatButton | ◇ Input Number, ◇ Scroll | вероятно | ○ | Служебная кнопка внутри других компонентов |
| SplitButton | ◇ Button? | ? | ○ | Проверить, есть ли кнопка со стрелкой |
| ColorEdit | ◇ Color Picker | вероятно | ○ | |
| ProgressBar | ◇ Progress Bar | вероятно | ○ | |
| ScrollBar | ◇ Scroll | вероятно | ○ | |
| ToolTip, ArrowToolTip | ◇ Tooltip Help, ◇ Tooltip Editor | вероятно | ○ | Какая из двух — уточнить |
| MenuFlyout, MenuItem | ◆ Context menu, ◆ Menu Bar | вероятно | ○ | |
| Separator | внутри меню и панелей | вероятно | ○ | Отдельной страницы нет |
| TreeView | ◆ Sidebar [Tree] | вероятно | ○ | |
| TreeDataGrid | ◆ Table, ◆ TreeConfigurator | вероятно | ○ | |
| ListBox | ? | ? | ○ | Может быть список внутри Dropdown |
| Expander | ? | ? | ○ | Может быть в ◆ Sidebar [Device Settings] |
| GroupBox | ? | ? | ○ | |
| EditableBlock | ? | ? | ○ | Текст, который редактируется по клику |
| DataValidationErrors | состояния Invalid, ◇ Сlipboard and Hints? | ? | ○ | Показ ошибок проверки ввода |

## 2. Есть в Figma, нет в Alta.Themes

Это список работ для второй линии (дописать компоненты в Alta.Themes). Приоритет расставляет дизайнер.

**Базовые компоненты (◇):** Tag, Label, Input Number (кроме кнопок), Comments, Badge, Bit Mask Picker, Calendar And Time Pickers, Segmented control, Search*, Textarea*, Pagination, Banner, Link, Shortcut, Tabs, Breadcrumb, Notification, Resize, Сlipboard and Hints.

**Составные блоки (◆):** Window, Sidebar [Device Settings], Bottom Bar, Top Bar, Modal Window, Tool Bar, Toolbar Bar Vertical, Status Bar, Name Bar, Tabs Content, PLK, Subtitle, Vis Library.

**Служебные (🛠):** Skeleton, Spinner.

\* Search и Textarea могут оказаться вариантами TextBox, тогда их не нужно делать с нуля.

| Компонент в Figma | Приоритет | Комментарий |
| --- | --- | --- |
| | | |

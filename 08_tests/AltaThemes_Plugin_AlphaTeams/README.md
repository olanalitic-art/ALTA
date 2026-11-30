# ALTA Style Inspector AlphaTeams — презентация пяти компонентов

Пилот AlphaTeams v0.1.0 для пяти семейств компонентов AltaIDE DS: Button, TextBox, CheckBox, RadioButton и ToggleButton. Плагин читает выделение и показывает кисти разработчиков из Alta.Themes; макет не изменяет.

[Скачать готовый ZIP](AlphaTeams_Plugin_2026-11-30.zip?raw=true). Распакуйте его перед импортом manifest.json. Для разработки нужны Node.js 20+ и npm: `npm ci`, затем `npm run typecheck`, `npm test`, `npm run build`. Исходники и зафиксированные зависимости находятся в этой папке.

Light/Dark в текущей версии — индикаторы темы выделенного компонента; переключение темы по нажатию пока не реализовано.

## Запуск

Манифест поддерживает Design Mode и Dev Mode (capability inspect). В Dev Mode окно открывается в панели инспекции.

Импортируйте `manifest.json` через Plugins → Development → Import plugin from manifest. Если эта копия уже импортирована, закройте её и запустите заново.

Выберите библиотечный Button, AltaIDE/Input, AltaIDE/Checkbox, AltaIDE/Radio или AltaIDE/Toggle. Плагин автоматически читает её контекст, загружает справочник с GitHub при запуске и показывает кисти и параметры разработчиков. Scan отсутствует. Кнопка Update напротив Alta.Themes загружает справочник повторно. При ошибке прежние данные остаются с предупреждением; между запусками справочник не сохраняется. Под Alta.Themes всегда показан статус: загрузка, успешная загрузка с числом кистей и временем или использование прежних данных. При ошибке показана причина.

## Свойства Button

- Компонент или его библиотечное семейство называется `Button` / `Buttons` / `Кнопка` (также допускается такое отдельное звено в пути имени). Семейства `AltaIDE/ButtonPrimary` и `AltaIDE/ButtonSecondary` распознаются напрямую; вариант берётся из имени семейства, когда отдельного свойства варианта нет.
- Вариант: `Variant`, `Type`, `Appearance`, `Style`, `Вариант`, `Тип` или `Оформление`; значения `Primary`, `Secondary`, `dialog`.
- Состояние: `State` или `Состояние`; значения `Default`, `Hover`, `Pressed`, `Disabled`.
- Тема: `Theme` или `Тема`; значения `Light`, `Dark`. Если такого свойства нет, читается resolved variable mode коллекции `Components`, как в реальном AltaIDE DS. Если эта коллекция недоступна, используется единственная однозначная тема Light/Dark среди доступных режимов; конфликт не разрешается угадыванием.

Регистр перечисленных имён/значений несущественен. Читаются variantProperties и именованные VARIANT/TEXT componentProperties экземпляра. Выбор внутреннего слоя поднимается до ближайшего экземпляра/компонента. Противоречивые свойства не разрешаются угадыванием. Отсутствующие свойства и неизвестные значения приводят к сообщению об отсутствии соответствия.

`Active` и `Loading` пока не соответствуют состояниям исходника Button и не подменяются Pressed/Default. Отсоединённые слои, toolbar-контекст, комбинации классов и другие компоненты не поддерживаются пилотом.

## Свойства TextBox / AltaIDE/Input

Поле ввода распознаётся по отдельному звену `AltaIDE/Input`, `Input` или `TextBox`. Отдельный вариант не требуется: исходный TextBox не объявляет Primary/Secondary. Состояние читается из State, тема — из свойств Theme/Тема либо resolved mode коллекции Components.

| Состояние Figma | Правило Alta.Themes |
| --- | --- |
| Default_Placeholder, Default_Filled | Базовый TextBox |
| Hover, Hover_Placeholder | pointerover, включая PART_BorderElement |
| Edit | focus; подтверждены токены Input/…/Focused в реальной Figma |
| Disable | disabled |
| Invalid | класс Error |
| Hover_Invalid | Error + pointerover |
| Edit_Invalid | Error + focus |

Поддержаны также канонические Default, Focused, Disabled, Error. Выводятся Background, Foreground, BorderBrush, Padding, BorderThickness, VerticalContentAlignment и типографика из точного общего правила TextBlock/TextBox/AutoCompleteBox. Контекст EditableBlock и прочие контексты не применяются к обычному полю.

При наведении рамка использует TextControlBorderFocusBrush — именно так задано в исходнике. Объявленные, но не применённые Placeholder/Hint/Loading-кисти не выдаются как доказанные роли. EditBlue/FocusedBlue с выделением текста не имеет подтверждённого полного соответствия и показывает «Соответствие не найдено». InputIcons, InputLable, числовые и комбинированные поля требуют самостоятельной проверки и пока не поддерживаются.

## CheckBox, RadioButton, ToggleButton

- AltaIDE/Checkbox: Type=Unchecked/Checked, State=Default/Hovered/Pressed/Invalid/Disabled.
- AltaIDE/Radio: Selected=Off/On, State=Default/Active/Hover/Hovered/Focused/Disabled. Active у выбранной Radio соответствует обычному checked, не Pressed.
- AltaIDE/Toggle: Checked=False/True, State=Active/Disable. Семейство соответствует ToggleButton.SlideSwitch. Для обычной ToggleButton.Primary предусмотрены точные source-правила, но отдельного такого семейства в demo нет.

Плагин отдельно показывает выбор Checked/Unchecked и кисти частей: NormalRectangle, CheckGlyph, InnerEllipse, CheckEllipse, ExtraEllipse, Knob. Скрытые части Radio не выдаются как активные. Ошибка Radio Invalid и Checkbox Indeterminate не поддерживаются исходными правилами и дают отсутствие соответствия.

Проблемы исходника отмечаются явно: CheckBox CheckGlyph имеет Opacity=0 без Data, Radio Hover ссылается на отсутствующий CheckGlyph, селектор Toggle Knob записан без /template/. Это статический вывод точных кистей источника, а не подтверждение runtime Avalonia.

Приоритет темы: реальный resolved mode коллекции Components, затем свойство Theme, затем однозначный Light/Dark других коллекций при отсутствии Theme. Это учитывает старое Theme=Dark у реально светлых Checkbox.

## Тестовая страница Figma

[AlphaTeams — тест компонентов](https://www.figma.com/design/axdKFZbeqNIfskP18KDs32/AltaIDE-DS?node-id=205080-289) — отдельная страница и секция в AltaIDE DS. 78 экземпляров поддержанных состояний в Light/Dark и 8 отдельных негативных примеров. Все сохраняют main component и variable bindings; исходные страницы не изменялись. Выбирайте сам компонент, а не внешнюю подпись сценария.

## Источник

[Опубликованный JSON](https://raw.githubusercontent.com/olanalitic-art/ALTA/main/08_tests/AltaThemes_TestBrush/alta-themes.five-components.source-verified.json), schema 0.2.0. Сетевой доступ разрешён только к raw.githubusercontent.com. При Update используется запрос без кэша; таймаут — 15 секунд.

Данные загружаются и валидируются в UI; sandbox только читает контекст выделения. Обрабатываются ограниченные наборы исходных правил пяти компонентов и их именованных частей, а не полный каскад Avalonia. Семантические имена и ресурсные выражения сохраняются. Для неразрешённых цветов показывается явная отметка.

## Разработка и проверка

- `npm run typecheck` — TypeScript активного UI и sandbox.
- `npm test` — прежние 14 проверок инспектора и новые проверки всех пяти компонентов.
- `npm run build` — сборка `dist/code.js`, `dist/ui.html`.
- `node scripts/check-live-catalog.mjs` — отдельная сетевая проверка 24 сочетаний Button, 18 Input, 20 CheckBox, 16 RadioButton и 8 ToggleButton по текущему GitHub JSON.

Активные модули: `src/themes/*`, `src/ui/App.tsx`, `src/sandbox/code.ts`. Прежний инспектор оставлен в исходниках для истории, но не запускается.

Автоматические проверки не заменяют проверку плагина в Figma. Тестовая страница и описания кистей доступны по ссылкам выше.

## Полнота справочника и шрифты

Основной список содержит только роли текущего состояния. Отдельный раскрываемый раздел «Все кисти компонента» показывает все записи выбранного компонента в текущей теме: 22 Button,17 TextBox,18 CheckBox,16 RadioButton,15 ToggleButton. Он явно отделяет объявления без применения, preview и другие состояния/контексты от текущего результата.

FontFamily RubikFont разрешается из включённого Fonts/Fonts.axaml в Rubik, сохраняя исходное выражение и URI. Краткое имя шрифта и размер показаны без раскрытия параметров; внутри параметров доступны ресурс и исходное выражение/URI. При отсутствии проверенной декларации имя не угадывается.

В AltaIDE/Input основной текст/placeholder — Rubik14, нижний Hint — Rubik12. Это наблюдения Figma; текущий TextBox source задаёт общую типографику14 и не описывает Hint отдельно. TextControlPlaceholderForegroundBrush и TextControlHintForegroundBrush объявлены в словарях, но их применение в основном TextBox source не подтверждено; они присутствуют в полном справочнике с этим статусом, а не подменяют основной Foreground.

На тестовой странице справа от каждого из5семейств добавлены полные текстовые карточки всех кистей: обе темы, исходные свойства, HEX/палитра/Opacity, файлы/строки, все ссылки и preview. [Сравнение TextBox](https://www.figma.com/design/axdKFZbeqNIfskP18KDs32/AltaIDE-DS?node-id=205088-306&m=dev).

## Встроенные шрифты

Inter распространяется по SIL Open Font License 1.1; текст лицензии — [LICENSES/Inter-OFL.txt](LICENSES/Inter-OFL.txt). Rubik в интерфейс не встраивается: плагин показывает имя ресурса из справочника.

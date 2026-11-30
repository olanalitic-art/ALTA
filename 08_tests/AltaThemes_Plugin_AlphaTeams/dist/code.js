var __defProp = Object.defineProperty;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
(function() {
  "use strict";
  const norm = (s) => s.trim().toLowerCase();
  const fields = { variant: ["variant", "type", "appearance", "style", "вариант", "тип", "оформление"], state: ["state", "состояние"], theme: ["theme", "тема"] };
  function field(properties, aliases) {
    const values = Object.entries(properties).filter(([k]) => aliases.includes(norm(k.split("#")[0]))).map(([, v]) => v.trim());
    const unique = [...new Set(values)];
    return unique.length === 1 ? unique[0] : "";
  }
  function canonical(value, options) {
    return options.find((x) => norm(x) === norm(value)) || value;
  }
  function contextFromProperties(names, properties) {
    const tokens = names.flatMap((name) => name.split(/[\/,]/).map(norm));
    const families = { buttonprimary: "Primary", buttonsecondary: "Secondary" };
    const family = (t) => Object.prototype.hasOwnProperty.call(families, t) ? families[t] : void 0;
    const namedVariants = [...new Set(tokens.map(family).filter(Boolean))];
    const explicitVariant = canonical(field(properties, fields.variant), ["Primary", "Secondary", "dialog", "SlideSwitch"]);
    const namedVariant = namedVariants.length === 1 ? namedVariants[0] || "" : "";
    const hasVariantProperty = Object.keys(properties).some((k) => fields.variant.includes(norm(k.split("#")[0])));
    const variant = hasVariantProperty ? namedVariant && explicitVariant !== namedVariant ? "" : explicitVariant : namedVariant;
    const button = tokens.some((t) => ["button", "buttons", "кнопка"].includes(t) || !!family(t));
    const textbox = tokens.some((t) => ["input", "textbox", "поле ввода"].includes(t));
    const namesByType = { CheckBox: ["checkbox"], RadioButton: ["radio", "radiobutton"], ToggleButton: ["toggle", "togglebutton"] };
    const matches = [...button ? ["Button"] : [], ...textbox ? ["TextBox"] : [], ...Object.entries(namesByType).filter(([, aliases]) => tokens.some((t) => aliases.includes(t))).map(([name]) => name)];
    const component = matches.length === 1 ? matches[0] : "";
    const selection = field(properties, component === "CheckBox" ? ["type", "checked", "ischecked"] : component === "RadioButton" ? ["selected", "checked", "ischecked"] : ["checked", "ischecked"]);
    const values = { true: "Checked", false: "Unchecked", on: "Checked", off: "Unchecked", checked: "Checked", unchecked: "Unchecked", indeterminate: "Indeterminate" };
    const checked = Object.prototype.hasOwnProperty.call(values, norm(selection)) ? values[norm(selection)] : selection;
    return __spreadValues({
      component,
      variant: ["CheckBox", "RadioButton"].includes(component) ? "" : component === "ToggleButton" ? hasVariantProperty ? explicitVariant : tokens.includes("toggle") ? "SlideSwitch" : "" : variant,
      state: canonical(field(properties, fields.state), ["Default", "Active", "Hover", "Hovered", "Pressed", "Disabled", "Focused", "Error", "Default_Placeholder", "Default_Filled", "Hover_Placeholder", "Invalid", "Disable", "Edit", "EditBlue", "Hover_Invalid", "Edit_Invalid"]),
      theme: canonical(field(properties, fields.theme), ["Light", "Dark"])
    }, ["CheckBox", "RadioButton", "ToggleButton"].includes(component) ? { checked } : {});
  }
  async function readSelection(api) {
    var _a;
    const nodes = api.currentPage.selection;
    if (!nodes.length) return { status: "empty" };
    if (nodes.length !== 1) return { status: "multiple" };
    let node = nodes[0];
    while (node && node.type !== "INSTANCE" && node.type !== "COMPONENT" && node.type !== "COMPONENT_SET") node = node.parent;
    if (!node || node.type === "COMPONENT_SET") return { status: "unsupported", name: nodes[0].name };
    const selected = node;
    const main = selected.type === "INSTANCE" ? await selected.getMainComponentAsync() : selected;
    const names = [selected.name, (main == null ? void 0 : main.name) || "", ((_a = main == null ? void 0 : main.parent) == null ? void 0 : _a.type) === "COMPONENT_SET" ? main.parent.name : ""];
    const properties = {};
    const variants = selected.type === "INSTANCE" || selected.type === "COMPONENT" ? selected.variantProperties : null;
    if (variants) Object.assign(properties, variants);
    if (selected.type === "INSTANCE") for (const [key, p] of Object.entries(selected.componentProperties)) {
      if ((p.type === "VARIANT" || p.type === "TEXT") && typeof p.value === "string") properties[key] = p.value;
      if (p.type === "BOOLEAN" && typeof p.value === "boolean") properties[key] = String(p.value);
    }
    const context = contextFromProperties(names, properties);
    if (context.component && "resolvedVariableModes" in selected && api.variables) {
      const modes = await Promise.all(Object.entries(selected.resolvedVariableModes).map(async ([id, modeId]) => {
        var _a2;
        try {
          const collection = await api.variables.getVariableCollectionByIdAsync(id);
          const theme = canonical(((_a2 = collection == null ? void 0 : collection.modes.find((m) => m.modeId === modeId)) == null ? void 0 : _a2.name) || "", ["Light", "Dark"]);
          return ["Light", "Dark"].includes(theme) ? { collection: collection == null ? void 0 : collection.name, theme } : void 0;
        } catch (e) {
          return void 0;
        }
      }));
      const componentModes = modes.filter((m) => (m == null ? void 0 : m.collection) === "Components");
      const candidates = componentModes.length ? componentModes : context.theme ? [] : modes.filter(Boolean);
      const themes = [...new Set(candidates.map((m) => m.theme))];
      if (themes.length === 1) context.theme = themes[0];
      else if (componentModes.length) context.theme = "";
    }
    return { status: context.component ? "selected" : "unsupported", name: selected.name, context };
  }
  function startThemes(api) {
    api.showUI(__html__, { width: 440, height: 760, title: "ALTA Style Inspector · AlphaTeams", themeColors: false });
    let request = 0, closed = false;
    const send = (message) => {
      if (!closed) api.ui.postMessage(message);
    };
    const refresh = async () => {
      const id = ++request;
      send({ type: "selection", selection: { status: "loading" } });
      try {
        const selection = await readSelection(api);
        if (!closed && id === request) send({ type: "selection", selection });
      } catch (e) {
        if (!closed && id === request) send({ type: "selection", selection: { status: "error", message: "Не удалось прочитать выбранный компонент" } });
      }
    };
    const changed = () => {
      void refresh();
    };
    let page = api.currentPage;
    const watchPage = () => {
      try {
        page.on("nodechange", changed);
      } catch (error) {
        console.warn("[AlphaTeams] Page change listener unavailable", error);
      }
    };
    watchPage();
    const pageChanged = () => {
      try {
        page.off("nodechange", changed);
      } catch (e) {
      }
      page = api.currentPage;
      watchPage();
      changed();
    };
    api.ui.onmessage = (msg) => {
      if (msg && typeof msg === "object" && msg.type === "ready") changed();
    };
    api.on("selectionchange", changed);
    api.on("currentpagechange", pageChanged);
    api.on("close", () => {
      closed = true;
      ++request;
      api.off("selectionchange", changed);
      api.off("currentpagechange", pageChanged);
      page.off("nodechange", changed);
    });
  }
  startThemes(figma);
})();

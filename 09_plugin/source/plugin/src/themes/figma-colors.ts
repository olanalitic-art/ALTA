import type {BrushRow, ButtonContext} from './types';

const fieldRoles: Record<string, string> = {
  Background: 'Background', Border: 'BorderBrush', Content: 'Foreground',
};
const roles: Record<string, Record<string, string>> = {
  Button: fieldRoles,
  TextBox: fieldRoles,
  ComboBox: fieldRoles,
  CheckBox: {
    Background: 'NormalRectangle.Background', Border: 'NormalRectangle.BorderBrush',
    Symbol: 'CheckGlyph.Stroke',
  },
  RadioButton: {
    Background: 'InnerEllipse.Fill', Border: 'InnerEllipse.Stroke',
    BorderIn: 'InnerEllipse.Stroke', Circle: 'CheckEllipse.Fill',
  },
  ToggleButton: {
    Background: 'Background', Circle: 'Knob.Background', CircleBorder: 'Knob.BorderBrush',
  },
  ProgressBar: { Background: 'Background', Accent: 'Foreground' },
  DropdownOpen: { Background: 'Background' },
};

function roleForVariable(component: string, name: string, context: ButtonContext): string | undefined {
  const [family, part, nested] = name.split('/');
  const families: Record<string, string> = {
    Button: 'Buttons', TextBox: 'Input', ComboBox: 'Dropdown', CheckBox: 'Checkbox',
    RadioButton: 'Radio', ToggleButton: 'Toggle', ProgressBar: 'LineLoader', DropdownOpen: 'DropdownOpen',
  };
  if (families[component] !== family) return;
  if (component === 'Button') {
    if (part !== context.variant) return;
    return fieldRoles[nested];
  }
  if (component === 'RadioButton' || component === 'CheckBox') {
    if (part !== context.checked) return;
    if (component === 'RadioButton' && part === 'Checked' && nested === 'Border' && context.state === 'Focused') {
      return 'ExtraEllipse.Stroke';
    }
    return roles[component][nested];
  }
  return roles[component][part];
}

function hex(color: RGB): string {
  return '#' + [color.r, color.g, color.b].map(channel =>
    Math.round(channel * 255).toString(16).padStart(2, '0')
  ).join('').toUpperCase();
}

/** Compare only a visible, unambiguous paint for the selected component and mode. */
export async function readFigmaColors(api: PluginAPI, selected: SceneNode, context: ButtonContext) {
  const component = context.component || context.names?.map(name => name.split('/').pop())
    .map(name => name === 'Dropdown' ? 'ComboBox' : name).find(name => name && roles[name]);
  if (!component || !roles[component] || !['Light', 'Dark'].includes(context.theme)) return;
  const componentRoles = roles[component];
  const colors = new Map<string, Set<string>>();
  const pending: Promise<void>[] = [];
  const variables = new Map<string, Promise<Variable | null>>();
  async function collect(node: SceneNode, paint: SolidPaint, stroke: boolean) {
    const id = paint.boundVariables?.color?.id;
    let property: string | undefined;
    let color = paint.color;
    if (id) {
      if (!variables.has(id)) variables.set(id, api.variables.getVariableByIdAsync(id));
      const variable = await variables.get(id);
      if (!variable) return;
      property = roleForVariable(component!, variable.name, context);
      if (!property) return;
      const resolved = variable.resolveForConsumer(node);
      if (resolved.resolvedType !== 'COLOR' || typeof resolved.value !== 'object' || !('r' in resolved.value)) return;
      if ('a' in resolved.value && resolved.value.a !== 1) return;
      color = resolved.value;
    } else if (node === selected || (component === 'CheckBox' && node.name === 'Checkbox')) {
      property = componentRoles[stroke ? 'Border' : 'Background'];
    }
    if (!property) return;
    const values = colors.get(property) ?? new Set<string>();
    values.add(hex(color));
    colors.set(property, values);
  }
  function visit(node: SceneNode) {
    if (node.visible === false || ('opacity' in node && node.opacity !== 1)) return;
    for (const key of ['fills', 'strokes'] as const) {
      if (!(key in node)) continue;
      const paints = key === 'fills' && 'fills' in node ? node.fills : 'strokes' in node ? node.strokes : undefined;
      if (!Array.isArray(paints)) continue;
      const visible = paints.filter(p => p.visible !== false && p.opacity !== 0);
      if (visible.length !== 1 || visible[0].type !== 'SOLID' || (visible[0].opacity ?? 1) !== 1) continue;
      if (key === 'strokes' && 'strokeWeight' in node && node.strokeWeight === 0) continue;
      pending.push(collect(node, visible[0], key === 'strokes'));
    }
    if ('children' in node) node.children.forEach(visit);
  }
  visit(selected);
  await Promise.allSettled(pending);
  return Object.fromEntries([...colors].filter(([, values]) => values.size === 1)
    .map(([property, values]) => [property, [...values][0]]));
}

export function colorDifference(brush: BrushRow, colors?: Record<string, string>): string | undefined {
  const actual = colors?.[brush.property];
  const expected = brush.color?.toUpperCase();
  if (!actual || !/^#[0-9A-F]{6}$/.test(actual) || !expected || !/^#[0-9A-F]{6}$/.test(expected)) return;
  if (brush.opacity && Number(brush.opacity) !== 1) return;
  return actual !== expected ? actual : undefined;
}

// Figma Plugin API code (code PRD D3): read-only export of EDS Foundations
// (file gkmwNoERrsL3z1OEGu7mY6): every variable in every mode, the text
// styles and the effect styles, in a compact form.
//
// Run on request by the agent through the Figma MCP `use_figma` tool (or
// paste into a plugin console); it returns an object. Save that as
// tokens/.figma-export.json (gitignored), then run `npm run tokens`.
// The Variables REST API needs Figma Enterprise, so there is no CLI route.
//
// Format:
//   collections: [{ name, modes: [..], default }]
//   vars: [collection, name, type (C|F|S|B), code syntax, { mode: value }]
//     value: '#rrggbb[aa]', a number, a string, '@Name' (alias) or
//            '@Name 40%' (alias plus opacity)
//   text: [name, family, style, size, lineHeight, letterSpacing, case, decoration]
//   effects: [name, [[x, y, blur, spread, color], ...]]
/* eslint-disable no-undef */
const collections = await figma.variables.getLocalVariableCollectionsAsync();
const byId = {};
for (const v of await figma.variables.getLocalVariablesAsync()) byId[v.id] = v;

const hex = (c) => {
  const h = (x) =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, '0');
  return '#' + h(c.r) + h(c.g) + h(c.b) + (c.a !== undefined && c.a < 1 ? h(c.a) : '');
};
const alias = (a) => '@' + (byId[a.id] ? byId[a.id].name : a.id);
const value = (x) => {
  if (x && x.type === 'VARIABLE_ALIAS') return alias(x);
  // A colour variable can hold an alias plus an opacity (Surface/ModalOverlay)
  if (x && x.color && x.color.type === 'VARIABLE_ALIAS') return `${alias(x.color)} ${x.opacity}%`;
  if (x && typeof x === 'object' && 'r' in x) return hex(x);
  if (typeof x === 'number') return Math.round(x * 10000) / 10000;
  return x;
};

const out = { source: 'EDS Foundations gkmwNoERrsL3z1OEGu7mY6', collections: [], vars: [] };
for (const c of collections) {
  out.collections.push({
    name: c.name,
    modes: c.modes.map((m) => m.name),
    default: c.modes.find((m) => m.modeId === c.defaultModeId).name
  });
  for (const id of c.variableIds) {
    const v = byId[id];
    if (!v) continue;
    const modes = {};
    for (const m of c.modes) modes[m.name] = value(v.valuesByMode[m.modeId]);
    out.vars.push([c.name, v.name, v.resolvedType[0], v.codeSyntax?.WEB ?? '', modes]);
  }
}

const bound = (s, key) => (s.boundVariables?.[key] ? alias(s.boundVariables[key]) : null);
out.text = (await figma.getLocalTextStylesAsync()).map((s) => [
  s.name,
  bound(s, 'fontFamily') ?? s.fontName.family,
  s.fontName.style,
  bound(s, 'fontSize') ?? s.fontSize,
  s.lineHeight.unit === 'AUTO'
    ? 'auto'
    : s.lineHeight.value + (s.lineHeight.unit === 'PERCENT' ? '%' : 'px'),
  String(s.letterSpacing.value) + (s.letterSpacing.value ? (s.letterSpacing.unit === 'PERCENT' ? '%' : 'px') : ''),
  s.textCase,
  s.textDecoration
]);

out.effects = (await figma.getLocalEffectStylesAsync()).map((s) => [
  s.name,
  s.effects
    .filter((e) => e.type === 'DROP_SHADOW')
    .map((e) => [
      e.offset.x,
      e.offset.y,
      e.radius,
      e.spread ?? 0,
      e.boundVariables?.color ? alias(e.boundVariables.color) : hex(e.color)
    ])
]);

return out;

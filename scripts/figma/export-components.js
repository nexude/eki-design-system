// Figma Plugin API code (#97): read-only export of the components in
// EDS Components and their status, from the first line of each
// description ("Status: Draft | Beta | Stable | Deprecated").
//
// Run on request by the agent through the Figma MCP `use_figma` tool (or
// paste into a plugin console) in EDS Components; it returns an object.
// Save that as docs/.figma-components.json (gitignored), then run
// `npm run components:status`.
//
// Lists every public component set and standalone component (names not
// starting with "."), deprecated ones included. Pages that hold no library
// components are skipped. Names and pages only: no keys or node IDs.
//
// Format:
//   components: [{ name, page, statusLine }]
//     statusLine: the description's first line, as written ('' when empty)
/* eslint-disable no-undef */
const SKIP_PAGES = new Set([
  'EDS Overview',
  'Conventions',
  'Documentation',
  'Graphic Elements',
  'Placeholders',
  'Icons',
  'Navigation Pattern'
]);

const decode = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

const components = [];
for (const page of figma.root.children) {
  const pageName = page.name.trim();
  if (SKIP_PAGES.has(pageName) || /^-+$/.test(pageName)) continue;
  await page.loadAsync();
  for (const node of page.findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] })) {
    // Variants belong to their set
    if (node.type === 'COMPONENT' && node.parent.type === 'COMPONENT_SET') continue;
    if (node.name.startsWith('.')) continue;
    components.push({
      name: node.name,
      page: pageName,
      statusLine: decode((node.description || '').split('\n')[0].trim())
    });
  }
}

return { components };

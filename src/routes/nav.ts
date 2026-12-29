// The demo site's navigation (code SideNavigation plan C10): one entry per
// demo page, grouped as the Figma pages are. The layout renders it with
// SideNavigation; the current page comes from the URL.
export type DemoPage = { label: string; path: string };
export type DemoSection = { legend: string; pages: DemoPage[] };

export const demoNav: DemoSection[] = [
  {
    legend: 'Foundations',
    pages: [
      { label: 'Tokens', path: '/tokens' },
      { label: 'Icons', path: '/icons' },
      { label: 'Icon', path: '/icons/demo' }
    ]
  },
  {
    legend: 'Actions',
    pages: [
      { label: 'Button', path: '/button' },
      { label: 'Tag', path: '/tag' }
    ]
  },
  {
    legend: 'Selection',
    pages: [
      { label: 'Checkbox', path: '/checkbox' },
      { label: 'Switch', path: '/switch' }
    ]
  },
  {
    legend: 'Lists and containers',
    pages: [
      { label: 'ListItem', path: '/list-item' },
      { label: 'Card', path: '/card' },
      { label: 'Panel', path: '/panel' },
      { label: 'Accordion', path: '/accordion' },
      { label: 'Table', path: '/table' }
    ]
  },
  {
    legend: 'Inputs',
    pages: [
      { label: 'Inputs', path: '/inputs' },
      { label: 'Select', path: '/select' },
      { label: 'Date', path: '/date' },
      { label: 'FileInput', path: '/file-input' },
      { label: 'RatingInput', path: '/rating' }
    ]
  },
  {
    legend: 'Overlays',
    pages: [
      { label: 'Menu', path: '/menu' },
      { label: 'Dialog', path: '/dialog' },
      { label: 'Drawer', path: '/drawer' },
      { label: 'CommandPalette', path: '/command-palette' },
      { label: 'Tooltip', path: '/tooltip' }
    ]
  },
  {
    legend: 'Feedback',
    pages: [
      { label: 'Notification', path: '/notification' },
      { label: 'Loading', path: '/loading' }
    ]
  },
  {
    legend: 'Navigation',
    pages: [
      { label: 'SideNavigation', path: '/side-navigation' },
      { label: 'Tabs', path: '/tabs' },
      { label: 'Pagination', path: '/pagination' }
    ]
  },
  { legend: 'Utilities', pages: [{ label: 'Scrollbar', path: '/scrollbar' }] }
];

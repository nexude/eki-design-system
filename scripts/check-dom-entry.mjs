// Loads the BUILT '@nexude/eds/dom' (dist/dom.js) in plain Node, with no
// Svelte plugin, and shows a toast (#60). Run after `npm run package`; CI
// does. tests/dom-entry.test.ts checks the source graph; this checks the
// package that ships.
import { toast, dismissToast, iconElement } from '../dist/dom.js';

if (typeof iconElement !== 'function') throw new Error('iconElement is missing');
const id = toast({ text: 'Saved', status: 'success' });
if (typeof id !== 'string' || !id) throw new Error(`toast() returned ${JSON.stringify(id)}`);
dismissToast(id);
console.log(`@nexude/eds/dom: loaded without Svelte's plugin; toast() returned ${id}`);
process.exit(0);

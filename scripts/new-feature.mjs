#!/usr/bin/env node
// Scaffolds a feature in this repo's by-type layout:
//   npm run new-feature -- <kebab-name> [collection]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const [name, collectionArg] = process.argv.slice(2);
if (!name || !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name)) {
  console.error('Usage: npm run new-feature -- <kebab-name> [collection]');
  process.exit(1);
}
const camel = name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const Pascal = camel[0].toUpperCase() + camel.slice(1);
const title = name.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const collection = collectionArg ?? camel;
if (!/^[a-zA-Z][a-zA-Z0-9]*$/.test(collection)) {
  console.error('The collection name must be camelCase letters and digits.');
  process.exit(1);
}

const files = {
  [`src/utils/${camel}.ts`]: `// Pure ${name} logic: no React, no Firebase.

// TODO: replace with the functions named in .pipeline/spec.md
export function count${Pascal}(items: { id: string }[]): number {
  return items.length
}
`,
  [`src/utils/${camel}.test.ts`]: `import { expect, it } from 'vitest'
import { count${Pascal} } from './${camel}'

// TODO: replace with the spec's named cases
it('counts items', () => expect(count${Pascal}([{ id: 'a' }])).toBe(1))
`,
  [`src/services/${camel}Service.ts`]: `import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from './firebase'

// Subscribe to a household's ${name}. Returns the unsubscribe function.
export function watch${Pascal}(
  householdId: string,
  onItems: (items: { id: string }[]) => void,
  onError: (error: Error) => void
): () => void {
  const q = query(collection(db, '${collection}'), where('householdId', '==', householdId))
  return onSnapshot(q, (snap) => onItems(snap.docs.map((d) => ({ id: d.id }))), onError)
}
`,
  [`src/store/${camel}Slice.ts`]: `import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

interface ${Pascal}State {
  items: { id: string }[]
  loading: boolean
  error: string | null
}

const initialState: ${Pascal}State = { items: [], loading: true, error: null }

const ${camel}Slice = createSlice({
  name: '${camel}',
  initialState,
  reducers: {
    set${Pascal}: (state, action: PayloadAction<{ id: string }[]>) => {
      state.items = action.payload
      state.loading = false
      state.error = null
    },
    set${Pascal}Error: (state, action: PayloadAction<string>) => {
      state.error = action.payload
      state.loading = false
    },
  },
})

export const { set${Pascal}, set${Pascal}Error } = ${camel}Slice.actions
export default ${camel}Slice.reducer
`,
  [`src/pages/${Pascal}Page.tsx`]: `// TODO: build to the approved mockup in .pipeline/mockup/
export default function ${Pascal}Page() {
  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">${title}</h2>
    </div>
  )
}
`,
};

const taken = Object.keys(files).filter((f) => existsSync(f));
if (taken.length) {
  console.error(`Refusing to overwrite: ${taken.join(', ')}`);
  process.exit(1);
}
const STORE = 'src/store/index.ts';
const store = readFileSync(STORE, 'utf8');
const lastImport = store.match(/import \w+Reducer from '[^']+';?\n(?!import \w+Reducer)/);
const reducerEnd = store.match(/reducer: \{\n(?: {4}\w+: \w+,\n)+/);
if (!lastImport || !reducerEnd || new RegExp(`\\b${camel}:`).test(reducerEnd[0])) {
  console.error(`Cannot register '${camel}' in ${STORE}: the name is taken or the file changed shape.`);
  process.exit(1);
}
for (const [path, content] of Object.entries(files)) writeFileSync(path, content);
writeFileSync(
  STORE,
  store
    .replace(lastImport[0], () => `${lastImport[0]}import ${camel}Reducer from './${camel}Slice';\n`)
    .replace(reducerEnd[0], () => `${reducerEnd[0]}    ${camel}: ${camel}Reducer,\n`),
);
execFileSync('node', ['scripts/codemap.mjs'], { stdio: 'inherit' });

console.log(`Created:\n  ${Object.keys(files).join('\n  ')}\nRegistered '${camel}' in ${STORE}.`);
console.log(`Still to do: add the route in src/App.tsx${readFileSync('firestore.rules', 'utf8').includes(`match /${collection}/`) ? '' : `; add '${collection}' to firestore.rules with rule tests`}.`);

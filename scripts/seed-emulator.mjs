#!/usr/bin/env node
// Resets the LOCAL emulator and fills it with made-up sample data.
// Run `npm run emu` first, then `npm run seed:emu`. Only talks to 127.0.0.1.
// (`npm run seed` is different: it overwrites the live recipe library.)
import { libraryRecipes } from '../src/data/libraryRecipes.js';

const PROJECT = 'demo-sharedplate';
const AUTH = 'http://127.0.0.1:9099';
const STORE = 'http://127.0.0.1:8080';
const DOCS = `projects/${PROJECT}/databases/(default)/documents`;

const call = async (method, url, body) => {
  const res = await fetch(url, {
    method,
    headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${url} → ${res.status} ${await res.text()}`);
};

// Plain JS value → Firestore REST value.
const encode = (v) => {
  if (v === null || v === undefined) return { nullValue: null };
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(encode) } };
  if (typeof v === 'object') return { mapValue: { fields: fields(v) } };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  return { stringValue: v };
};
const fields = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, encode(v)]));

const now = new Date();
const day = (offset) => {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const people = [
  { uid: 'alex', email: 'alex@example.com', displayName: 'Alex Sample', role: 'owner' },
  { uid: 'sam', email: 'sam@example.com', displayName: 'Sam Sample', role: 'member' },
];
const householdId = 'sample-household';
const stamp = { createdAt: now, updatedAt: now };
const recipe = (title, createdBy, rest) => ({
  title, createdBy, householdId, notes: '', category: 'dinner', isFavorite: false, copiedFromLibrary: null, ...stamp, ...rest,
});

const docs = {
  [`households/${householdId}`]: {
    name: 'Sample Kitchen',
    createdBy: 'alex',
    createdAt: now,
    memberUids: people.map((p) => p.uid),
    members: people.map((p) => ({ ...p, permission: 'full', joinedAt: now })),
  },
  'sharedRecipes/lentil-soup': recipe('Red Lentil Soup', 'alex', {
    ingredients: '1 1/2 cups red lentils\n1 onion, diced\n4 cups vegetable stock\n½ tsp cumin',
    steps: 'Soften the onion\nAdd lentils, cumin and stock\nSimmer 20 minutes',
    servings: 4, prepTime: 10, cookTime: 25, difficulty: 'easy', isFavorite: true,
  }),
  'sharedRecipes/peanut-noodles': recipe('Peanut Noodles', 'sam', {
    ingredients: '200 g noodles\n3 tbsp peanut butter\n2 tbsp soy sauce\n1 lime',
    steps: 'Cook the noodles\nWhisk the sauce\nToss together',
    servings: 2, prepTime: 5, cookTime: 10, difficulty: 'easy',
  }),
  'sharedRecipes/mushroom-lasagna': recipe('Slow-Baked Mushroom and Spinach Lasagna', 'alex', {
    ingredients: '12 lasagna sheets\n500 g mushrooms\n300 g spinach\n2 cups milk\n1 cup mozzarella',
    steps: 'Cook the mushrooms\nMake the white sauce\nLayer\nBake 45 minutes\nRest 10 minutes',
    servings: 6, prepTime: 40, cookTime: 60, difficulty: 'hard',
  }),
  'sharedRecipes/banana-muffins': recipe('Banana Oat Muffins', 'alex', {
    ingredients: '2 ripe bananas\n1 cup oats\n2 eggs\n1/2 cup brown sugar',
    steps: 'Mash the bananas\nMix\nBake 20 minutes',
    servings: 6, prepTime: 10, cookTime: 20, difficulty: 'easy', category: 'breakfast',
  }),
  [`restrictions/${householdId}_household`]: { householdId, userId: null, ingredients: ['sugar'], updatedAt: now },
  [`restrictions/${householdId}_alex`]: { householdId, userId: 'alex', ingredients: ['banana'], updatedAt: now },
  // A filter from before there were restriction lists
  'dietaryFilters/nut-free': { name: 'Nut-free', blockedIngredients: ['peanut', 'almond'], householdId, createdBy: 'sam', ...stamp },
  'recipeCategories/weeknight': { name: 'Weeknight', householdId, createdBy: 'alex', createdAt: now },
};
const shopping = [['Red lentils', '500 g', 'pantry', false], ['Spinach', '1 bag', 'produce', false], ['Milk', '2 L', 'dairy', true]];
shopping.forEach(([name, quantity, category, isChecked], i) => {
  docs[`shoppingItems/item-${i}`] = { name, quantity, category, isChecked, isFavorite: i === 2, addedBy: 'alex', addedByName: 'Alex Sample', householdId, ...stamp };
});
// Tonight's is for everyone; tomorrow's is from before meals had an owner, so it is Sam's, who added it
const meals = [['lentil-soup', 'Red Lentil Soup', 0, { addedBy: 'alex', forUserId: null }], ['peanut-noodles', 'Peanut Noodles', 1, { addedBy: 'sam' }]];
meals.forEach(([recipeId, recipeTitle, offset, who]) => {
  docs[`mealPlanItems/meal-${offset}`] = { recipeId, recipeTitle, date: day(offset), mealSlot: 'dinner', householdId, ...who, createdAt: now };
});
people.forEach((p) => {
  docs[`allowedUsers/${p.email}`] = { email: p.email, displayName: p.displayName, uid: p.uid, createdAt: now };
  docs[`userDietaryPreferences/${householdId}_${p.uid}`] = { activeDietaryFilterId: p.uid === 'sam' ? 'nut-free' : null, householdId, userId: p.uid, updatedAt: now };
});
libraryRecipes.forEach((r, i) => {
  docs[`libraryRecipes/library-${i}`] = r;
});

try {
  await call('DELETE', `${AUTH}/emulator/v1/projects/${PROJECT}/accounts`);
  await call('DELETE', `${STORE}/emulator/v1/${DOCS}`);
  for (const { uid, email, displayName } of people) {
    await call('POST', `${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts`, { localId: uid, email, displayName, password: 'password' });
  }
  const writes = Object.entries(docs).map(([path, data]) => ({ update: { name: `${DOCS}/${path}`, fields: fields(data) } }));
  for (let i = 0; i < writes.length; i += 400) {
    await call('POST', `${STORE}/v1/${DOCS}:commit`, { writes: writes.slice(i, i + 400) });
  }
  console.log(`Seeded ${writes.length} documents. Sign in as alex@example.com or sam@example.com, password "password".`);
} catch (e) {
  console.error(e.cause?.code === 'ECONNREFUSED' ? 'Emulator is not running — start it with: npm run emu' : e.message);
  process.exit(1);
}

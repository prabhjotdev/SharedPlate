// What a word on someone's list covers besides the word itself. Used by restrictions.ts.
// Names are lower case, without accents, singular where they have a plural.

const CHEESES = [
  'asiago', 'bocconcini', 'boursin', 'brie', 'burrata', 'camembert', 'cheddar', 'colby', 'cotija', 'edam', 'emmental',
  'emmentaler', 'feta', 'fontina', 'gorgonzola', 'gouda', 'grana padano', 'gruyere', 'halloumi', 'havarti', 'manchego',
  'mascarpone', 'monterey jack', 'mozzarella', 'neufchatel', 'paneer', 'parm', 'parmesan', 'parmigiano', 'pecorino',
  'pepper jack', 'provolone', 'queso', 'ricotta', 'roquefort', 'stilton', 'taleggio',
  // Made with cheese
  'alfredo', 'pesto',
]
const FISH = [
  'anchovy', 'anchovies', 'barramundi', 'bass', 'branzino', 'caviar', 'cod', 'eel', 'flounder', 'grouper', 'haddock',
  'halibut', 'herring', 'kipper', 'mackerel', 'mahi', 'perch', 'pollock', 'roe', 'salmon', 'sardine', 'snapper', 'tilapia',
  'trout', 'tuna', 'turbot',
  // Made with anchovies
  'caesar dressing', 'worcestershire',
]
const SHELLFISH = [
  'abalone', 'calamari', 'clam', 'cockle', 'conch', 'crab', 'crabmeat', 'crawfish', 'crayfish', 'langoustine', 'lobster',
  'mussel', 'octopus', 'oyster', 'prawn', 'scallop', 'scampi', 'shrimp', 'squid',
]
const NUTS = [
  'almond', 'cashew', 'chestnut', 'frangipane', 'hazelnut', 'macadamia', 'marzipan', 'nutella', 'pecan', 'pesto', 'pine nut',
  'pistachio', 'praline', 'walnut',
]
const PASTA = [
  'angel hair', 'bucatini', 'cavatappi', 'farfalle', 'fettuccine', 'fusilli', 'lasagna', 'lasagne', 'linguine', 'macaroni',
  'orecchiette', 'orzo', 'pappardelle', 'penne', 'ravioli', 'rigatoni', 'spaghetti', 'tagliatelle', 'tortellini',
  'vermicelli', 'ziti',
]
const PORK = [
  'bacon', 'chorizo', 'gelatin', 'gelatine', 'guanciale', 'ham', 'lard', 'pancetta', 'pepperoni', 'prosciutto', 'salami',
  'sausage',
]
const POULTRY = ['chicken', 'duck', 'goose', 'hen', 'quail', 'turkey']

/** Foods that count as the ingredient without saying so. Matched as whole words: "edam" is not "edamame". */
const KINDS: Record<string, string[]> = {
  cheese: CHEESES,
  dairy: [
    ...CHEESES, 'butter', 'buttermilk', 'casein', 'cheese', 'chocolate', 'cream', 'crema', 'creme', 'curd',
    'custard', 'dulce de leche', 'ghee', 'half and half', 'half-and-half', 'kefir', 'milk', 'ranch', 'tzatziki', 'whey', 'yoghurt', 'yogurt',
  ],
  egg: ['aioli', 'mayo', 'mayonnaise', 'meringue'],
  fish: FISH,
  gluten: [
    ...PASTA, 'bagel', 'baguette', 'barley', 'beer', 'bread', 'breadcrumb', 'brioche', 'bulgur', 'bun', 'ciabatta',
    'couscous', 'cracker', 'croissant', 'crouton', 'farro', 'filo', 'flour', 'hoisin', 'malt', 'naan', 'noodle', 'panko',
    'pasta', 'pastry', 'phyllo', 'pita', 'roti', 'rye', 'seitan', 'semolina', 'sourdough', 'soy sauce', 'spelt', 'teriyaki',
    'toast', 'tortilla', 'wheat', 'wonton',
  ],
  meat: [
    ...PORK, ...POULTRY, 'beef', 'bison', 'bratwurst', 'brisket', 'goat', 'hot dog', 'lamb', 'mutton', 'pastrami', 'pork',
    'rabbit', 'ribeye', 'sirloin', 'steak', 'veal', 'venison',
  ],
  nut: NUTS,
  pasta: PASTA,
  pork: PORK,
  poultry: POULTRY,
  seafood: [...FISH, ...SHELLFISH, 'fish', 'shellfish'],
  shellfish: SHELLFISH,
  soy: ['edamame', 'miso', 'tamari', 'tempeh', 'teriyaki', 'tofu'],
  'tree nut': NUTS,
}

/** Finds any of the foods, singular or plural. */
export const KINDS_PATTERN: Record<string, RegExp> = Object.fromEntries(
  Object.entries(KINDS).map(([group, foods]) => [group, new RegExp(`(?<![a-z])(${foods.join('|')})(e?s)?(?![a-z])`)])
)

const GOAT_DAIRY = "goat('s|’s|s)?[ -](cheese|milk)"
const PLANT_STEAK = '(cauliflower|cabbage|tofu|tuna|salmon|swordfish)[ -]steaks?'

/** Words that contain a listed name but are something else. They must be on one line to count. */
export const LOOKALIKES: Record<string, RegExp> = {
  butter: /butter(head)?[ -]lettuce|butternut/g,
  dairy: new RegExp(
    [
      '(almond|cashew|coconut|hemp|oat|rice|soy)[ -](milk|cream|yogurt|yoghurt)(?![a-z])',
      '(almond|apple|cashew|cocoa|nut|peanut|seed|sunflower)[ -]butter(?![a-z])',
      'butter(head)?[ -]lettuce', 'butter[ -]beans?', 'bean curd', 'cream of tartar',
    ].join('|'),
    'g'
  ),
  gluten: new RegExp(
    [
      '(almond|buckwheat|cassava|chick[ -]?pea|coconut|corn|gram|millet|potato|quinoa|rice|sorghum|tapioca|teff)[ -]flour(?![a-z])',
      '(corn)[ -]tortillas?(?![a-z])', '(glass|rice|soba|zucchini)[ -](noodles?|vermicelli)(?![a-z])', 'spaghetti squash',
    ].join('|'),
    'g'
  ),
  juice: /juiced(?![a-z])/g,
  meat: new RegExp(`${GOAT_DAIRY}|${PLANT_STEAK}`, 'g'),
  nut: /nutmeg|nutrition[a-z]*|butternut|water chestnuts?/g,
  pasta: /spaghetti squash/g,
  pea: /chick[ -]?peas?(?![a-z])/g,
  pork: /(beef|chicken|turkey)[ -](bacon|chorizo|ham|pepperoni|salami|sausages?)(?![a-z])/g,
  seafood: /oyster mushrooms?/g,
  shellfish: /oyster mushrooms?/g,
  'tree nut': /water chestnuts?/g,
}

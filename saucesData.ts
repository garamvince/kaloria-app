export type SauceIngredientItem = {
  name: string;
  amount: string;
};

export type SauceRecipe = {
  id: string;
  name: string;
  style: string;
  emoji: string;
  prepMinutes: number;
  caloriesPer100g: number;
  protein: number;
  carbs: number;
  sugar: number;
  fat: number;
  ingredients: string[];
  ingredientsDetailed: SauceIngredientItem[];
  instructions: string[];
  pairsWith: string;
};

const RAW_SAUCES: Array<
  Omit<SauceRecipe, 'prepMinutes' | 'ingredientsDetailed' | 'instructions'>
> = [
  { id: 's1', name: 'Házi BBQ szósz', style: 'Amerikai', emoji: '🍖', caloriesPer100g: 170, protein: 1, carbs: 38, sugar: 28, fat: 1, ingredients: ['Paradicsom', 'Méz', 'Fokhagyma', 'Hagyma'], pairsWith: 'Tépett csirke, borda' },
  { id: 's2', name: 'Fokhagymás joghurtos öntet', style: 'Mediterrán', emoji: '🧄', caloriesPer100g: 95, protein: 7, carbs: 6, sugar: 5, fat: 5, ingredients: ['Joghurt', 'Fokhagyma'], pairsWith: 'Gyros, sült húsok' },
  { id: 's3', name: 'Házi Teriyaki máz', style: 'Japán', emoji: '🥢', caloriesPer100g: 185, protein: 4, carbs: 36, sugar: 26, fat: 1, ingredients: ['Szójaszósz', 'Méz', 'Fokhagyma'], pairsWith: 'Lazac, csirke, rizs' },
  { id: 's4', name: 'Krémes gombamártás', style: 'Magyar', emoji: '🍄', caloriesPer100g: 160, protein: 4, carbs: 7, sugar: 3, fat: 13, ingredients: ['Gomba', 'Tejszín', 'Hagyma', 'Fokhagyma'], pairsWith: 'Sertésszelet, tészta' },
  { id: 's5', name: 'Marinara paradicsomszósz', style: 'Olasz', emoji: '🍅', caloriesPer100g: 75, protein: 2, carbs: 11, sugar: 7, fat: 3, ingredients: ['Paradicsom', 'Fokhagyma', 'Hagyma'], pairsWith: 'Spagetti, húsgolyó' },
  { id: 's6', name: 'Sajtos Cheddar szósz', style: 'Amerikai', emoji: '🧀', caloriesPer100g: 240, protein: 10, carbs: 8, sugar: 3, fat: 19, ingredients: ['Sajt', 'Tejszín'], pairsWith: 'Mac & Cheese, burgonya' },
  { id: 's7', name: 'Mézes-mustáros öntet', style: 'Fitt', emoji: '🍯', caloriesPer100g: 190, protein: 1, carbs: 24, sugar: 19, fat: 10, ingredients: ['Méz', 'Joghurt'], pairsWith: 'Csirkemell, saláta' },
  { id: 's8', name: 'Szezámos-szójás wok szósz', style: 'Ázsiai', emoji: '🥡', caloriesPer100g: 145, protein: 4, carbs: 16, sugar: 10, fat: 7, ingredients: ['Szójaszósz', 'Fokhagyma', 'Méz'], pairsWith: 'Tészta, marha' },
  { id: 's9', name: 'Paprikás tejfölös mártás', style: 'Magyar', emoji: '🫑', caloriesPer100g: 155, protein: 4, carbs: 6, sugar: 4, fat: 13, ingredients: ['Joghurt', 'Paprika', 'Hagyma'], pairsWith: 'Paprikás, nokedli' },
  { id: 's10', name: 'Alfredo parmezánszósz', style: 'Olasz', emoji: '🍝', caloriesPer100g: 260, protein: 9, carbs: 6, sugar: 2, fat: 23, ingredients: ['Tejszín', 'Sajt', 'Fokhagyma'], pairsWith: 'Fettuccine, csirke' },
];

const SAUCE_AMOUNTS: Record<string, string> = {
  Paradicsom: '200 g passata',
  Méz: '2 ek',
  Fokhagyma: '2 gerezd',
  Hagyma: '0,5 fej',
  Joghurt: '150 g',
  Szójaszósz: '3 ek',
  Gomba: '120 g',
  Tejszín: '100 ml',
  Sajt: '80 g reszelve',
  Paprika: '1 tk őrölt',
};

export const INITIAL_SAUCES: SauceRecipe[] = RAW_SAUCES.map((s) => ({
  ...s,
  prepMinutes: 12,
  ingredientsDetailed: s.ingredients.map((name) => ({
    name,
    amount: SAUCE_AMOUNTS[name] ?? 'ízlés szerint',
  })),
  instructions: [
    'Aprítsd fel az aromás alapokat (hagyma, fokhagyma), és kis lángon futtasd meg.',
    'Add hozzá a fő szószelemeket és a fűszereket, majd kevergetve sűrítsd be 5–8 perc alatt.',
    'Húzd le a tűzről, hűtsd langyosra, és tálald a hús vagy tészta mellé.',
  ],
}));
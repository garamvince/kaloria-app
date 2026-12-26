export type RecipeIngredientItem = {
  name: string;
  amount: string;
};

export type Recipe = {
  id: string;
  name: string;
  cuisine: string;
  emoji: string;
  prepMinutes: number;
  servings: number;
  calories: number;
  protein: number;
  carbs: number;
  sugar: number;
  fat: number;
  ingredients: string[];
  ingredientsDetailed: RecipeIngredientItem[];
  instructions: string[];
};

export const ALL_INGREDIENTS = [
  'Csirkemell',
  'Marhahús',
  'Sertéshús',
  'Lazac',
  'Tonhal',
  'Tojás',
  'Tészta',
  'Rizs',
  'Burgonya',
  'Sajt',
  'Tejszín',
  'Paradicsom',
  'Szójaszósz',
  'Fokhagyma',
  'Hagyma',
  'Paprika',
  'Gomba',
  'Bacon',
  'Joghurt',
  'Méz',
];

const DEFAULT_AMOUNTS: Record<string, string> = {
  Csirkemell: '250 g',
  Marhahús: '220 g',
  Sertéshús: '220 g',
  Lazac: '200 g',
  Tonhal: '150 g',
  Tojás: '2 db',
  Tészta: '120 g',
  Rizs: '100 g',
  Burgonya: '300 g',
  Sajt: '60 g',
  Tejszín: '80 ml',
  Paradicsom: '150 g',
  Szójaszósz: '2 ek',
  Fokhagyma: '2 gerezd',
  Hagyma: '1 db',
  Paprika: '1 db',
  Gomba: '150 g',
  Bacon: '60 g',
  Joghurt: '100 g',
  Méz: '1 tk',
};

type RawRecipe = Omit<Recipe, 'prepMinutes' | 'servings' | 'ingredientsDetailed' | 'instructions'>;

const RAW_RECIPES: RawRecipe[] = [
  { id: 'r1', name: 'Csirkepaprikás nokedlivel', cuisine: 'Magyar', emoji: '🍲', calories: 620, protein: 46, carbs: 64, sugar: 6, fat: 19, ingredients: ['Csirkemell', 'Tészta', 'Hagyma', 'Paprika', 'Tejszín'] },
  { id: 'r2', name: 'Marhapörkölt tarhonyával', cuisine: 'Magyar', emoji: '🥩', calories: 680, protein: 48, carbs: 58, sugar: 5, fat: 26, ingredients: ['Marhahús', 'Tészta', 'Hagyma', 'Paprika', 'Paradicsom'] },
  { id: 'r3', name: 'Brassói aprópecsenye', cuisine: 'Magyar', emoji: '🥔', calories: 710, protein: 44, carbs: 56, sugar: 3, fat: 34, ingredients: ['Sertéshús', 'Burgonya', 'Fokhagyma', 'Paprika'] },
  { id: 'r4', name: 'Gulyásleves marhahúsból', cuisine: 'Magyar', emoji: '🥣', calories: 490, protein: 38, carbs: 36, sugar: 7, fat: 19, ingredients: ['Marhahús', 'Burgonya', 'Hagyma', 'Paprika', 'Paradicsom'] },
  { id: 'r5', name: 'Túrós csusza baconnel', cuisine: 'Magyar', emoji: '🧀', calories: 640, protein: 30, carbs: 66, sugar: 5, fat: 28, ingredients: ['Tészta', 'Bacon', 'Sajt', 'Joghurt'] },
  { id: 'r6', name: 'Bakonyi sertésszelet tésztával', cuisine: 'Magyar', emoji: '🍄', calories: 630, protein: 40, carbs: 58, sugar: 6, fat: 25, ingredients: ['Sertéshús', 'Gomba', 'Tészta', 'Tejszín', 'Hagyma'] },
  { id: 'r7', name: 'Rántott csirkemell rizzsel', cuisine: 'Magyar', emoji: '🍗', calories: 610, protein: 48, carbs: 62, sugar: 2, fat: 18, ingredients: ['Csirkemell', 'Tojás', 'Rizs'] },
  { id: 'r8', name: 'Tejszínes-gombás csirkemell rizzsel', cuisine: 'Magyar', emoji: '🍚', calories: 540, protein: 45, carbs: 50, sugar: 4, fat: 16, ingredients: ['Csirkemell', 'Gomba', 'Tejszín', 'Rizs', 'Fokhagyma'] },
  { id: 'r9', name: 'Lecsós szelet rizzsel', cuisine: 'Magyar', emoji: '🫑', calories: 530, protein: 41, carbs: 48, sugar: 9, fat: 18, ingredients: ['Sertéshús', 'Paprika', 'Paradicsom', 'Hagyma', 'Rizs'] },
  { id: 'r10', name: 'Sajtos-tejfölös csirkés tészta', cuisine: 'Magyar', emoji: '🍝', calories: 660, protein: 48, carbs: 64, sugar: 5, fat: 22, ingredients: ['Csirkemell', 'Tészta', 'Sajt', 'Joghurt', 'Fokhagyma'] },

  { id: 'r11', name: 'Spaghetti Bolognese', cuisine: 'Olasz', emoji: '🍝', calories: 650, protein: 42, carbs: 70, sugar: 9, fat: 20, ingredients: ['Marhahús', 'Tészta', 'Paradicsom', 'Hagyma', 'Fokhagyma', 'Sajt'] },
  { id: 'r12', name: 'Spaghetti Carbonara', cuisine: 'Olasz', emoji: '🥓', calories: 690, protein: 32, carbs: 66, sugar: 3, fat: 32, ingredients: ['Tészta', 'Bacon', 'Tojás', 'Sajt', 'Fokhagyma'] },
  { id: 'r13', name: 'Csirkés Alfredo tészta', cuisine: 'Olasz', emoji: '🧈', calories: 670, protein: 46, carbs: 62, sugar: 4, fat: 25, ingredients: ['Csirkemell', 'Tészta', 'Tejszín', 'Sajt', 'Fokhagyma'] },
  { id: 'r14', name: 'Lasagne Bolognese', cuisine: 'Olasz', emoji: '🥘', calories: 720, protein: 44, carbs: 64, sugar: 10, fat: 30, ingredients: ['Marhahús', 'Tészta', 'Paradicsom', 'Sajt', 'Tejszín'] },
  { id: 'r15', name: 'Fokhagymás-tejszínes lazacos penne', cuisine: 'Olasz', emoji: '🐟', calories: 660, protein: 38, carbs: 60, sugar: 4, fat: 28, ingredients: ['Lazac', 'Tészta', 'Tejszín', 'Fokhagyma'] },
  { id: 'r16', name: 'Gombás-csirkés rizottó', cuisine: 'Olasz', emoji: ' risotto'.trim(), calories: 560, protein: 38, carbs: 64, sugar: 3, fat: 16, ingredients: ['Csirkemell', 'Rizs', 'Gomba', 'Sajt', 'Hagyma'] },
  { id: 'r17', name: 'Tonhalas paradicsomos spagetti', cuisine: 'Olasz', emoji: '🍅', calories: 520, protein: 36, carbs: 68, sugar: 7, fat: 9, ingredients: ['Tonhal', 'Tészta', 'Paradicsom', 'Fokhagyma'] },
  { id: 'r18', name: 'Marhahúsgolyók paradicsomos tésztával', cuisine: 'Olasz', emoji: '🧆', calories: 630, protein: 42, carbs: 66, sugar: 9, fat: 21, ingredients: ['Marhahús', 'Tészta', 'Paradicsom', 'Tojás', 'Sajt'] },
  { id: 'r19', name: 'Sajtos-paradicsomos sült csirkemell', cuisine: 'Olasz', emoji: '🍗', calories: 470, protein: 52, carbs: 14, sugar: 6, fat: 22, ingredients: ['Csirkemell', 'Paradicsom', 'Sajt', 'Fokhagyma'] },
  { id: 'r20', name: 'Tejszínes-baconös csirkés spagetti', cuisine: 'Olasz', emoji: '🍝', calories: 690, protein: 44, carbs: 62, sugar: 4, fat: 28, ingredients: ['Csirkemell', 'Bacon', 'Tészta', 'Tejszín', 'Sajt'] },

  { id: 'r21', name: 'Teriyaki csirke rizzsel', cuisine: 'Japán', emoji: '🍱', calories: 560, protein: 44, carbs: 68, sugar: 14, fat: 10, ingredients: ['Csirkemell', 'Rizs', 'Szójaszósz', 'Méz', 'Fokhagyma'] },
  { id: 'r22', name: 'Teriyaki lazac párolt rizzsel', cuisine: 'Japán', emoji: '🍣', calories: 610, protein: 38, carbs: 62, sugar: 12, fat: 22, ingredients: ['Lazac', 'Rizs', 'Szójaszósz', 'Méz'] },
  { id: 'r23', name: 'Katsu csirke rizzsel', cuisine: 'Japán', emoji: '🍛', calories: 650, protein: 46, carbs: 70, sugar: 8, fat: 19, ingredients: ['Csirkemell', 'Tojás', 'Rizs', 'Szójaszósz'] },
  { id: 'r24', name: 'Gyudon marhahúsos rizstál', cuisine: 'Japán', emoji: '🥩', calories: 620, protein: 38, carbs: 68, sugar: 9, fat: 20, ingredients: ['Marhahús', 'Rizs', 'Hagyma', 'Szójaszósz', 'Tojás'] },
  { id: 'r25', name: 'Oyakodon csirkés-tojásos rizs', cuisine: 'Japán', emoji: '🥚', calories: 540, protein: 42, carbs: 64, sugar: 7, fat: 11, ingredients: ['Csirkemell', 'Tojás', 'Rizs', 'Hagyma', 'Szójaszósz'] },
  { id: 'r26', name: 'Yakisoba csirkés pirított tészta', cuisine: 'Japán', emoji: '🍜', calories: 580, protein: 40, carbs: 66, sugar: 10, fat: 16, ingredients: ['Csirkemell', 'Tészta', 'Szójaszósz', 'Hagyma', 'Paprika'] },
  { id: 'r27', name: 'Marhahúsos Udon tészta', cuisine: 'Japán', emoji: '🥢', calories: 600, protein: 38, carbs: 72, sugar: 8, fat: 16, ingredients: ['Marhahús', 'Tészta', 'Szójaszósz', 'Gomba', 'Hagyma'] },
  { id: 'r28', name: 'Shoyu Ramen tojással és csirkével', cuisine: 'Japán', emoji: '🍜', calories: 590, protein: 41, carbs: 64, sugar: 6, fat: 18, ingredients: ['Csirkemell', 'Tészta', 'Tojás', 'Szójaszósz', 'Gomba'] },
  { id: 'r29', name: 'Japán tojásos sült rizs', cuisine: 'Japán', emoji: '🍳', calories: 520, protein: 26, carbs: 64, sugar: 4, fat: 17, ingredients: ['Rizs', 'Tojás', 'Bacon', 'Szójaszósz', 'Hagyma'] },
  { id: 'r30', name: 'Lazacos poke bowl', cuisine: 'Japán', emoji: '🥗', calories: 570, protein: 36, carbs: 60, sugar: 7, fat: 20, ingredients: ['Lazac', 'Rizs', 'Szójaszósz', 'Paprika'] },

  { id: 'r31', name: 'Fish and Chips sütőben', cuisine: 'Angol', emoji: '🐟', calories: 610, protein: 34, carbs: 68, sugar: 3, fat: 22, ingredients: ['Lazac', 'Burgonya', 'Tojás'] },
  { id: 'r32', name: 'Shepherd’s Pie marhahússal', cuisine: 'Angol', emoji: '🥧', calories: 590, protein: 36, carbs: 50, sugar: 6, fat: 26, ingredients: ['Marhahús', 'Burgonya', 'Hagyma', 'Paradicsom'] },
  { id: 'r33', name: 'Full English reggeli tál', cuisine: 'Angol', emoji: '🥓', calories: 680, protein: 38, carbs: 34, sugar: 6, fat: 42, ingredients: ['Tojás', 'Bacon', 'Paradicsom', 'Gomba'] },
  { id: 'r34', name: 'Mac and Cheese baconnel', cuisine: 'Amerikai', emoji: '🧀', calories: 720, protein: 32, carbs: 66, sugar: 6, fat: 36, ingredients: ['Tészta', 'Sajt', 'Tejszín', 'Bacon'] },
  { id: 'r35', name: 'Tépett csirkemell BBQ rizzsel', cuisine: 'Amerikai', emoji: '🍖', calories: 550, protein: 48, carbs: 62, sugar: 14, fat: 10, ingredients: ['Csirkemell', 'Rizs', 'Méz', 'Paradicsom', 'Hagyma'] },
  { id: 'r36', name: 'Burger tál sült burgonyával', cuisine: 'Amerikai', emoji: '🍔', calories: 610, protein: 42, carbs: 44, sugar: 7, fat: 28, ingredients: ['Marhahús', 'Burgonya', 'Sajt', 'Hagyma', 'Paradicsom'] },
  { id: 'r37', name: 'Mézes-mustáros sült csirkemell', cuisine: 'Amerikai', emoji: '🍯', calories: 480, protein: 46, carbs: 32, sugar: 12, fat: 16, ingredients: ['Csirkemell', 'Méz', 'Burgonya', 'Fokhagyma'] },
  { id: 'r38', name: 'Cheeseburger tészta', cuisine: 'Amerikai', emoji: '🧀', calories: 660, protein: 42, carbs: 60, sugar: 7, fat: 26, ingredients: ['Marhahús', 'Tészta', 'Sajt', 'Paradicsom', 'Hagyma'] },
  { id: 'r39', name: 'Chili con Carne rizzsel', cuisine: 'Mexikói', emoji: '🌶️', calories: 620, protein: 42, carbs: 62, sugar: 8, fat: 21, ingredients: ['Marhahús', 'Rizs', 'Paradicsom', 'Hagyma', 'Paprika'] },
  { id: 'r40', name: 'Csirkés burrito tál', cuisine: 'Mexikói', emoji: '🌯', calories: 590, protein: 44, carbs: 60, sugar: 6, fat: 18, ingredients: ['Csirkemell', 'Rizs', 'Sajt', 'Paprika', 'Paradicsom'] },

  { id: 'r41', name: 'Marhahúsos fajitas rizzsel', cuisine: 'Mexikói', emoji: '🌮', calories: 600, protein: 40, carbs: 58, sugar: 6, fat: 22, ingredients: ['Marhahús', 'Paprika', 'Hagyma', 'Rizs', 'Fokhagyma'] },
  { id: 'r42', name: 'Csirkés Chow Mein', cuisine: 'Kínai', emoji: '🥡', calories: 590, protein: 40, carbs: 66, sugar: 8, fat: 17, ingredients: ['Csirkemell', 'Tészta', 'Szójaszósz', 'Hagyma', 'Paprika'] },
  { id: 'r43', name: 'Édes-savanyú csirke rizzsel', cuisine: 'Kínai', emoji: '🍚', calories: 610, protein: 40, carbs: 78, sugar: 22, fat: 14, ingredients: ['Csirkemell', 'Rizs', 'Méz', 'Paprika', 'Paradicsom'] },
  { id: 'r44', name: 'Koreai Bulgogi marha rizzsel', cuisine: 'Koreai', emoji: '🥩', calories: 610, protein: 41, carbs: 66, sugar: 13, fat: 19, ingredients: ['Marhahús', 'Rizs', 'Szójaszósz', 'Méz', 'Fokhagyma'] },
  { id: 'r45', name: 'Pad Thai csirkével', cuisine: 'Thai', emoji: '🍜', calories: 610, protein: 39, carbs: 70, sugar: 14, fat: 18, ingredients: ['Csirkemell', 'Tészta', 'Tojás', 'Szójaszósz', 'Fokhagyma'] },
  { id: 'r46', name: 'Görög csirketál joghurtos öntettel', cuisine: 'Mediterrán', emoji: '🥙', calories: 510, protein: 48, carbs: 46, sugar: 6, fat: 14, ingredients: ['Csirkemell', 'Rizs', 'Joghurt', 'Paradicsom', 'Fokhagyma'] },
  { id: 'r47', name: 'Citromos-fokhagymás lazac rizzsel', cuisine: 'Mediterrán', emoji: '🍋', calories: 560, protein: 38, carbs: 50, sugar: 2, fat: 22, ingredients: ['Lazac', 'Rizs', 'Fokhagyma', 'Paradicsom'] },
  { id: 'r48', name: 'Tonhalas tésztasaláta', cuisine: 'Fitt', emoji: '🥗', calories: 490, protein: 40, carbs: 54, sugar: 5, fat: 12, ingredients: ['Tonhal', 'Tészta', 'Joghurt', 'Paradicsom'] },
  { id: 'r49', name: 'Sült csirkemell tepsis krumplival', cuisine: 'Fitt', emoji: '🍗', calories: 520, protein: 48, carbs: 52, sugar: 3, fat: 12, ingredients: ['Csirkemell', 'Burgonya', 'Paprika', 'Fokhagyma'] },
  { id: 'r50', name: 'Rántotta 4 tojásból, sajttal', cuisine: 'Fitt', emoji: '🍳', calories: 440, protein: 34, carbs: 4, sugar: 2, fat: 32, ingredients: ['Tojás', 'Sajt', 'Hagyma', 'Paprika'] },
];

export const INITIAL_RECIPES: Recipe[] = RAW_RECIPES.map((r) => ({
  ...r,
  prepMinutes: r.cuisine === 'Magyar' ? 40 : 25,
  servings: 2,
  ingredientsDetailed: r.ingredients.map((name) => ({
    name,
    amount: DEFAULT_AMOUNTS[name] ?? 'ízlés szerint',
  })),
  instructions: [
    'Készítsd elő a hozzávalókat: darabold fel a húst és a zöldségeket, és indítsd el a köretet.',
    'Pirítsd le az alapanyagokat serpenyőben vagy wokban, majd add hozzá a fűszereket és a szószos/tejszínes elemeket.',
    'Forrald össze 3–5 percig, kóstold meg, és tálald frissen.',
  ],
}));
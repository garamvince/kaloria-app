import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ALL_INGREDIENTS, INITIAL_RECIPES, Recipe } from './recipesData';
import { INITIAL_SAUCES, SauceRecipe } from './saucesData';
import { WEEKLY_DEALS, StoreDeal, StoreName, fetchRemoteDeals } from './dealsData';

type Tab = 'diary' | 'recipes' | 'sauces' | 'fridge' | 'deals' | 'profile';
type ChartRange = 'day' | 'week' | 'month';
type Gender = 'male' | 'female';
type GoalType = 'lose' | 'maintain' | 'gain';

type MealEntry = {
  id: string;
  recipeId?: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  sugar: number;
  fat: number;
  time: string;
};

type FridgeItem = {
  id: string;
  name: string;
  amount: string;
  category: 'Hús' | 'Tej/Tojás' | 'Köret' | 'Zöldség' | 'Egyéb';
  favorite?: boolean;
};

type MacroTargets = {
  calories: number;
  protein: number;
  carbs: number;
  sugar: number;
  fat: number;
};

type PersistedState = {
  entries: MealEntry[];
  fridge: FridgeItem[];
  favoriteRecipeIds: string[];
  eatCounts: Record<string, number>;
  targets: MacroTargets;
  profile: {
    gender: Gender;
    age: string;
    height: string;
    weight: string;
    goalType: GoalType;
  };
};

const STORAGE_KEY = '@kaloria_app_state_v1';
const DEALS_CACHE_KEY = '@kaloria_app_deals_cache_v1';

const WEEKLY_DATA = [
  { label: 'H', kcal: 2150 },
  { label: 'K', kcal: 2380 },
  { label: 'Sz', kcal: 1990 },
  { label: 'Cs', kcal: 2210 },
  { label: 'P', kcal: 2450 },
  { label: 'Szo', kcal: 1840 },
  { label: 'Ma', kcal: 0 },
];

const MONTHLY_DATA = [
  { label: '1. hét', kcal: 2180 },
  { label: '2. hét', kcal: 2290 },
  { label: '3. hét', kcal: 2040 },
  { label: '4. hét', kcal: 0 },
];

const CATEGORY_EMOJI: Record<FridgeItem['category'], string> = {
  Hús: '🥩',
  'Tej/Tojás': '🥚',
  Köret: '🍚',
  Zöldség: '🥦',
  Egyéb: '🧂',
};

const STORES: Array<'Mind' | StoreName> = [
  'Mind',
  'Lidl',
  'Aldi',
  'SPAR',
  'Tesco',
  'Penny',
  'Auchan',
];

function getBmiInfo(bmi: number) {
  if (bmi < 18.5) return { label: 'Alultáplált', color: '#b45309' };
  if (bmi < 25) return { label: 'Normál BMI', color: '#3f6212' };
  if (bmi < 30) return { label: 'Túlsúlyos', color: '#c2410c' };
  return { label: 'Elhízott', color: '#b91c1c' };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('diary');
  const [chartRange, setChartRange] = useState<ChartRange>('day');
  const [storageLoaded, setStorageLoaded] = useState(false);
  const skipNextSaveRef = useRef(true);

  const [gender, setGender] = useState<Gender>('male');
  const [age, setAge] = useState('24');
  const [height, setHeight] = useState('180');
  const [weight, setWeight] = useState('80');
  const [goalType, setGoalType] = useState<GoalType>('lose');

  const [targets, setTargets] = useState<MacroTargets>({
    calories: 2200,
    protein: 165,
    carbs: 220,
    sugar: 40,
    fat: 73,
  });

  const [entries, setEntries] = useState<MealEntry[]>([
    {
      id: '1',
      recipeId: 'r1',
      name: 'Csirkepaprikás nokedlivel',
      calories: 620,
      protein: 46,
      carbs: 64,
      sugar: 6,
      fat: 19,
      time: '12:40',
    },
  ]);

  const [favoriteRecipeIds, setFavoriteRecipeIds] = useState<string[]>(['r1', 'r21']);
  const [eatCounts, setEatCounts] = useState<Record<string, number>>({ r1: 4, r21: 7, s1: 3 });

  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [recipeSearch, setRecipeSearch] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  const [sauceSearch, setSauceSearch] = useState('');
  const [selectedSauce, setSelectedSauce] = useState<SauceRecipe | null>(null);

  const [deals, setDeals] = useState<StoreDeal[]>(WEEKLY_DEALS);
  const [dealsSource, setDealsSource] = useState<'offline' | 'cache' | 'remote'>('offline');
  const [dealsUpdatedAt, setDealsUpdatedAt] = useState<string | null>(null);
  const [dealsLoading, setDealsLoading] = useState(false);
  const [dealsError, setDealsError] = useState<string | null>(null);
  const [selectedStore, setSelectedStore] = useState<'Mind' | StoreName>('Mind');

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [mName, setMName] = useState('');
  const [mCal, setMCal] = useState('');
  const [mPro, setMPro] = useState('');
  const [mCarb, setMCarb] = useState('');
  const [mSugar, setMSugar] = useState('');
  const [mFat, setMFat] = useState('');

  const [fridge, setFridge] = useState<FridgeItem[]>([
    { id: 'f1', name: 'Csirkemell', amount: '1 kg', category: 'Hús', favorite: true },
    { id: 'f2', name: 'Tojás', amount: '10 db', category: 'Tej/Tojás', favorite: true },
    { id: 'f3', name: 'Rizs', amount: '800 g', category: 'Köret', favorite: true },
  ]);
  const [fName, setFName] = useState('');
  const [fAmount, setFAmount] = useState('');
  const [fCategory, setFCategory] = useState<FridgeItem['category']>('Hús');

  const bmiPreview = useMemo(() => {
    const w = Number(weight) || 75;
    const hMeters = (Number(height) || 175) / 100;
    const bmi = Number((w / Math.max(0.5, hMeters * hMeters)).toFixed(1));
    const a = Number(age) || 25;
    const bmr =
      gender === 'male'
        ? 10 * w + 6.25 * (hMeters * 100) - 5 * a + 5
        : 10 * w + 6.25 * (hMeters * 100) - 5 * a - 161;
    let kcal = Math.round(bmr * 1.45);
    if (goalType === 'lose') kcal -= 400;
    if (goalType === 'gain') kcal += 300;
    return { bmi, recommendedKcal: Math.max(1200, kcal), ...getBmiInfo(bmi) };
  }, [gender, age, height, weight, goalType]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw || !active) return;
        const parsed: Partial<PersistedState> = JSON.parse(raw);
        if (Array.isArray(parsed.entries)) setEntries(parsed.entries);
        if (Array.isArray(parsed.fridge)) setFridge(parsed.fridge);
        if (Array.isArray(parsed.favoriteRecipeIds)) setFavoriteRecipeIds(parsed.favoriteRecipeIds);
        if (parsed.eatCounts && typeof parsed.eatCounts === 'object') setEatCounts(parsed.eatCounts);
        if (parsed.targets) setTargets(parsed.targets);
        if (parsed.profile) {
          if (parsed.profile.gender) setGender(parsed.profile.gender);
          if (typeof parsed.profile.age === 'string') setAge(parsed.profile.age);
          if (typeof parsed.profile.height === 'string') setHeight(parsed.profile.height);
          if (typeof parsed.profile.weight === 'string') setWeight(parsed.profile.weight);
          if (parsed.profile.goalType) setGoalType(parsed.profile.goalType);
        }
      } catch (err) {
        console.warn('AsyncStorage betöltési hiba:', err);
      } finally {
        if (active) setStorageLoaded(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!storageLoaded) return;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }
    const payload: PersistedState = {
      entries,
      fridge,
      favoriteRecipeIds,
      eatCounts,
      targets,
      profile: { gender, age, height, weight, goalType },
    };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => {});
  }, [storageLoaded, entries, fridge, favoriteRecipeIds, eatCounts, targets, gender, age, height, weight, goalType]);

  const syncDeals = async () => {
    setDealsLoading(true);
    setDealsError(null);
    const result = await fetchRemoteDeals();
    if (result.fromRemote) {
      const stamp = new Date().toLocaleString('hu-HU');
      setDeals(result.deals);
      setDealsSource('remote');
      setDealsUpdatedAt(stamp);
      await AsyncStorage.setItem(DEALS_CACHE_KEY, JSON.stringify({ deals: result.deals, updatedAt: stamp })).catch(() => {});
    } else {
      setDealsError(result.error ?? 'Offline fallback aktív');
    }
    setDealsLoading(false);
  };

  useEffect(() => {
    if (!storageLoaded) return;
    let active = true;
    (async () => {
      try {
        const cachedRaw = await AsyncStorage.getItem(DEALS_CACHE_KEY);
        if (cachedRaw && active) {
          const cached = JSON.parse(cachedRaw) as { deals?: StoreDeal[]; updatedAt?: string };
          if (Array.isArray(cached.deals) && cached.deals.length > 0) {
            setDeals(cached.deals);
            setDealsSource('cache');
            setDealsUpdatedAt(cached.updatedAt ?? null);
          }
        }
      } catch {
        // fallback
      }
      if (active) await syncDeals();
    })();
    return () => {
      active = false;
    };
  }, [storageLoaded]);

  const totals = useMemo(
    () =>
      entries.reduce(
        (acc, item) => ({
          calories: acc.calories + item.calories,
          protein: acc.protein + item.protein,
          carbs: acc.carbs + item.carbs,
          sugar: acc.sugar + item.sugar,
          fat: acc.fat + item.fat,
        }),
        { calories: 0, protein: 0, carbs: 0, sugar: 0, fat: 0 }
      ),
    [entries]
  );

  const remaining = targets.calories - totals.calories;

  const filteredRecipes = useMemo(() => {
    return INITIAL_RECIPES.filter((r) => {
      if (onlyFavorites && !favoriteRecipeIds.includes(r.id)) return false;
      if (
        recipeSearch.trim() &&
        !r.name.toLowerCase().includes(recipeSearch.trim().toLowerCase()) &&
        !r.cuisine.toLowerCase().includes(recipeSearch.trim().toLowerCase())
      ) {
        return false;
      }
      if (selectedIngredients.length > 0) {
        return selectedIngredients.every((ing) => r.ingredients.includes(ing));
      }
      return true;
    });
  }, [selectedIngredients, recipeSearch, onlyFavorites, favoriteRecipeIds]);

  const filteredSauces = useMemo(() => {
    if (!sauceSearch.trim()) return INITIAL_SAUCES;
    const q = sauceSearch.trim().toLowerCase();
    return INITIAL_SAUCES.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.style.toLowerCase().includes(q) ||
        s.pairsWith.toLowerCase().includes(q)
    );
  }, [sauceSearch]);

  const fridgeMatchedDeals = useMemo(() => {
    const fridgeNames = fridge.map((f) => f.name.toLowerCase());
    return deals.filter((d) => fridgeNames.some((fn) => fn.includes(d.matchKey) || d.matchKey.includes(fn)));
  }, [fridge, deals]);

  const visibleDeals = useMemo(() => {
    if (selectedStore === 'Mind') return deals;
    return deals.filter((d) => d.store === selectedStore);
  }, [selectedStore, deals]);

  const nowTime = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const logRecipe = (r: Recipe) => {
    setEntries((prev) => [
      {
        id: String(Date.now()),
        recipeId: r.id,
        name: r.name,
        calories: r.calories,
        protein: r.protein,
        carbs: r.carbs,
        sugar: r.sugar,
        fat: r.fat,
        time: nowTime(),
      },
      ...prev,
    ]);
    setEatCounts((prev) => ({ ...prev, [r.id]: (prev[r.id] || 0) + 1 }));
    setActiveTab('diary');
  };

  const logSauce = (s: SauceRecipe, grams = 50) => {
    const factor = grams / 100;
    setEntries((prev) => [
      {
        id: String(Date.now()),
        recipeId: s.id,
        name: `${s.name} (${grams} g)`,
        calories: Math.round(s.caloriesPer100g * factor),
        protein: Math.round(s.protein * factor),
        carbs: Math.round(s.carbs * factor),
        sugar: Math.round(s.sugar * factor),
        fat: Math.round(s.fat * factor),
        time: nowTime(),
      },
      ...prev,
    ]);
    setEatCounts((prev) => ({ ...prev, [s.id]: (prev[s.id] || 0) + 1 }));
    setActiveTab('diary');
  };

  const addMeal = () => {
    const cal = Number(mCal);
    if (!mName.trim() || Number.isNaN(cal) || cal <= 0) return;
    const clean = mName.trim();
    setEntries((prev) => [
      {
        id: String(Date.now()),
        name: clean,
        calories: Math.round(cal),
        protein: Number(mPro) || 0,
        carbs: Number(mCarb) || 0,
        sugar: Number(mSugar) || 0,
        fat: Number(mFat) || 0,
        time: nowTime(),
      },
      ...prev,
    ]);
    setEatCounts((prev) => ({ ...prev, [clean]: (prev[clean] || 0) + 1 }));
    setMName('');
    setMCal('');
    setMPro('');
    setMCarb('');
    setMSugar('');
    setMFat('');
    setAddModalVisible(false);
  };

  const addFridgeItem = (customName?: string, customCat?: FridgeItem['category']) => {
    const target = (customName ?? fName).trim();
    if (!target) return;
    setFridge((prev) => [
      {
        id: String(Date.now()),
        name: target,
        amount: customName ? '1 adag' : fAmount.trim() || '1 db',
        category: customCat ?? fCategory,
        favorite: false,
      },
      ...prev,
    ]);
    if (!customName) {
      setFName('');
      setFAmount('');
    }
  };

  const calculateAndSaveProfile = () => {
    const w = Number(weight) || 75;
    const tdee = bmiPreview.recommendedKcal;
    const protein = Math.round(w * 2);
    const fat = Math.round((tdee * 0.25) / 9);
    const carbs = Math.max(50, Math.round((tdee - protein * 4 - fat * 9) / 4));
    const sugar = Math.round((tdee * 0.08) / 4);
    setTargets({ calories: tdee, protein, carbs, sugar, fat });
    setActiveTab('diary');
  };

  const renderProgressBar = (label: string, value: number, goal: number, color: string) => {
    const pct = Math.min(100, Math.round((value / Math.max(1, goal)) * 100));
    return (
      <View style={styles.macroRow} key={label}>
        <View style={styles.macroLabelRow}>
          <Text style={styles.macroLabel}>{label}</Text>
          <Text style={styles.macroValue}>
            {value} / {goal} g
          </Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${pct}%`, backgroundColor: color }]} />
        </View>
      </View>
    );
  };

  const renderChart = () => {
    if (chartRange === 'day') {
      const pct = Math.min(100, Math.round((totals.calories / Math.max(1, targets.calories)) * 100));
      return (
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Napi eloszlás</Text>
          <View style={styles.dayBarTrack}>
            <View
              style={[
                styles.dayBarFill,
                {
                  width: `${pct}%`,
                  backgroundColor: totals.calories > targets.calories ? '#b91c1c' : '#8c5a32',
                },
              ]}
            />
          </View>
          <Text style={styles.chartSub}>
            {pct}% ({totals.calories} / {targets.calories} kcal)
          </Text>
        </View>
      );
    }
    const raw = chartRange === 'week' ? WEEKLY_DATA : MONTHLY_DATA;
    const data = raw.map((d, i) => (i === raw.length - 1 ? { ...d, kcal: totals.calories } : d));
    const maxVal = Math.max(targets.calories * 1.15, ...data.map((d) => d.kcal), 1);
    return (
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>
          {chartRange === 'week' ? 'Heti bevitel (kcal)' : 'Havi átlag (kcal)'}
        </Text>
        <View style={styles.barChartRow}>
          {data.map((item) => {
            const h = Math.max(8, Math.round((item.kcal / maxVal) * 110));
            return (
              <View key={item.label} style={styles.barCol}>
                <Text style={styles.barValue}>
                  {item.kcal > 0 ? Math.round(item.kcal / 100) / 10 + 'k' : '0'}
                </Text>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: h,
                        backgroundColor: item.kcal > targets.calories ? '#b91c1c' : '#8c5a32',
                      },
                    ]}
                  />
                </View>
                <Text style={styles.barLabel}>{item.label}</Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  const renderDealRow = (d: StoreDeal, highlight = false) => {
    const discountPct = Math.round(((d.oldPriceFt - d.newPriceFt) / d.oldPriceFt) * 100);
    return (
      <View key={d.id} style={[styles.dealCard, highlight && styles.dealCardHighlight]}>
        <View style={{ flex: 1 }}>
          <View style={styles.cuisineRow}>
            <Text style={styles.storeBadge}>{d.store}</Text>
            <Text style={styles.discountBadge}>-{discountPct}%</Text>
            {highlight && <Text style={styles.matchBadge}>🧊 Hűtőben is van</Text>}
          </View>
          <Text style={styles.cardTitle}>{d.itemName}</Text>
          <Text style={styles.cardMeta}>
            Egység: {d.unit} · Érvényes: {d.validUntil}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.oldPrice}>{d.oldPriceFt} Ft</Text>
          <Text style={styles.newPrice}>{d.newPriceFt} Ft</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {activeTab === 'diary' && (
          <>
            <View style={styles.headerRow}>
              <View>
                <Text style={styles.title}>Kalória napló</Text>
                <Text style={styles.subtitle}>Mai összesítés · mentve</Text>
              </View>
              <Pressable style={styles.addBtn} onPress={() => setAddModalVisible(true)}>
                <Text style={styles.addBtnText}>+ Étel</Text>
              </Pressable>
            </View>

            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Elfogyasztott kalória</Text>
              <Text style={styles.summaryBig}>
                {totals.calories} <Text style={styles.summaryGoal}>/ {targets.calories} kcal</Text>
              </Text>
              <Text style={[styles.summaryStatus, { color: remaining >= 0 ? '#d9f99d' : '#fecaca' }]}>
                {remaining >= 0 ? `Még ${remaining} kcal maradt mára` : `${Math.abs(remaining)} kcal túllépés`}
              </Text>
              <View style={styles.macroBox}>
                {renderProgressBar('Fehérje', totals.protein, targets.protein, '#d4a373')}
                {renderProgressBar('Szénhidrát', totals.carbs, targets.carbs, '#a3b18a')}
                {renderProgressBar('Cukor', totals.sugar, targets.sugar, '#e9c46a')}
                {renderProgressBar('Zsír', totals.fat, targets.fat, '#dda15e')}
              </View>
            </View>

            <View style={styles.segmentWrap}>
              {(['day', 'week', 'month'] as ChartRange[]).map((r) => (
                <Pressable
                  key={r}
                  style={[styles.segmentBtn, chartRange === r && styles.segmentBtnActive]}
                  onPress={() => setChartRange(r)}
                >
                  <Text style={[styles.segmentText, chartRange === r && styles.segmentTextActive]}>
                    {r === 'day' ? 'Napi' : r === 'week' ? 'Heti' : 'Havi'}
                  </Text>
                </Pressable>
              ))}
            </View>

            {renderChart()}

            <Text style={styles.sectionTitle}>Mai étkezések</Text>
            {entries.map((item) => {
              const times = eatCounts[item.recipeId ?? item.name] || 1;
              return (
                <View key={item.id} style={styles.card}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{item.name}</Text>
                    <Text style={styles.cardMeta}>
                      {item.time} · {item.calories} kcal · P:{item.protein}g CH:{item.carbs}g Cukor:
                      {item.sugar}g Zs:{item.fat}g
                    </Text>
                    <Text style={styles.countBadge}>🔥 Fogyasztva: {times}x</Text>
                  </View>
                  <Pressable onPress={() => setEntries((p) => p.filter((e) => e.id !== item.id))}>
                    <Text style={styles.deleteText}>Törlés</Text>
                  </Pressable>
                </View>
              );
            })}
          </>
        )}

        {activeTab === 'recipes' && (
          <>
            <View style={styles.headerRow}>
              <View>
                <Text style={styles.title}>Receptkönyv</Text>
                <Text style={styles.subtitle}>
                  {filteredRecipes.length} / {INITIAL_RECIPES.length} recept
                </Text>
              </View>
              <Pressable
                style={[styles.favFilterBtn, onlyFavorites && styles.favFilterBtnActive]}
                onPress={() => setOnlyFavorites((v) => !v)}
              >
                <Text style={[styles.favFilterText, onlyFavorites && { color: '#fff' }]}>
                  {onlyFavorites ? '❤️ Kedvencek' : '🤍 Kedvencek'}
                </Text>
              </Pressable>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Keresés (pl. japán, csirke, tészta)..."
              placeholderTextColor="#8c7a6b"
              value={recipeSearch}
              onChangeText={setRecipeSearch}
            />

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {ALL_INGREDIENTS.map((ing) => {
                const active = selectedIngredients.includes(ing);
                return (
                  <Pressable
                    key={ing}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() =>
                      setSelectedIngredients((p) =>
                        p.includes(ing) ? p.filter((x) => x !== ing) : [...p, ing]
                      )
                    }
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{ing}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {filteredRecipes.map((r) => {
              const isFav = favoriteRecipeIds.includes(r.id);
              const times = eatCounts[r.id] || 0;
              return (
                <View key={r.id} style={styles.recipeCard}>
                  <View style={styles.mediaBanner}>
                    <Text style={styles.mediaEmoji}>{r.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <View style={styles.cuisineRow}>
                        <Text style={styles.cuisineTag}>{r.cuisine}</Text>
                        <Text style={styles.cardMeta}>⏱️ {r.prepMinutes}p</Text>
                        {times > 0 && <Text style={styles.countBadge}>🔥 {times}x</Text>}
                      </View>
                      <Text style={styles.cardTitle}>{r.name}</Text>
                    </View>
                    <Pressable
                      onPress={() =>
                        setFavoriteRecipeIds((p) =>
                          p.includes(r.id) ? p.filter((x) => x !== r.id) : [...p, r.id]
                        )
                      }
                    >
                      <Text style={{ fontSize: 22 }}>{isFav ? '❤️' : '🤍'}</Text>
                    </Pressable>
                  </View>
                  <Text style={styles.recipeIng}>
                    {r.ingredientsDetailed.map((x) => `${x.name} (${x.amount})`).join(' · ')}
                  </Text>
                  <Text style={styles.cardMeta}>
                    {r.calories} kcal · P:{r.protein}g CH:{r.carbs}g Cukor:{r.sugar}g Zs:{r.fat}g
                  </Text>
                  <View style={styles.row2}>
                    <Pressable
                      style={[styles.primaryBtn, { flex: 1, backgroundColor: '#e6dccb' }]}
                      onPress={() => setSelectedRecipe(r)}
                    >
                      <Text style={[styles.primaryBtnText, { color: '#3b2a1e' }]}>Elkészítés</Text>
                    </Pressable>
                    <Pressable style={[styles.primaryBtn, { flex: 1.3 }]} onPress={() => logRecipe(r)}>
                      <Text style={styles.primaryBtnText}>+ Naplóba</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </>
        )}

        {activeTab === 'sauces' && (
          <>
            <Text style={styles.title}>Szószok</Text>
            <Text style={styles.subtitle}>
              {filteredSauces.length} házi szósz · hozzávalókkal és mennyiségekkel
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Keresés (pl. BBQ, fokhagymás, teriyaki)..."
              placeholderTextColor="#8c7a6b"
              value={sauceSearch}
              onChangeText={setSauceSearch}
            />
            {filteredSauces.map((s) => {
              const times = eatCounts[s.id] || 0;
              return (
                <View key={s.id} style={styles.recipeCard}>
                  <View style={styles.mediaBanner}>
                    <Text style={styles.mediaEmoji}>{s.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <View style={styles.cuisineRow}>
                        <Text style={styles.cuisineTag}>{s.style}</Text>
                        <Text style={styles.cardMeta}>⏱️ {s.prepMinutes}p · {s.caloriesPer100g} kcal/100g</Text>
                        {times > 0 && <Text style={styles.countBadge}>🔥 {times}x</Text>}
                      </View>
                      <Text style={styles.cardTitle}>{s.name}</Text>
                    </View>
                  </View>
                  <Text style={styles.recipeIng}>
                    {s.ingredientsDetailed.map((x) => `${x.name} (${x.amount})`).join(' · ')}
                  </Text>
                  <Text style={styles.cardMeta}>Illik hozzá: {s.pairsWith}</Text>
                  <View style={styles.row2}>
                    <Pressable
                      style={[styles.primaryBtn, { flex: 1, backgroundColor: '#e6dccb' }]}
                      onPress={() => setSelectedSauce(s)}
                    >
                      <Text style={[styles.primaryBtnText, { color: '#3b2a1e' }]}>Elkészítés</Text>
                    </Pressable>
                    <Pressable style={[styles.primaryBtn, { flex: 1.3 }]} onPress={() => logSauce(s, 50)}>
                      <Text style={styles.primaryBtnText}>+ 50 g naplóba</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </>
        )}

        {activeTab === 'fridge' && (
          <>
            <View style={styles.fridgeHero}>
              <Text style={styles.fridgeHeroTitle}>🧊 Hűtő & Kamra</Text>
              <Text style={styles.fridgeHeroSub}>{fridge.length} alapanyag otthon</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {['Csirkemell', 'Marhahús', 'Lazac', 'Tojás', 'Rizs', 'Tészta', 'Sajt'].map((item) => (
                <Pressable key={item} style={styles.quickPill} onPress={() => addFridgeItem(item, 'Hús')}>
                  <Text style={styles.quickPillText}>+ {item}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <View style={styles.fridgeInputCard}>
              <View style={styles.row2}>
                <TextInput
                  style={[styles.input, { flex: 1.5 }]}
                  placeholder="Alapanyag neve..."
                  placeholderTextColor="#8c7a6b"
                  value={fName}
                  onChangeText={setFName}
                />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Mennyiség"
                  placeholderTextColor="#8c7a6b"
                  value={fAmount}
                  onChangeText={setFAmount}
                />
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                {(['Hús', 'Tej/Tojás', 'Köret', 'Zöldség', 'Egyéb'] as FridgeItem['category'][]).map((cat) => (
                  <Pressable
                    key={cat}
                    style={[styles.chip, fCategory === cat && styles.chipActive]}
                    onPress={() => setFCategory(cat)}
                  >
                    <Text style={[styles.chipText, fCategory === cat && styles.chipTextActive]}>
                      {CATEGORY_EMOJI[cat]} {cat}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              <Pressable style={styles.primaryBtn} onPress={() => addFridgeItem()}>
                <Text style={styles.primaryBtnText}>+ Berakom a hűtőbe</Text>
              </Pressable>
            </View>
            {fridge.map((item) => (
              <View key={item.id} style={styles.fridgeCard}>
                <View style={styles.fridgeEmojiBox}>
                  <Text style={{ fontSize: 22 }}>{CATEGORY_EMOJI[item.category]}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{item.name}</Text>
                  <Text style={styles.cardMeta}>
                    {item.category} · {item.amount}
                  </Text>
                </View>
                <Pressable onPress={() => setFridge((p) => p.filter((f) => f.id !== item.id))}>
                  <Text style={styles.deleteText}>Elfogyott</Text>
                </Pressable>
              </View>
            ))}
          </>
        )}

        {activeTab === 'deals' && (
          <>
            <View style={styles.headerRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>Boltok & Akciók</Text>
                <Text style={styles.subtitle}>
                  Forrás: {dealsSource === 'remote' ? 'Élő JSON' : dealsSource === 'cache' ? 'Gyorsítótár' : 'Offline minta'}
                  {dealsUpdatedAt ? ` · ${dealsUpdatedAt}` : ''}
                </Text>
              </View>
              <Pressable style={styles.addBtn} onPress={syncDeals} disabled={dealsLoading}>
                <Text style={styles.addBtnText}>{dealsLoading ? '...' : 'Frissítés'}</Text>
              </Pressable>
            </View>
            {dealsError && <Text style={styles.cardMeta}>Fallback aktív ({dealsError})</Text>}
            <Text style={styles.sectionTitle}>🎯 Ami a hűtődben van és most akciós</Text>
            {fridgeMatchedDeals.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>Most nincs egyező akció a hűtőd tartalmával.</Text>
              </View>
            ) : (
              fridgeMatchedDeals.map((d) => renderDealRow(d, true))
            )}
            <Text style={styles.sectionTitle}>Összes heti akció</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {STORES.map((st) => (
                <Pressable
                  key={st}
                  style={[styles.chip, selectedStore === st && styles.chipActive]}
                  onPress={() => setSelectedStore(st)}
                >
                  <Text style={[styles.chipText, selectedStore === st && styles.chipTextActive]}>{st}</Text>
                </Pressable>
              ))}
            </ScrollView>
            {visibleDeals.map((d) => renderDealRow(d, false))}
          </>
        )}

        {activeTab === 'profile' && (
          <>
            <Text style={styles.title}>Profil & BMI</Text>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>BMI index</Text>
              <Text style={styles.summaryBig}>
                {bmiPreview.bmi} <Text style={styles.summaryGoal}>· {bmiPreview.label}</Text>
              </Text>
              <Text style={[styles.summaryStatus, { color: '#fef3c7' }]}>
                Ajánlott napi bevitel: {bmiPreview.recommendedKcal} kcal
              </Text>
            </View>

            <View style={styles.profileCard}>
              <Text style={styles.inputLabel}>Nem</Text>
              <View style={styles.segmentWrap}>
                <Pressable style={[styles.segmentBtn, gender === 'male' && styles.segmentBtnActive]} onPress={() => setGender('male')}>
                  <Text style={[styles.segmentText, gender === 'male' && styles.segmentTextActive]}>Férfi</Text>
                </Pressable>
                <Pressable style={[styles.segmentBtn, gender === 'female' && styles.segmentBtnActive]} onPress={() => setGender('female')}>
                  <Text style={[styles.segmentText, gender === 'female' && styles.segmentTextActive]}>Nő</Text>
                </Pressable>
              </View>
              <View style={styles.row2}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Kor</Text>
                  <TextInput style={styles.input} keyboardType="numeric" value={age} onChangeText={setAge} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Magasság (cm)</Text>
                  <TextInput style={styles.input} keyboardType="numeric" value={height} onChangeText={setHeight} />
                </View>
              </View>
              <Text style={styles.inputLabel}>Testsúly (kg)</Text>
              <TextInput style={styles.input} keyboardType="numeric" value={weight} onChangeText={setWeight} />
              <Text style={styles.inputLabel}>Cél</Text>
              <View style={styles.segmentWrap}>
                {(['lose', 'maintain', 'gain'] as GoalType[]).map((g) => (
                  <Pressable key={g} style={[styles.segmentBtn, goalType === g && styles.segmentBtnActive]} onPress={() => setGoalType(g)}>
                    <Text style={[styles.segmentText, goalType === g && styles.segmentTextActive]}>
                      {g === 'lose' ? 'Fogyás' : g === 'maintain' ? 'Tartás' : 'Tömegelés'}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Pressable style={styles.primaryBtn} onPress={calculateAndSaveProfile}>
                <Text style={styles.primaryBtnText}>BMI-alapú célok mentése</Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>

      <View style={styles.tabBar}>
        {(
          [
            { key: 'diary', label: 'Napló', icon: '📊' },
            { key: 'recipes', label: 'Recept', icon: '🍳' },
            { key: 'sauces', label: 'Szósz', icon: '🫙' },
            { key: 'fridge', label: 'Hűtő', icon: '🧊' },
            { key: 'deals', label: 'Boltok', icon: '🛒' },
            { key: 'profile', label: 'Profil', icon: '👤' },
          ] as { key: Tab; label: string; icon: string }[]
        ).map((t) => {
          const active = activeTab === t.key;
          return (
            <Pressable key={t.key} style={styles.tabItem} onPress={() => setActiveTab(t.key)}>
              <Text style={styles.tabIcon}>{t.icon}</Text>
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Recept részletek modál */}
      <Modal visible={!!selectedRecipe} animationType="slide" transparent onRequestClose={() => setSelectedRecipe(null)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { maxHeight: '85%' }]}>
            {selectedRecipe && (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
                <View style={styles.headerRow}>
                  <Text style={styles.modalTitle}>{selectedRecipe.emoji} {selectedRecipe.name}</Text>
                  <Pressable onPress={() => setSelectedRecipe(null)}>
                    <Text style={styles.deleteText}>Bezár</Text>
                  </Pressable>
                </View>
                <Text style={styles.cardMeta}>⏱️ {selectedRecipe.prepMinutes} perc · {selectedRecipe.calories} kcal</Text>
                <Text style={styles.sectionTitle}>Hozzávalók (mennyiséggel)</Text>
                {selectedRecipe.ingredientsDetailed.map((ing) => (
                  <View key={ing.name} style={styles.card}>
                    <Text style={styles.cardTitle}>{ing.name}</Text>
                    <Text style={styles.cardMeta}>{ing.amount}</Text>
                  </View>
                ))}
                <Text style={styles.sectionTitle}>Elkészítés</Text>
                {selectedRecipe.instructions.map((step, idx) => (
                  <View key={idx} style={styles.recipeCard}>
                    <Text style={styles.cardTitle}>{idx + 1}. lépés</Text>
                    <Text style={styles.recipeIng}>{step}</Text>
                  </View>
                ))}
                <Pressable
                  style={styles.primaryBtn}
                  onPress={() => {
                    const r = selectedRecipe;
                    setSelectedRecipe(null);
                    logRecipe(r);
                  }}
                >
                  <Text style={styles.primaryBtnText}>+ Hozzáadás a mai naplóhoz</Text>
                </Pressable>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Szósz részletek modál */}
      <Modal visible={!!selectedSauce} animationType="slide" transparent onRequestClose={() => setSelectedSauce(null)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { maxHeight: '85%' }]}>
            {selectedSauce && (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
                <View style={styles.headerRow}>
                  <Text style={styles.modalTitle}>{selectedSauce.emoji} {selectedSauce.name}</Text>
                  <Pressable onPress={() => setSelectedSauce(null)}>
                    <Text style={styles.deleteText}>Bezár</Text>
                  </Pressable>
                </View>
                <Text style={styles.cardMeta}>⏱️ {selectedSauce.prepMinutes} perc · {selectedSauce.caloriesPer100g} kcal/100g</Text>
                <Text style={styles.sectionTitle}>Hozzávalók (mennyiséggel)</Text>
                {selectedSauce.ingredientsDetailed.map((ing) => (
                  <View key={ing.name} style={styles.card}>
                    <Text style={styles.cardTitle}>{ing.name}</Text>
                    <Text style={styles.cardMeta}>{ing.amount}</Text>
                  </View>
                ))}
                <Text style={styles.sectionTitle}>Elkészítés</Text>
                {selectedSauce.instructions.map((step, idx) => (
                  <View key={idx} style={styles.recipeCard}>
                    <Text style={styles.cardTitle}>{idx + 1}. lépés</Text>
                    <Text style={styles.recipeIng}>{step}</Text>
                  </View>
                ))}
                <Pressable
                  style={styles.primaryBtn}
                  onPress={() => {
                    const s = selectedSauce;
                    setSelectedSauce(null);
                    logSauce(s, 50);
                  }}
                >
                  <Text style={styles.primaryBtnText}>+ 50 g a naplóba</Text>
                </Pressable>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Új étel modál */}
      <Modal visible={addModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Új étel hozzáadása</Text>
            <TextInput style={styles.input} placeholder="Étel neve" value={mName} onChangeText={setMName} />
            <View style={styles.row2}>
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="kcal" keyboardType="numeric" value={mCal} onChangeText={setMCal} />
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Fehérje (g)" keyboardType="numeric" value={mPro} onChangeText={setMPro} />
            </View>
            <View style={styles.row2}>
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Szénhidrát (g)" keyboardType="numeric" value={mCarb} onChangeText={setMCarb} />
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Cukor (g)" keyboardType="numeric" value={mSugar} onChangeText={setMSugar} />
            </View>
            <TextInput style={styles.input} placeholder="Zsír (g)" keyboardType="numeric" value={mFat} onChangeText={setMFat} />
            <View style={styles.row2}>
              <Pressable style={[styles.primaryBtn, { flex: 1, backgroundColor: '#e6dccb' }]} onPress={() => setAddModalVisible(false)}>
                <Text style={[styles.primaryBtnText, { color: '#3b2a1e' }]}>Mégse</Text>
              </Pressable>
              <Pressable style={[styles.primaryBtn, { flex: 1 }]} onPress={addMeal}>
                <Text style={styles.primaryBtnText}>Mentés</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5efe6' },
  scrollContent: { padding: 16, paddingBottom: 32, gap: 12 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { fontSize: 26, fontWeight: '800', color: '#3b2a1e' },
  subtitle: { fontSize: 13, color: '#7c6a5a', marginTop: 2 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#3b2a1e', marginTop: 4 },
  addBtn: { backgroundColor: '#8c5a32', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12 },
  addBtnText: { color: '#fffdf9', fontWeight: '700', fontSize: 14 },
  favFilterBtn: { backgroundColor: '#fffdf9', borderWidth: 1, borderColor: '#d6c7b2', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  favFilterBtnActive: { backgroundColor: '#9f3a2b', borderColor: '#9f3a2b' },
  favFilterText: { fontSize: 12, fontWeight: '700', color: '#3b2a1e' },
  summaryCard: { backgroundColor: '#4a3525', borderRadius: 20, padding: 18, gap: 6 },
  summaryLabel: { color: '#e6dccb', fontSize: 13, fontWeight: '600' },
  summaryBig: { color: '#fffdf9', fontSize: 30, fontWeight: '800' },
  summaryGoal: { color: '#d6c7b2', fontSize: 17, fontWeight: '600' },
  summaryStatus: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  macroBox: { gap: 9, marginTop: 4 },
  macroRow: { gap: 3 },
  macroLabelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  macroLabel: { color: '#fffdf9', fontSize: 12, fontWeight: '600' },
  macroValue: { color: '#d6c7b2', fontSize: 11 },
  track: { height: 7, backgroundColor: '#2d1f15', borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  segmentWrap: { flexDirection: 'row', backgroundColor: '#e6dccb', borderRadius: 12, padding: 4, gap: 4 },
  segmentBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  segmentBtnActive: { backgroundColor: '#fffdf9' },
  segmentText: { fontSize: 13, fontWeight: '600', color: '#6f5b4b' },
  segmentTextActive: { color: '#3b2a1e' },
  chartCard: { backgroundColor: '#fffdf9', borderRadius: 16, padding: 16, gap: 8, borderWidth: 1, borderColor: '#eadfce' },
  chartTitle: { fontSize: 15, fontWeight: '700', color: '#3b2a1e' },
  chartSub: { fontSize: 12, color: '#7c6a5a' },
  dayBarTrack: { height: 14, backgroundColor: '#eadfce', borderRadius: 7, overflow: 'hidden' },
  dayBarFill: { height: '100%', borderRadius: 7 },
  barChartRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 140 },
  barCol: { flex: 1, alignItems: 'center', gap: 4 },
  barValue: { fontSize: 10, color: '#7c6a5a', fontWeight: '600' },
  barTrack: { width: 18, height: 110, backgroundColor: '#f5efe6', borderRadius: 6, justifyContent: 'flex-end', overflow: 'hidden' },
  barFill: { width: '100%', borderRadius: 6 },
  barLabel: { fontSize: 11, color: '#4a3525', fontWeight: '600' },
  card: { backgroundColor: '#fffdf9', borderRadius: 14, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: '#eadfce' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#3b2a1e' },
  cardMeta: { fontSize: 12, color: '#7c6a5a', marginTop: 2 },
  countBadge: { fontSize: 11, fontWeight: '700', color: '#b45309' },
  deleteText: { color: '#b91c1c', fontWeight: '700', fontSize: 13 },
  chipRow: { gap: 8, paddingVertical: 4 },
  chip: { backgroundColor: '#e6dccb', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20 },
  chipActive: { backgroundColor: '#8c5a32' },
  chipText: { fontSize: 12, fontWeight: '600', color: '#4a3525' },
  chipTextActive: { color: '#fffdf9' },
  emptyCard: { backgroundColor: '#fffdf9', borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#eadfce' },
  emptyText: { color: '#7c6a5a', fontSize: 13, textAlign: 'center' },
  recipeCard: { backgroundColor: '#fffdf9', borderRadius: 16, padding: 15, gap: 7, borderWidth: 1, borderColor: '#eadfce' },
  mediaBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#f5efe6', padding: 10, borderRadius: 12 },
  mediaEmoji: { fontSize: 28 },
  cuisineRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 2 },
  cuisineTag: { backgroundColor: '#eadfce', color: '#5c3d26', fontSize: 11, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  recipeIng: { fontSize: 12, color: '#5c4b3c' },
  fridgeHero: { backgroundColor: '#a47148', borderRadius: 20, padding: 16, gap: 3 },
  fridgeHeroTitle: { fontSize: 21, fontWeight: '800', color: '#fffdf9' },
  fridgeHeroSub: { fontSize: 13, color: '#f5efe6', fontWeight: '600' },
  quickPill: { backgroundColor: '#e6dccb', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16 },
  quickPillText: { color: '#4a3525', fontWeight: '700', fontSize: 12 },
  fridgeInputCard: { backgroundColor: '#fffdf9', borderRadius: 16, padding: 14, gap: 8, borderWidth: 1, borderColor: '#eadfce' },
  fridgeCard: { backgroundColor: '#fffdf9', borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: '#eadfce' },
  fridgeEmojiBox: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#f5efe6', alignItems: 'center', justifyContent: 'center' },
  dealCard: { backgroundColor: '#fffdf9', borderRadius: 15, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: '#eadfce' },
  dealCardHighlight: { borderWidth: 2, borderColor: '#6b705c', backgroundColor: '#f2f4ec' },
  storeBadge: { backgroundColor: '#4a3525', color: '#fffdf9', fontSize: 11, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  discountBadge: { backgroundColor: '#fee2e2', color: '#b91c1c', fontSize: 11, fontWeight: '800', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  matchBadge: { backgroundColor: '#dde5d0', color: '#3f4238', fontSize: 11, fontWeight: '700', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  oldPrice: { fontSize: 12, color: '#9c8b7a', textDecorationLine: 'line-through' },
  newPrice: { fontSize: 17, fontWeight: '800', color: '#3b2a1e' },
  profileCard: { backgroundColor: '#fffdf9', borderRadius: 16, padding: 16, gap: 10, borderWidth: 1, borderColor: '#eadfce' },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#4a3525', marginBottom: -4 },
  input: { backgroundColor: '#fffdf9', borderWidth: 1, borderColor: '#d6c7b2', borderRadius: 10, paddingHorizontal: 12, paddingVertical: Platform.OS === 'ios' ? 11 : 8, fontSize: 14, color: '#3b2a1e' },
  row2: { flexDirection: 'row', gap: 8 },
  primaryBtn: { backgroundColor: '#8c5a32', paddingVertical: 11, borderRadius: 12, alignItems: 'center', marginTop: 2 },
  primaryBtnText: { color: '#fffdf9', fontWeight: '700', fontSize: 14 },
  tabBar: { flexDirection: 'row', backgroundColor: '#fffdf9', borderTopWidth: 1, borderTopColor: '#e6dccb', paddingVertical: 6, paddingBottom: Platform.OS === 'ios' ? 10 : 6 },
  tabItem: { flex: 1, alignItems: 'center', gap: 1 },
  tabIcon: { fontSize: 17 },
  tabLabel: { fontSize: 10, color: '#7c6a5a', fontWeight: '600' },
  tabLabelActive: { color: '#8c5a32' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(59, 42, 30, 0.55)', justifyContent: 'flex-end' },
  modalBox: { backgroundColor: '#f5efe6', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 10, paddingBottom: Platform.OS === 'ios' ? 36 : 20 },
  modalTitle: { fontSize: 19, fontWeight: '800', color: '#3b2a1e', flex: 1 },
});
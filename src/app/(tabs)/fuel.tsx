import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, Icon, Label, Muted, Panel, ProgressBar, Screen, styles, tap } from '@/components/ui';
import { BRANDS, CUISINE_LABEL, FOOD_PRESETS, GROUP_INFO, TAG_LABEL, type FoodPreset } from '@/data/foods';
import { diffDays, todayKey } from '@/engine/dates';
import { dietModifier } from '@/engine/intensity';
import { buildMealPlan, computeTargets, GOAL_LABEL, MEAL_SLOTS, mealRhythm, slotForTime, slotShare, totalsFor, type SlotStatus } from '@/engine/nutrition';
import type { Cuisine, FoodEntry, FoodGroup, FoodTag, MealSlot } from '@/engine/types';
import { useGame } from '@/store/useGame';
import { colors } from '@/theme';

const TAG_COLOR: Record<FoodTag, string> = { whole: colors.success, processed: colors.accent, sugary: colors.danger };
const SERVINGS = [0.5, 1, 1.5, 2];
/** Rendering hundreds of rows at once is slow on phones; filters narrow the rest. */
const MAX_RESULTS = 80;
const STATUS_COLOR: Record<SlotStatus, string> = { eaten: colors.success, skipped: colors.danger, pending: colors.faint };
const slotLabel = (s: MealSlot) => MEAL_SLOTS.find((m) => m.slot === s)!.label;

function MacroBar({ label, value, target, unit, color }: { label: string; value: number; target: number; unit: string; color: string }) {
  return (
    <View style={{ flex: 1, gap: 4 }}>
      <Label>{label}</Label>
      <Text style={{ color: colors.text, fontWeight: '900' }}>{Math.round(value)}<Text style={{ color: colors.muted, fontWeight: '600' }}>/{target}{unit}</Text></Text>
      <ProgressBar value={value / target} color={color} height={6} />
    </View>
  );
}

const entrySlot = (f: FoodEntry): MealSlot => f.meal ?? slotForTime(new Date(f.time));

function AddFoodModal({ visible, initialSlot, onClose }: { visible: boolean; initialSlot: MealSlot; onClose: () => void }) {
  const addFood = useGame((s) => s.addFood);
  const [slot, setSlot] = useState<MealSlot>(initialSlot);
  const [servings, setServings] = useState(1);
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<FoodGroup | null>(null);
  const [cuisine, setCuisine] = useState<Cuisine | null>(null);
  const [mealOnly, setMealOnly] = useState(false);
  const [brand, setBrand] = useState<string | null>(null);
  const [showCustom, setShowCustom] = useState(false);
  const [custom, setCustom] = useState({ name: '', kcal: '', protein: '', carbs: '', fat: '', tag: 'whole' as FoodTag, group: 'grains' as FoodGroup });

  // Reset the slot each time the sheet opens from a different section.
  const [openedWith, setOpenedWith] = useState(initialSlot);
  if (visible && openedWith !== initialSlot) {
    setOpenedWith(initialSlot);
    setSlot(initialSlot);
  }

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return FOOD_PRESETS.filter(
      (f) =>
        (!needle || f.name.toLowerCase().includes(needle) || !!f.brand?.toLowerCase().includes(needle)) &&
        (!brand || f.brand === brand) &&
        (!group || f.group === group) &&
        (!cuisine || f.cuisine === cuisine) &&
        (!mealOnly || f.meals.includes(slot)),
    );
  }, [q, group, cuisine, brand, mealOnly, slot]);

  const addPreset = (f: FoodPreset) => {
    tap('success');
    const k = servings;
    addFood({
      name: k === 1 ? f.name : `${f.name} ×${k}`,
      kcal: Math.round(f.kcal * k),
      protein: Math.round(f.protein * k),
      carbs: Math.round(f.carbs * k),
      fat: Math.round(f.fat * k),
      tag: f.tag,
      group: f.group,
      meal: slot,
    });
    onClose();
  };

  const n = (s: string) => Math.max(0, Number(s.replace(',', '.')) || 0);
  const addCustom = () => {
    if (!custom.name.trim() || !n(custom.kcal)) return;
    addFood({ name: custom.name.trim(), kcal: n(custom.kcal), protein: n(custom.protein), carbs: n(custom.carbs), fat: n(custom.fat), tag: custom.tag, group: custom.group, meal: slot });
    setCustom({ ...custom, name: '', kcal: '', protein: '', carbs: '', fat: '' });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet">
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
        <View style={[styles.between, { padding: 16, paddingBottom: 8 }]}>
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: '900' }}>Log food</Text>
          <Pressable onPress={onClose} hitSlop={10}><Icon name="close" size={26} /></Pressable>
        </View>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 0, gap: 10 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" stickyHeaderIndices={[0]}>
          <View style={{ backgroundColor: colors.bg, gap: 8, paddingBottom: 6 }}>
            <Label>Meal</Label>
            <View style={[styles.row, { gap: 6, flexWrap: 'wrap' }]}>
              {MEAL_SLOTS.map((m) => (
                <Chip key={m.slot} label={m.label} icon={m.icon} active={slot === m.slot} onPress={() => setSlot(m.slot)} />
              ))}
            </View>
            <View style={[styles.row, { gap: 6 }]}>
              <Label>Servings</Label>
              {SERVINGS.map((s) => (
                <Chip key={s} label={`×${s}`} active={servings === s} color={colors.accent} onPress={() => setServings(s)} />
              ))}
            </View>
            <TextInput style={styles.input} placeholder={`Search ${FOOD_PRESETS.length} foods…`} placeholderTextColor={colors.faint} value={q} onChangeText={setQ} />
          </View>

          <Label>Food group</Label>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            <Chip label="All" active={!group} onPress={() => setGroup(null)} />
            {(Object.keys(GROUP_INFO) as FoodGroup[]).map((g) => (
              <Chip key={g} label={GROUP_INFO[g].label} icon={GROUP_INFO[g].icon} active={group === g} onPress={() => setGroup(group === g ? null : g)} />
            ))}
          </ScrollView>
          <Label>Category</Label>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            <Chip label="All" active={!cuisine} onPress={() => setCuisine(null)} />
            {(Object.keys(CUISINE_LABEL) as Cuisine[]).map((c) => (
              <Chip key={c} label={CUISINE_LABEL[c]} active={cuisine === c} color={colors.info} onPress={() => setCuisine(cuisine === c ? null : c)} />
            ))}
          </ScrollView>
          <Label>Chain / brand</Label>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            <Chip label="All" active={!brand} onPress={() => setBrand(null)} />
            {BRANDS.map((b) => (
              <Chip key={b} label={b} active={brand === b} color={colors.primary} onPress={() => setBrand(brand === b ? null : b)} />
            ))}
          </ScrollView>
          <View style={[styles.row, { gap: 6 }]}>
            <Chip label={`Suits ${slotLabel(slot).toLowerCase()}`} icon="filter" active={mealOnly} color={colors.accent} onPress={() => setMealOnly(!mealOnly)} />
            <Chip label="Custom food" icon="pencil" active={showCustom} onPress={() => setShowCustom(!showCustom)} />
          </View>

          {showCustom && (
            <Panel title="Custom entry" icon="pencil">
              <TextInput style={styles.input} placeholder="Food name" placeholderTextColor={colors.faint} value={custom.name} onChangeText={(t) => setCustom({ ...custom, name: t })} />
              <View style={[styles.row, { gap: 8 }]}>
                {(['kcal', 'protein', 'carbs', 'fat'] as const).map((k) => (
                  <TextInput
                    key={k}
                    style={[styles.input, { flex: 1, paddingHorizontal: 8 }]}
                    placeholder={k === 'kcal' ? 'kcal' : `${k[0].toUpperCase()} g`}
                    placeholderTextColor={colors.faint}
                    keyboardType="decimal-pad"
                    value={custom[k]}
                    onChangeText={(t) => setCustom({ ...custom, [k]: t })}
                  />
                ))}
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                {(Object.keys(GROUP_INFO) as FoodGroup[]).map((g) => (
                  <Chip key={g} label={GROUP_INFO[g].label} active={custom.group === g} onPress={() => setCustom({ ...custom, group: g })} />
                ))}
              </ScrollView>
              <View style={[styles.row, { gap: 6 }]}>
                {(Object.keys(TAG_LABEL) as FoodTag[]).map((t) => (
                  <Chip key={t} label={TAG_LABEL[t]} active={custom.tag === t} color={TAG_COLOR[t]} onPress={() => setCustom({ ...custom, tag: t })} />
                ))}
              </View>
              <Button label={`Add to ${slotLabel(slot)}`} icon="plus" disabled={!custom.name.trim() || !n(custom.kcal)} onPress={addCustom} />
            </Panel>
          )}

          <Muted style={{ fontSize: 12 }}>
            {results.length} foods{results.length > MAX_RESULTS ? ` · showing ${MAX_RESULTS}, search or filter to narrow` : ''} · tap to add to {slotLabel(slot)}{servings !== 1 ? ` (×${servings})` : ''}
          </Muted>
          <Muted style={{ fontSize: 11 }}>Values are typical servings and approximate. Branded and chain items vary by country and size, so check the packaging or menu.</Muted>
          {results.slice(0, MAX_RESULTS).map((f) => (
            <Pressable key={f.name} onPress={() => addPreset(f)}>
              <View style={[styles.row, { gap: 10, backgroundColor: colors.panel, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 12 }]}>
                <Icon name={GROUP_INFO[f.group].icon} size={20} color={TAG_COLOR[f.tag]} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontWeight: '800' }}>{f.name}</Text>
                  <Muted style={{ fontSize: 12 }}>
                    P {f.protein}g · C {f.carbs}g · F {f.fat}g · {f.brand ?? CUISINE_LABEL[f.cuisine]} · <Text style={{ color: TAG_COLOR[f.tag] }}>{TAG_LABEL[f.tag]}</Text>
                  </Muted>
                </View>
                <Text style={{ color: colors.accent, fontWeight: '900' }}>{Math.round(f.kcal * servings)}</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

export default function Fuel() {
  const g = useGame();
  const profile = g.profile!;
  const date = todayKey();
  const targets = computeTargets(profile);
  const t = totalsFor(g.foods, date);
  const water = g.water[date] ?? 0;
  const entries = g.foods.filter((f) => f.date === date).sort((a, b) => a.time - b.time);
  const impact = dietModifier(t, targets, profile.goal, true);
  const [modalSlot, setModalSlot] = useState<MealSlot | null>(null);
  const [planSlot, setPlanSlot] = useState<MealSlot>(slotForTime());
  const [shuffle, setShuffle] = useState(0);
  const remaining = targets.kcal - t.kcal;

  const daySeed = diffDays(profile.createdAt, date);
  const plan = useMemo(() => buildMealPlan(targets, profile.goal, daySeed + shuffle), [targets.kcal, profile.goal, daySeed, shuffle]);
  const planForSlot = plan.find((p) => p.slot === planSlot)!;
  const groupsToday = new Set(entries.map((f) => f.group).filter(Boolean));
  const coreGroups = (Object.keys(GROUP_INFO) as FoodGroup[]).filter((k) => GROUP_INFO[k].kind === 'nutrient');
  const rhythm = mealRhythm(t.slots ?? [], true);

  return (
    <Screen>
      <View>
        <Text style={{ color: colors.text, fontSize: 24, fontWeight: '900' }}>Fuel</Text>
        <Muted>What you eat today sets tomorrow's training intensity and your rank-trial nutrition score.</Muted>
      </View>

      <Panel title="Today" icon="fire" right={<Text style={{ color: remaining >= 0 ? colors.success : colors.danger, fontWeight: '900' }}>{remaining >= 0 ? `${remaining} kcal left` : `${-remaining} kcal over`}</Text>}>
        <Text style={{ color: colors.text, fontSize: 34, fontWeight: '900' }}>{t.kcal}<Text style={{ color: colors.muted, fontSize: 16 }}> / {targets.kcal} kcal</Text></Text>
        <ProgressBar value={t.kcal / targets.kcal} color={t.kcal > targets.kcal * 1.15 ? colors.danger : colors.accent} height={10} />
        <View style={[styles.row, { gap: 12 }]}>
          <MacroBar label="Protein" value={t.protein} target={targets.protein} unit="g" color={colors.success} />
          <MacroBar label="Carbs" value={t.carbs} target={targets.carbs} unit="g" color={colors.info} />
          <MacroBar label="Fat" value={t.fat} target={targets.fat} unit="g" color={colors.primary} />
        </View>
        <Button label={`Log ${slotLabel(slotForTime()).toLowerCase()}`} icon="plus" onPress={() => setModalSlot(slotForTime())} />
      </Panel>

      <Panel title="Food groups today" icon="shape" right={<Text style={{ color: colors.muted, fontWeight: '800', fontSize: 12 }}>{coreGroups.filter((k) => groupsToday.has(k)).length}/{coreGroups.length} core</Text>}>
        <View style={[styles.row, { flexWrap: 'wrap', gap: 6 }]}>
          {coreGroups.map((k) => {
            const on = groupsToday.has(k);
            return (
              <View key={k} style={[styles.row, { gap: 4, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8, backgroundColor: on ? colors.successSoft : colors.panelHi }]}>
                <Icon name={GROUP_INFO[k].icon} size={14} color={on ? colors.success : colors.faint} />
                <Text style={{ color: on ? colors.success : colors.faint, fontSize: 11, fontWeight: '800' }}>{GROUP_INFO[k].label}</Text>
              </View>
            );
          })}
        </View>
      </Panel>

      <Panel
        title="Meal rhythm & body impact"
        icon="human-handsup"
        tone={rhythm.level === 'irregular' ? 'accent' : rhythm.level === 'well' ? 'success' : 'default'}
        right={<Text style={{ color: rhythm.value < 0 ? colors.info : rhythm.value > 0 ? colors.success : colors.muted, fontWeight: '900' }}>{rhythm.value === 0 ? '±0%' : `${rhythm.value > 0 ? '+' : '−'}${Math.round(Math.abs(rhythm.value) * 100)}%`}</Text>}
      >
        {rhythm.slots.map((r) => {
          const info = MEAL_SLOTS.find((m) => m.slot === r.slot)!;
          return (
            <View key={r.slot} style={[styles.row, { gap: 10, alignItems: 'flex-start' }]}>
              <Icon name={info.icon} size={20} color={STATUS_COLOR[r.status]} />
              <View style={{ flex: 1 }}>
                <View style={[styles.row, { gap: 6 }]}>
                  <Text style={{ color: colors.text, fontWeight: '800' }}>{info.label}</Text>
                  <Text style={{ color: STATUS_COLOR[r.status], fontWeight: '800', fontSize: 11 }}>
                    {r.status === 'eaten' ? '✓ EATEN' : r.status === 'skipped' ? '✗ SKIPPED' : r.slot === 'snack' ? 'OPTIONAL' : 'PENDING'}
                  </Text>
                  {r.impact !== 0 && <Text style={{ color: colors.info, fontWeight: '800', fontSize: 11 }}>{Math.round(r.impact * 100)}%</Text>}
                </View>
                <Muted style={{ fontSize: 12 }}>{r.effect}</Muted>
              </View>
            </View>
          );
        })}
        <Text style={{ color: colors.text, fontWeight: '700', fontSize: 13 }}>{rhythm.summary}</Text>
        <Muted style={{ fontSize: 11 }}>All 3 main meals: body well fuelled, +3% tomorrow. Each skipped main meal: recovery suffers, −4% tomorrow (eased for safety).</Muted>
      </Panel>

      <Panel title="Impact on tomorrow" icon="speedometer" tone={impact.value > 0.1 ? 'danger' : impact.value < 0 ? 'accent' : 'success'}
        right={<Text style={{ color: impact.value > 0 ? colors.danger : impact.value < 0 ? colors.info : colors.success, fontWeight: '900', fontSize: 18 }}>{impact.value >= 0 ? '+' : ''}{Math.round(impact.value * 100)}%</Text>}>
        {impact.reasons.map((r) => (
          <Muted key={r} style={{ fontSize: 13 }}>• {r}</Muted>
        ))}
      </Panel>

      <Panel title="Food log" icon="notebook">
        {MEAL_SLOTS.map((m) => {
          const items = entries.filter((f) => entrySlot(f) === m.slot);
          const kcal = items.reduce((a, f) => a + f.kcal, 0);
          const slotTarget = Math.round(targets.kcal * slotShare(profile.goal, m.slot));
          return (
            <View key={m.slot} style={{ gap: 6, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: colors.border }}>
              <View style={styles.between}>
                <View style={[styles.row, { gap: 6, flex: 1, marginRight: 8 }]}>
                  <Icon name={m.icon} size={18} color={colors.accent} />
                  <Text style={{ color: colors.text, fontWeight: '900' }}>{m.label}</Text>
                  <Text numberOfLines={1} style={{ color: colors.faint, fontSize: 11, flexShrink: 1 }}>{m.window}</Text>
                </View>
                <Pressable hitSlop={8} onPress={() => setModalSlot(m.slot)} style={[styles.row, { gap: 2 }]}>
                  <Text style={{ color: kcal > slotTarget * 1.2 ? colors.danger : colors.muted, fontWeight: '800', fontSize: 12 }}>{kcal}/{slotTarget}</Text>
                  <Icon name="plus-circle" size={20} color={colors.primary} />
                </Pressable>
              </View>
              {items.length === 0 ? (
                <Text style={{ color: colors.faint, fontSize: 12 }}>Nothing logged.</Text>
              ) : (
                items.map((f) => (
                  <View key={f.id} style={[styles.row, { gap: 8, paddingLeft: 4 }]}>
                    <Icon name={f.group ? GROUP_INFO[f.group].icon : 'food'} size={16} color={TAG_COLOR[f.tag]} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: colors.text, fontWeight: '700' }}>{f.name}</Text>
                      <Muted style={{ fontSize: 11 }}>P {f.protein}g · C {f.carbs}g · F {f.fat}g</Muted>
                    </View>
                    <Text style={{ color: colors.text, fontWeight: '800' }}>{f.kcal}</Text>
                    <Pressable hitSlop={8} onPress={() => g.removeFood(f.id)}><Icon name="trash-can-outline" size={18} color={colors.muted} /></Pressable>
                  </View>
                ))
              )}
            </View>
          );
        })}
      </Panel>

      <Panel title="Water" icon="water" right={<Text style={{ color: colors.info, fontWeight: '900' }}>{(water / 1000).toFixed(2)} / {(targets.waterMl / 1000).toFixed(1)} L</Text>}>
        <ProgressBar value={water / targets.waterMl} color={colors.info} />
        <View style={[styles.row, { gap: 8 }]}>
          <Button small label="+250 ml" icon="cup-water" variant="ghost" onPress={() => g.addWater(250)} style={{ flex: 1 }} />
          <Button small label="+500 ml" icon="bottle-soda-outline" variant="ghost" onPress={() => g.addWater(500)} style={{ flex: 1 }} />
          <Button small label="−250" variant="ghost" onPress={() => g.addWater(-250)} />
        </View>
      </Panel>

      <Panel
        title={`Meal plan · ${GOAL_LABEL[profile.goal]}`}
        icon="silverware-variant"
        right={<Pressable hitSlop={8} onPress={() => setShuffle(shuffle + 1)} style={[styles.row, { gap: 4 }]}><Icon name="shuffle-variant" size={16} color={colors.primary} /><Text style={{ color: colors.primary, fontWeight: '800', fontSize: 12 }}>Shuffle</Text></Pressable>}
      >
        <View style={[styles.row, { gap: 6, flexWrap: 'wrap' }]}>
          {MEAL_SLOTS.map((m) => (
            <Chip key={m.slot} label={m.label} icon={m.icon} active={planSlot === m.slot} onPress={() => setPlanSlot(m.slot)} />
          ))}
        </View>
        <Muted style={{ fontSize: 12 }}>
          {planForSlot.window} · aim for ~{planForSlot.targetKcal} kcal ({Math.round(slotShare(profile.goal, planSlot) * 100)}% of your day)
        </Muted>
        {planForSlot.options.map((o, i) => (
          <View key={i} style={{ backgroundColor: colors.panelHi, borderRadius: 12, padding: 12, gap: 6 }}>
            <View style={styles.between}>
              <Text style={{ color: colors.text, fontWeight: '900' }}>Option {i + 1}</Text>
              <Text style={{ color: colors.accent, fontWeight: '900' }}>{o.kcal} kcal · P {o.protein}g</Text>
            </View>
            {o.items.map((f) => (
              <View key={f.name} style={[styles.row, { gap: 8 }]}>
                <Icon name={GROUP_INFO[f.group].icon} size={14} color={colors.muted} />
                <Text style={{ color: colors.text, flex: 1 }}>{f.name}</Text>
                <Text style={{ color: colors.muted, fontSize: 12 }}>{f.kcal}</Text>
              </View>
            ))}
            <Button
              small
              variant="ghost"
              icon="playlist-plus"
              label={`Log as ${planForSlot.label.toLowerCase()}`}
              onPress={() => {
                tap('success');
                g.logMeal(o.items.map(({ name, kcal, protein, carbs, fat, tag, group }) => ({ name, kcal, protein, carbs, fat, tag, group })), planSlot);
              }}
            />
          </View>
        ))}
        <Muted style={{ fontSize: 11 }}>BMR {targets.bmr} · TDEE {targets.tdee} · daily target {targets.kcal} kcal / {targets.protein} g protein</Muted>
      </Panel>

      <AddFoodModal visible={modalSlot !== null} initialSlot={modalSlot ?? slotForTime()} onClose={() => setModalSlot(null)} />
    </Screen>
  );
}

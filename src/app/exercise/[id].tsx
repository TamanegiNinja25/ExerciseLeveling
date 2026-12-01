import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { TempoGuide } from '@/components/TempoGuide';
import { Icon, Muted, Panel, Screen, styles } from '@/components/ui';
import {
  CATEGORY_INFO,
  formatAmount,
  getExercise,
  hasEquipment,
  ladder,
  maxTierForRank,
  MUSCLE_LABEL,
  TIER_LABEL,
} from '@/data/exercises';
import { RANK_ORDER } from '@/engine/leveling';
import { useGame } from '@/store/useGame';
import { colors } from '@/theme';

const TIER_COLOR = ['#9CA3AF', '#22C55E', '#38BDF8', '#8B5CF6', '#F59E0B', '#EF4444'];

export default function ExerciseTutorial() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const rank = useGame((s) => s.rank);
  const equipment = useGame((s) => s.profile!.equipment);
  const lifetime = useGame((s) => s.lifetime[id] ?? 0);

  let ex;
  try {
    ex = getExercise(id);
  } catch {
    return <Screen edges={['bottom']}><Muted>Exercise not found.</Muted></Screen>;
  }

  const steps = ladder(ex.category);
  const idx = steps.findIndex((e) => e.id === ex.id);
  const easier = steps.slice(0, idx).reverse().find((e) => e.tier < ex.tier);
  const harder = steps.slice(idx + 1).find((e) => e.tier > ex.tier);
  const locked = ex.tier > maxTierForRank(rank);
  const tc = TIER_COLOR[ex.tier - 1];

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: ex.name }} />

      <Panel>
        <View style={[styles.row, { gap: 12 }]}>
          <View style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: tc + '22', borderWidth: 1.5, borderColor: tc, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: tc, fontSize: 11, fontWeight: '800' }}>LV</Text>
            <Text style={{ color: tc, fontSize: 20, fontWeight: '900', marginTop: -2 }}>{ex.tier}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontWeight: '900', fontSize: 20 }}>{ex.name}</Text>
            <Muted>
              {CATEGORY_INFO[ex.category].label} · {TIER_LABEL[ex.tier]} · {ex.equipment === 'none' ? 'Bodyweight' : ex.equipment}
            </Muted>
          </View>
        </View>
        <View style={[styles.row, { gap: 6, flexWrap: 'wrap' }]}>
          {ex.muscles.map((m) => (
            <Text key={m} style={chip}>{MUSCLE_LABEL[m]}</Text>
          ))}
          <Text style={chip}>Measured in {ex.unit === 'reps' ? 'reps' : ex.unit === 'sec' ? 'seconds' : ex.unit === 'km' ? 'kilometres' : 'minutes'}</Text>
        </View>
        <Text style={{ color: colors.accent, fontWeight: '800' }}>“{ex.cue}”</Text>
        {lifetime > 0 && <Muted style={{ fontSize: 12 }}>Lifetime: {formatAmount(Math.round(lifetime * 10) / 10, ex.unit)}</Muted>}
        {locked && (
          <Text style={{ color: colors.danger, fontWeight: '800' }}>
            🔒 Level {ex.tier} unlocks at {RANK_ORDER[Math.min(5, ex.tier - 2)]}-Rank. Learn the form now and master the levels below first.
          </Text>
        )}
        {!hasEquipment(equipment, ex.equipment) && (
          <Text style={{ color: colors.accent, fontWeight: '700' }}>Needs {ex.equipment}, which isn't in your equipment profile.</Text>
        )}
      </Panel>

      <Panel title="How to do it" icon="format-list-numbered">
        {ex.tutorial.steps.map((s, i) => (
          <View key={i} style={[styles.row, { gap: 12, alignItems: 'flex-start' }]}>
            <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: colors.primary, fontWeight: '900' }}>{i + 1}</Text>
            </View>
            <Text style={[styles.text, { flex: 1, lineHeight: 21 }]}>{s}</Text>
          </View>
        ))}
      </Panel>

      {ex.tutorial.tempo && (
        <Panel title="Rep tempo" icon="metronome">
          <TempoGuide tempo={ex.tutorial.tempo} />
        </Panel>
      )}

      <Panel title="Breathing" icon="weather-windy">
        <Text style={styles.text}>{ex.tutorial.breathing}</Text>
      </Panel>

      <Panel title="Common mistakes" icon="alert-circle-outline" tone="danger">
        {ex.tutorial.mistakes.map((m) => (
          <View key={m} style={[styles.row, { gap: 8, alignItems: 'flex-start' }]}>
            <Icon name="close-circle" size={18} color={colors.danger} />
            <Text style={[styles.text, { flex: 1 }]}>{m}</Text>
          </View>
        ))}
      </Panel>

      <Panel title={`${CATEGORY_INFO[ex.category].label} progression`} icon="stairs-up">
        {easier && <LadderLink label="Easier" name={easier.name} tier={easier.tier} onPress={() => router.replace(`/exercise/${easier.id}`)} />}
        {harder && <LadderLink label="Next level" name={harder.name} tier={harder.tier} onPress={() => router.replace(`/exercise/${harder.id}`)} />}
        <Muted style={{ fontSize: 12 }}>
          Move up when you can do 3 clean sets of 12 reps (or a 60-second hold) with perfect form.
        </Muted>
      </Panel>

      <Muted style={{ fontSize: 11, textAlign: 'center' }}>Stop if you feel sharp pain. Check with a professional if you have an injury.</Muted>
    </Screen>
  );
}

function LadderLink({ label, name, tier, onPress }: { label: string; name: string; tier: number; onPress: () => void }) {
  const c = TIER_COLOR[tier - 1];
  return (
    <Pressable onPress={onPress} style={[styles.between, { backgroundColor: colors.panelHi, borderRadius: 10, padding: 10 }]}>
      <View>
        <Text style={{ color: colors.muted, fontSize: 11, fontWeight: '800' }}>{label.toUpperCase()}</Text>
        <Text style={{ color: colors.text, fontWeight: '800' }}>{name}</Text>
      </View>
      <View style={[styles.row, { gap: 6 }]}>
        <Text style={{ color: c, fontWeight: '900' }}>LV {tier}</Text>
        <Icon name="chevron-right" size={18} color={colors.muted} />
      </View>
    </Pressable>
  );
}

const chip = {
  color: colors.muted,
  backgroundColor: colors.panelHi,
  borderRadius: 6,
  paddingHorizontal: 8,
  paddingVertical: 3,
  fontSize: 12,
  fontWeight: '700',
  overflow: 'hidden',
} as const;

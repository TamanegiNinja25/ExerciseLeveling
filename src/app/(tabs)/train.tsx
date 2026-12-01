import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Chip, Icon, Label, Muted, RankBadge, Screen, styles } from '@/components/ui';
import {
  CATEGORY_INFO,
  formatAmount,
  hasEquipment,
  ladder,
  maxTierForRank,
  MUSCLE_LABEL,
  TIER_LABEL,
  type ExerciseCategory,
  type Muscle,
} from '@/data/exercises';
import { RANK_XP, WORKOUTS } from '@/data/workouts';
import { canAttempt, RANK_ORDER } from '@/engine/leveling';
import type { Rank } from '@/engine/types';
import { useGame } from '@/store/useGame';
import { colors, rankColor } from '@/theme';

type Mode = 'workouts' | 'library';

const TIER_COLOR = ['#9CA3AF', '#22C55E', '#38BDF8', '#8B5CF6', '#F59E0B', '#EF4444'];

function Segment({ mode, setMode }: { mode: Mode; setMode: (m: Mode) => void }) {
  const items: { m: Mode; label: string; icon: string }[] = [
    { m: 'workouts', label: 'Workouts', icon: 'dumbbell' },
    { m: 'library', label: 'Exercise levels', icon: 'stairs-up' },
  ];
  return (
    <View style={{ flexDirection: 'row', backgroundColor: colors.panel, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 4 }}>
      {items.map((i) => (
        <Pressable
          key={i.m}
          onPress={() => setMode(i.m)}
          style={[styles.row, { flex: 1, justifyContent: 'center', gap: 6, paddingVertical: 9, borderRadius: 9, backgroundColor: mode === i.m ? colors.primary : 'transparent' }]}
        >
          <Icon name={i.icon} size={16} color={mode === i.m ? '#fff' : colors.muted} />
          <Text style={{ color: mode === i.m ? '#fff' : colors.muted, fontWeight: '800' }}>{i.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function Library() {
  const playerRank = useGame((s) => s.rank);
  const equipment = useGame((s) => s.profile!.equipment);
  const lifetime = useGame((s) => s.lifetime);
  const [cat, setCat] = useState<ExerciseCategory>('push');
  const maxTier = maxTierForRank(playerRank);
  const list = useMemo(() => ladder(cat), [cat]);

  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {(Object.keys(CATEGORY_INFO) as ExerciseCategory[]).map((c) => (
          <Chip key={c} label={CATEGORY_INFO[c].label} icon={CATEGORY_INFO[c].icon} active={cat === c} onPress={() => setCat(c)} />
        ))}
      </ScrollView>
      <Muted>{CATEGORY_INFO[cat].desc} Your {playerRank}-Rank unlocks levels 1–{maxTier}. Tap any exercise for a step-by-step tutorial.</Muted>

      {list.map((e, i) => {
        const locked = e.tier > maxTier;
        const noGear = !hasEquipment(equipment, e.equipment);
        const done = lifetime[e.id] ?? 0;
        const tierColor = TIER_COLOR[e.tier - 1];
        const newTier = i === 0 || list[i - 1].tier !== e.tier;
        return (
          <View key={e.id} style={{ gap: 6 }}>
            {newTier && (
              <View style={[styles.row, { gap: 8, marginTop: i === 0 ? 0 : 6 }]}>
                <View style={{ height: 1, flex: 1, backgroundColor: colors.border }} />
                <Text style={{ color: tierColor, fontWeight: '900', fontSize: 12, letterSpacing: 1 }}>
                  LV {e.tier} · {TIER_LABEL[e.tier].toUpperCase()}{locked ? ' · 🔒' : ''}
                </Text>
                <View style={{ height: 1, flex: 1, backgroundColor: colors.border }} />
              </View>
            )}
            <Pressable onPress={() => router.push(`/exercise/${e.id}`)}>
              <View style={[styles.row, { gap: 12, backgroundColor: colors.panel, borderRadius: 12, borderWidth: 1, borderColor: locked ? colors.border : tierColor + '55', padding: 12, opacity: locked ? 0.55 : 1 }]}>
                <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: tierColor + '22', borderWidth: 1, borderColor: tierColor, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: tierColor, fontWeight: '900' }}>{e.tier}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontWeight: '800' }}>{e.name}</Text>
                  <Muted style={{ fontSize: 12 }} numberOfLines={1}>
                    {e.muscles.map((m) => MUSCLE_LABEL[m]).join(', ')}
                    {e.equipment !== 'none' ? ` · ${e.equipment}` : ''}
                    {done > 0 ? ` · ${formatAmount(Math.round(done * 10) / 10, e.unit)} lifetime` : ''}
                  </Muted>
                </View>
                {locked ? (
                  <View style={{ alignItems: 'flex-end' }}>
                    <Icon name="lock" size={16} color={colors.muted} />
                    <Text style={{ color: colors.muted, fontSize: 10, fontWeight: '700' }}>{RANK_ORDER[Math.min(5, e.tier - 2)]}-Rank</Text>
                  </View>
                ) : noGear ? (
                  <Icon name="dumbbell" size={16} color={colors.faint} />
                ) : (
                  <Icon name="chevron-right" size={20} color={colors.muted} />
                )}
              </View>
            </Pressable>
          </View>
        );
      })}
    </>
  );
}

function Workouts() {
  const level = useGame((s) => s.level);
  const playerRank = useGame((s) => s.rank);
  const equipment = useGame((s) => s.profile!.equipment);
  const sessions = useGame((s) => s.sessions);
  const [rank, setRank] = useState<Rank | null>(null);
  const [muscle, setMuscle] = useState<Muscle | null>(null);
  const [ownedOnly, setOwnedOnly] = useState(true);

  const list = useMemo(
    () =>
      WORKOUTS.filter((w) => (!rank || w.rank === rank) && (!muscle || w.focus.includes(muscle)) && (!ownedOnly || hasEquipment(equipment, w.equipment))),
    [rank, muscle, ownedOnly, equipment],
  );
  const completedCount = (id: string) => sessions.filter((s) => s.workoutId === id).length;

  return (
    <>
      <Muted>Ranked workouts from E to S. You can attempt workouts up to one rank above your own ({playerRank}-Rank). Reps also count toward today's quest.</Muted>
      <Label>Rank</Label>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        <Chip label="All" active={!rank} onPress={() => setRank(null)} />
        {RANK_ORDER.map((r) => (
          <Chip key={r} label={`${r}-Rank`} active={rank === r} color={rankColor[r]} onPress={() => setRank(rank === r ? null : r)} />
        ))}
      </ScrollView>
      <Label>Muscle group</Label>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        <Chip label="All" active={!muscle} onPress={() => setMuscle(null)} />
        {(Object.keys(MUSCLE_LABEL) as Muscle[]).map((m) => (
          <Chip key={m} label={MUSCLE_LABEL[m]} active={muscle === m} onPress={() => setMuscle(muscle === m ? null : m)} />
        ))}
      </ScrollView>
      <View style={[styles.row, { gap: 6 }]}>
        <Chip label="My equipment only" icon="filter" active={ownedOnly} onPress={() => setOwnedOnly(!ownedOnly)} color={colors.accent} />
      </View>

      {list.length === 0 && <Muted>No workouts match these filters.</Muted>}

      {list.map((w) => {
        const locked = !canAttempt(playerRank, w.rank);
        const count = completedCount(w.id);
        return (
          <Pressable key={w.id} onPress={() => router.push(`/workout/${w.id}`)}>
            <View style={{ backgroundColor: colors.panel, borderRadius: 14, borderWidth: 1, borderColor: locked ? colors.border : rankColor[w.rank] + '66', padding: 14, gap: 6, opacity: locked ? 0.55 : 1 }}>
              <View style={styles.between}>
                <View style={[styles.row, { gap: 10, flex: 1 }]}>
                  <RankBadge rank={w.rank} size={32} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '900', fontSize: 16 }}>{w.name}</Text>
                    <Muted style={{ fontSize: 12 }}>
                      {w.minutes} min · {w.focus.map((f) => MUSCLE_LABEL[f]).join(', ')}
                    </Muted>
                  </View>
                </View>
                {locked ? (
                  <View style={[styles.row, { gap: 4 }]}>
                    <Icon name="lock" size={16} color={colors.muted} />
                    <Text style={{ color: colors.muted, fontWeight: '700', fontSize: 12 }}>{RANK_ORDER[RANK_ORDER.indexOf(w.rank) - 1]}-Rank</Text>
                  </View>
                ) : (
                  <Text style={{ color: colors.accent, fontWeight: '900' }}>+{Math.round(RANK_XP[w.rank] * (1 + level * 0.02))} XP</Text>
                )}
              </View>
              <Muted style={{ fontSize: 13 }}>{w.description}</Muted>
              <View style={[styles.row, { gap: 10 }]}>
                <Text style={{ color: colors.faint, fontSize: 12, fontWeight: '700' }}>
                  {w.equipment === 'none' ? 'BODYWEIGHT' : w.equipment.toUpperCase()}
                </Text>
                {count > 0 && <Text style={{ color: colors.success, fontSize: 12, fontWeight: '700' }}>✓ Completed ×{count}</Text>}
              </View>
            </View>
          </Pressable>
        );
      })}
    </>
  );
}

export default function Train() {
  const [mode, setMode] = useState<Mode>('workouts');
  return (
    <Screen>
      <Text style={{ color: colors.text, fontSize: 24, fontWeight: '900' }}>Training</Text>
      <Segment mode={mode} setMode={setMode} />
      {mode === 'workouts' ? <Workouts /> : <Library />}
    </Screen>
  );
}

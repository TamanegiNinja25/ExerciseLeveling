import { Text, View } from 'react-native';
import { Empty, Icon, Label, Muted, Panel, ProgressBar, RankBadge, Screen, styles } from '@/components/ui';
import { formatShort, todayKey } from '@/engine/dates';
import { rankForLevel, RANK_THRESHOLDS } from '@/engine/leveling';
import {
  isEligible,
  liveReadiness,
  nextRank,
  READINESS_LABEL,
  READINESS_PASS,
  READINESS_WEIGHTS,
  upcomingWeeklyUpdate,
} from '@/engine/ranks';
import type { Readiness, ReadinessBreakdown, WeeklyReport } from '@/engine/types';
import { useGame } from '@/store/useGame';
import { colors } from '@/theme';

const KEYS = Object.keys(READINESS_LABEL) as (keyof ReadinessBreakdown)[];

function Breakdown({ r }: { r: Readiness }) {
  return (
    <View style={{ gap: 8 }}>
      {KEYS.map((k) => (
        <View key={k} style={{ gap: 3 }}>
          <View style={styles.between}>
            <Text style={{ color: colors.text, fontWeight: '800' }}>
              {READINESS_LABEL[k].name} <Text style={{ color: colors.faint, fontSize: 12 }}>×{Math.round(READINESS_WEIGHTS[k] * 100)}%</Text>
            </Text>
            <Text style={{ color: colors.text, fontWeight: '800' }}>{Math.round(r.breakdown[k] * 100)}%</Text>
          </View>
          <ProgressBar value={r.breakdown[k]} height={6} color={r.breakdown[k] >= 0.8 ? colors.success : r.breakdown[k] >= 0.5 ? colors.accent : colors.danger} />
          <Muted style={{ fontSize: 11 }}>{READINESS_LABEL[k].desc}</Muted>
        </View>
      ))}
    </View>
  );
}

function FactorHeadline({ factor }: { factor: number }) {
  const pass = factor >= READINESS_PASS;
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: pass ? colors.success : colors.accent, fontSize: 36, fontWeight: '900' }}>
        {factor}<Text style={{ color: colors.muted, fontSize: 16 }}> / 100</Text>
      </Text>
      <View>
        <ProgressBar value={factor / 100} height={10} color={pass ? colors.success : colors.accent} />
        <View style={{ position: 'absolute', left: `${READINESS_PASS}%`, top: -3, width: 2, height: 16, backgroundColor: colors.text }} />
      </View>
      <Muted style={{ fontSize: 12 }}>The marker is the {READINESS_PASS}-point pass line.</Muted>
    </View>
  );
}

function ReportCard({ w }: { w: WeeklyReport }) {
  return (
    <Panel
      title={`Week of ${formatShort(w.from)} – ${formatShort(w.to)}`}
      icon="calendar-week"
      tone={w.review ? (w.review.passed ? 'success' : 'accent') : 'default'}
      right={<Text style={{ color: colors.text, fontWeight: '900' }}>{w.readiness.factor}/100</Text>}
    >
      {w.review && (
        <View style={[styles.row, { gap: 8 }]}>
          <RankBadge rank={w.review.from} size={22} />
          <Icon name={w.review.passed ? 'arrow-right-bold' : 'close-thick'} size={16} color={w.review.passed ? colors.success : colors.danger} />
          <RankBadge rank={w.review.to} size={22} />
          <Text style={{ color: w.review.passed ? colors.success : colors.danger, fontWeight: '900' }}>
            {w.review.passed ? 'PROMOTED' : 'NOT YET: re-checked next Monday'}
          </Text>
        </View>
      )}
      <View style={[styles.row, { gap: 6 }]}>
        {[
          { v: w.cleared, l: 'Cleared', c: colors.success },
          { v: w.partial, l: 'Partial', c: colors.accent },
          { v: w.missed, l: 'Missed', c: colors.danger },
          { v: w.rest, l: 'Recovery', c: colors.info },
        ].map((x) => (
          <View key={x.l} style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ color: x.c, fontSize: 18, fontWeight: '900' }}>{x.v}</Text>
            <Text style={{ color: colors.muted, fontSize: 10, fontWeight: '700' }}>{x.l}</Text>
          </View>
        ))}
      </View>
      <Muted style={{ fontSize: 12 }}>
        Avg intensity ×{w.avgIntensity.toFixed(2)} · Net XP {w.netXp >= 0 ? '+' : ''}{w.netXp}
      </Muted>
      {w.readiness.tips.map((t) => (
        <Muted key={t} style={{ fontSize: 12 }}>• {t}</Muted>
      ))}
    </Panel>
  );
}

export default function Weekly() {
  const g = useGame();
  const today = todayKey();
  const eligible = isEligible(g);
  const target = nextRank(g.rank);
  const live = liveReadiness(g, today);
  const nextUpdate = upcomingWeeklyUpdate(g, today);
  const gate = target ? RANK_THRESHOLDS.find((r) => r.rank === target) : undefined;
  const latest = g.weekly[0];

  return (
    <Screen edges={['bottom']}>
      <Panel title="How rank-ups work" icon="information-outline">
        <Muted>
          Levels make you eligible for the next rank. Every Monday a weekly update scores your last 7 days with a level-up factor that
          estimates whether your body can handle harder training. Score {READINESS_PASS}+ and you're promoted one rank. If not, you
          stay where you are and the next weekly update checks again.
        </Muted>
      </Panel>

      <Panel
        title={eligible && target ? `${target}-Rank trial: in progress` : 'Current rank'}
        icon="shield-sword"
        right={<Text style={{ color: colors.muted, fontWeight: '800', fontSize: 12 }}>Next update · {formatShort(nextUpdate)}</Text>}
      >
        <View style={[styles.row, { gap: 10 }]}>
          <RankBadge rank={g.rank} size={40} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontWeight: '900', fontSize: 16 }}>{g.rank}-Rank · Lv. {g.level}</Text>
            <Muted style={{ fontSize: 12 }}>
              {!target
                ? 'Maximum rank reached.'
                : eligible
                  ? `Your level qualifies for ${rankForLevel(g.level)}-Rank. Promotions happen one rank per weekly update.`
                  : `${target}-Rank trial unlocks at Lv. ${gate?.minLevel}.`}
            </Muted>
          </View>
        </View>
        <Label>Live level-up factor (last 7 days)</Label>
        <FactorHeadline factor={live.factor} />
        <Breakdown r={live} />
        {live.tips.map((t) => (
          <Muted key={t} style={{ fontSize: 13 }}>• {t}</Muted>
        ))}
      </Panel>

      {latest ? (
        <>
          <Label>History</Label>
          {g.weekly.map((w) => <ReportCard key={w.id} w={w} />)}
        </>
      ) : (
        <Empty icon="calendar-week" text={`Your first weekly update arrives on ${formatShort(nextUpdate)}.`} />
      )}
    </Screen>
  );
}

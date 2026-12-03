import { useEffect, useState } from 'react';
import { Platform, Switch, Text, View } from 'react-native';
import { GlowText } from '@/components/Flame';
import { Button, Label, Muted, Panel, ProgressBar, Screen, styles } from '@/components/ui';
import { formatAmount } from '@/data/exercises';
import { paceLabel, RUN_CADENCE, RUN_SPEED_MS } from '@/engine/activity';
import { todayKey } from '@/engine/dates';
import { useGame } from '@/store/useGame';
import { colors } from '@/theme';
import { enableAutoActivity, startTracking, stopTracking } from '@/tracking';

const clock = (sec: number) => {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  return `${h ? `${h}:` : ''}${String(m).padStart(h ? 2 : 1, '0')}:${String(s).padStart(2, '0')}`;
};

export default function Track() {
  const g = useGame();
  const session = g.tracking;
  const today = g.days[todayKey()];
  const activity = g.activity?.[todayKey()];
  const runTask = today?.tasks.find((t) => t.exerciseId === 'run');
  const walkTask = today?.tasks.find((t) => t.exerciseId === 'walk');
  const [now, setNow] = useState(Date.now());
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!session) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [session]);

  const elapsed = session ? (now - session.startedAt) / 1000 : 0;
  const running = !!session && session.movingSec > 0 && (session.km * 1000) / session.movingSec >= RUN_SPEED_MS;

  const start = async () => {
    setBusy(true);
    setMessage(null);
    const r = await startTracking();
    setBusy(false);
    if (!r.ok) setMessage(r.reason);
    else if (!r.background) setMessage(Platform.OS === 'ios' ? 'Tip: allow "Always" location so tracking continues with the screen off.' : null);
  };

  const stop = async () => {
    setBusy(true);
    await stopTracking();
    setBusy(false);
  };

  const toggleAuto = async (v: boolean) => {
    if (v && !(await enableAutoActivity())) {
      setMessage('Motion & fitness permission is needed to count steps.');
      return;
    }
    g.updateSettings({ autoActivity: v });
  };

  return (
    <Screen edges={['bottom']}>
      <View style={{ alignItems: 'center', gap: 2 }}>
        <GlowText size={22}>{session ? (running ? 'RUNNING' : 'TRACKING') : 'WALK / RUN TRACKER'}</GlowText>
        <Muted style={{ textAlign: 'center' }}>
          Carry your phone while you walk or run. Running distance fills your Run bar and walking time fills your Walk bar.
        </Muted>
      </View>

      <Panel tone={session ? 'success' : 'default'}>
        <View style={[styles.row, { justifyContent: 'space-around' }]}>
          <Stat label="Distance" value={`${(session?.km ?? 0).toFixed(2)} km`} />
          <Stat label="Time" value={clock(elapsed)} />
          <Stat label="Pace" value={session ? paceLabel(session.km, session.movingSec) : '–'} />
        </View>
        <View style={[styles.row, { justifyContent: 'space-around' }]}>
          <Stat label="Running" value={`${(session?.runKm ?? 0).toFixed(2)} km`} color={colors.accent} />
          <Stat label="Walking" value={`${Math.floor((session?.walkSec ?? 0) / 60)} min`} color={colors.info} />
          <Stat label="GPS fixes" value={`${session?.points ?? 0}`} />
        </View>
        {session ? (
          <Button label={busy ? 'Stopping…' : 'Stop tracking'} icon="stop-circle" variant="danger" disabled={busy} onPress={stop} />
        ) : (
          <Button label={busy ? 'Starting…' : 'Start tracking'} icon="map-marker-path" variant="success" disabled={busy || Platform.OS === 'web'} onPress={start} />
        )}
        {message && <Text style={{ color: colors.accent, fontWeight: '700' }}>{message}</Text>}
        <Muted style={{ fontSize: 11 }}>
          Faster than 6.5 km/h counts as running; slower movement counts as walking. Tracking continues with the screen off
          {Platform.OS === 'android' ? ' (you\'ll see a "Tracking your walk / run" notification)' : ''}. GPS points stay on your phone.
        </Muted>
      </Panel>

      <Panel title="Today's quest" icon="sword-cross">
        {runTask && (
          <View style={{ gap: 4 }}>
            <View style={styles.between}>
              <Text style={styles.text}>Run</Text>
              <Text style={{ color: colors.text, fontWeight: '800' }}>{formatAmount(runTask.done, 'km')} / {formatAmount(runTask.target, 'km')}</Text>
            </View>
            <ProgressBar value={runTask.done / runTask.target} color={colors.accent} />
          </View>
        )}
        {walkTask && (
          <View style={{ gap: 4 }}>
            <View style={styles.between}>
              <Text style={styles.text}>Brisk walk</Text>
              <Text style={{ color: colors.text, fontWeight: '800' }}>{formatAmount(walkTask.done, 'min')} / {formatAmount(walkTask.target, 'min')}</Text>
            </View>
            <ProgressBar value={walkTask.done / walkTask.target} color={colors.info} />
          </View>
        )}
        {!runTask && !walkTask && <Muted>Today's quest has no run or walk task, but your activity is still logged below.</Muted>}
      </Panel>

      <Panel title="Today's activity" icon="shoe-print">
        <View style={[styles.row, { justifyContent: 'space-around' }]}>
          <Stat label="Steps" value={(activity?.steps ?? 0).toLocaleString()} />
          <Stat label="Run" value={`${(activity?.runKm ?? 0).toFixed(2)} km`} color={colors.accent} />
          <Stat label="Walk" value={`${Math.floor(activity?.walkMin ?? 0)} min`} color={colors.info} />
        </View>
      </Panel>

      <Panel title="Auto-detect walking & running" icon="walk">
        <View style={styles.between}>
          <Text style={[styles.text, { flex: 1 }]}>Count steps automatically</Text>
          <Switch value={!!g.settings.autoActivity} onValueChange={toggleAuto} trackColor={{ true: colors.primary, false: colors.border }} thumbColor="#fff" />
        </View>
        <Muted style={{ fontSize: 12 }}>
          {Platform.OS === 'ios'
            ? 'Uses your iPhone\'s step history, so walks count even when the app is closed (as walking time). Start a tracked session for running distance.'
            : `Counts steps while the app is open: ${RUN_CADENCE}+ steps/min counts as running, slower as walking. Android only reports steps while the app is open, so use "Start tracking" for walks with the app in your pocket.`}
        </Muted>
      </Panel>
    </Screen>
  );
}

function Stat({ label, value, color = colors.text }: { label: string; value: string; color?: string }) {
  return (
    <View style={{ alignItems: 'center', minWidth: 90 }}>
      <Text style={{ color, fontWeight: '900', fontSize: 20, fontVariant: ['tabular-nums'] }}>{value}</Text>
      <Label>{label}</Label>
    </View>
  );
}

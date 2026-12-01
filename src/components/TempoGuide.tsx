/**
 * Animated rep-tempo coach: a marker travels down (lowering), pauses, then
 * rises (lifting) at the exercise's prescribed tempo while the phase name
 * counts along. With OS reduce-motion on, only the phase legend is shown.
 */
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Text, View } from 'react-native';
import { colors } from '../theme';
import { Button, Muted, styles } from './ui';

const ND = Platform.OS !== 'web';
type Phase = 'ready' | 'down' | 'hold' | 'up' | 'top';

const PHASE_LABEL: Record<Phase, string> = { ready: 'Ready', down: 'LOWER', hold: 'PAUSE', up: 'LIFT', top: 'RESET' };
const PHASE_COLOR: Record<Phase, string> = { ready: colors.muted, down: colors.info, hold: colors.accent, up: colors.success, top: colors.muted };

export function TempoGuide({ tempo }: { tempo: [number, number, number] }) {
  const [down, hold, up] = tempo;
  const pos = useRef(new Animated.Value(0)).current;
  const active = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [phase, setPhase] = useState<Phase>('ready');
  const [reps, setReps] = useState(0);
  const [running, setRunning] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => {});
    return () => stop();
  }, []);

  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(() => active.current && fn(), ms));

  const cycle = () => {
    setPhase('down');
    Animated.timing(pos, { toValue: 1, duration: down * 1000, easing: Easing.inOut(Easing.quad), useNativeDriver: ND }).start(({ finished }) => {
      if (!finished || !active.current) return;
      setPhase('hold');
      later(() => {
        setPhase('up');
        Animated.timing(pos, { toValue: 0, duration: Math.max(150, up * 1000), easing: Easing.inOut(Easing.quad), useNativeDriver: ND }).start(({ finished: f }) => {
          if (!f || !active.current) return;
          setReps((r) => r + 1);
          setPhase('top');
          later(cycle, 500);
        });
      }, hold * 1000);
    });
  };

  const start = () => {
    active.current = true;
    setRunning(true);
    setReps(0);
    pos.setValue(0);
    cycle();
  };

  function stop() {
    active.current = false;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    pos.stopAnimation();
    setRunning(false);
    setPhase('ready');
  }

  const legend = [
    { label: 'Lower', s: down, c: colors.info },
    { label: 'Pause', s: hold, c: colors.accent },
    { label: 'Lift', s: up, c: colors.success },
  ];
  const TRACK = 120;

  return (
    <View style={{ gap: 10 }}>
      <View style={[styles.row, { gap: 8 }]}>
        {legend.map((l) => (
          <View key={l.label} style={{ flex: 1, alignItems: 'center', backgroundColor: l.c + '1F', borderRadius: 10, paddingVertical: 8 }}>
            <Text style={{ color: l.c, fontWeight: '900', fontSize: 18 }}>{l.s}s</Text>
            <Text style={{ color: colors.muted, fontSize: 11, fontWeight: '700' }}>{l.label.toUpperCase()}</Text>
          </View>
        ))}
      </View>
      {!reduceMotion && (
        <View style={[styles.row, { gap: 16, justifyContent: 'center' }]}>
          <View style={{ width: 14, height: TRACK + 28, borderRadius: 7, backgroundColor: colors.panelHi, alignItems: 'center', paddingTop: 0 }}>
            <Animated.View
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: PHASE_COLOR[phase],
                transform: [{ translateY: pos.interpolate({ inputRange: [0, 1], outputRange: [0, TRACK] }) }],
              }}
            />
          </View>
          <View style={{ width: 140, alignItems: 'center' }}>
            <Text style={{ color: PHASE_COLOR[phase], fontSize: 30, fontWeight: '900', letterSpacing: 2 }}>{PHASE_LABEL[phase]}</Text>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>Reps: {reps}</Text>
          </View>
        </View>
      )}
      {!reduceMotion &&
        (running ? (
          <Button label="Stop tempo guide" icon="stop" variant="ghost" small onPress={stop} />
        ) : (
          <Button label="Start tempo guide" icon="metronome" small onPress={start} />
        ))}
      <Muted style={{ fontSize: 12 }}>Follow the marker: down while you lower, still during the pause, up while you lift.</Muted>
    </View>
  );
}

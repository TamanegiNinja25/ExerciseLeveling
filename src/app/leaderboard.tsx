import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { Button, Chip, Empty, Icon, Label, Muted, Panel, RankBadge, Screen, styles } from '@/components/ui';
import { fetchBoard, joinBoard, leaveBoard, syncScore, weeklyXp, type BoardEntry, type BoardKind } from '@/leaderboard';
import { useGame } from '@/store/useGame';
import { colors } from '@/theme';

const MEDAL = ['#F59E0B', '#C0C7D6', '#CD7F32'];

export default function Leaderboard() {
  const g = useGame();
  const social = g.social;
  const [kind, setKind] = useState<BoardKind>('all');
  const [rows, setRows] = useState<BoardEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [nickname, setNickname] = useState(social?.nickname || g.profile?.name || '');
  const [busy, setBusy] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await syncScore(true);
      setRows(await fetchBoard(kind));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [kind]);

  useEffect(() => {
    void load();
  }, [load]);

  const join = async () => {
    setBusy(true);
    try {
      await joinBoard(nickname);
      await load();
    } catch {
      // The error is stored on social.lastError and shown below.
    } finally {
      setBusy(false);
    }
  };

  const leave = async () => {
    setBusy(true);
    try {
      await leaveBoard();
      setConfirmLeave(false);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const myIndex = rows?.findIndex((r) => r.player_id === social?.playerId) ?? -1;
  const value = (r: BoardEntry) => (kind === 'week' ? r.weekly_xp : r.total_xp);

  return (
    <Screen edges={['bottom']}>
      {!social?.joined ? (
        <Panel title="Join the leaderboard" icon="podium" tone="accent">
          <Muted>
            Compete with other players. Joining is optional. Only your <Text style={{ color: colors.text, fontWeight: '800' }}>nickname, level, rank, total XP, streaks and XP this week</Text> are
            shared. Your food log, photos, weight and body data never leave your phone.
          </Muted>
          <Label>Public nickname (3–20 characters)</Label>
          <TextInput style={styles.input} value={nickname} onChangeText={setNickname} maxLength={20} placeholder="Nickname" placeholderTextColor={colors.faint} autoCorrect={false} />
          {social?.lastError ? <Text style={{ color: colors.danger, fontWeight: '700' }}>{social.lastError === 'nickname taken' ? 'That nickname is taken. Try another.' : social.lastError}</Text> : null}
          <Button label={busy ? 'Joining…' : 'Join leaderboard'} icon="account-plus" variant="accent" disabled={busy || nickname.trim().length < 3} onPress={join} />
        </Panel>
      ) : (
        <Panel title="You" icon="account-star" tone="success">
          <View style={styles.between}>
            <View>
              <Text style={{ color: colors.text, fontWeight: '900', fontSize: 18 }}>{social.nickname}</Text>
              <Muted style={{ fontSize: 12 }}>
                Lv. {g.level} · {g.rank}-Rank · {g.totalXp.toLocaleString()} XP · +{weeklyXp(g).toLocaleString()} this week
              </Muted>
            </View>
            <Text style={{ color: colors.accent, fontWeight: '900', fontSize: 22 }}>{myIndex >= 0 ? `#${myIndex + 1}` : '—'}</Text>
          </View>
          <Muted style={{ fontSize: 11 }}>
            {social.lastSubmit ? `Synced ${new Date(social.lastSubmit).toLocaleTimeString()}` : 'Not synced yet'} · Your progress syncs automatically.
          </Muted>
          {confirmLeave ? (
            <View style={[styles.row, { gap: 8 }]}>
              <Button small label="Cancel" variant="ghost" onPress={() => setConfirmLeave(false)} style={{ flex: 1 }} />
              <Button small label="Remove me" variant="danger" disabled={busy} onPress={leave} style={{ flex: 1 }} />
            </View>
          ) : (
            <Button small label="Leave leaderboard" icon="account-remove" variant="ghost" onPress={() => setConfirmLeave(true)} />
          )}
        </Panel>
      )}

      <View style={[styles.row, { gap: 8 }]}>
        <Chip label="All-time XP" icon="trophy" active={kind === 'all'} onPress={() => setKind('all')} />
        <Chip label="This week" icon="trending-up" active={kind === 'week'} color={colors.success} onPress={() => setKind('week')} />
        <View style={{ flex: 1 }} />
        <Pressable onPress={load} hitSlop={10} accessibilityLabel="Refresh">
          {loading ? <ActivityIndicator color={colors.primary} /> : <Icon name="refresh" color={colors.primary} />}
        </Pressable>
      </View>
      <Muted style={{ fontSize: 12 }}>
        {kind === 'week' ? 'Who improved the most: XP earned over the last 7 days, after penalties.' : 'Total XP earned since each player started.'}
      </Muted>

      {error && <Text style={{ color: colors.danger }}>Couldn't load the leaderboard: {error}</Text>}
      {rows && rows.length === 0 && <Empty icon="podium" text="No players yet. Be the first to join!" />}

      {rows?.map((r, i) => {
        const me = r.player_id === social?.playerId;
        return (
          <View
            key={r.player_id}
            style={[styles.row, { gap: 12, backgroundColor: me ? colors.primarySoft : colors.panel, borderRadius: 12, borderWidth: 1, borderColor: me ? colors.primary : colors.border, padding: 12 }]}
          >
            <Text style={{ width: 34, textAlign: 'center', color: MEDAL[i] ?? colors.muted, fontWeight: '900', fontSize: i < 3 ? 20 : 16 }}>{i + 1}</Text>
            <RankBadge rank={r.rank} size={28} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: '800' }} numberOfLines={1}>
                {r.nickname}{me ? ' (you)' : ''}
              </Text>
              <Muted style={{ fontSize: 11 }}>Lv. {r.level} · 🔥 {r.streak} day streak · best {r.best_streak}</Muted>
            </View>
            <Text style={{ color: kind === 'week' ? colors.success : colors.accent, fontWeight: '900' }}>
              {kind === 'week' ? '+' : ''}{value(r).toLocaleString()}
            </Text>
          </View>
        );
      })}
    </Screen>
  );
}

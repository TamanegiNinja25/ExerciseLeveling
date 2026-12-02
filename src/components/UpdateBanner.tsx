import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useGame } from '../store/useGame';
import { colors } from '../theme';
import { APP_VERSION, availableUpdate, openUpdate } from '../updates';
import { Button, Icon, Muted, Panel, styles } from './ui';

/** "Update available" card shown on the Status screen until dismissed. */
export function UpdateBanner() {
  const updates = useGame((s) => s.updates);
  const setUpdates = useGame((s) => s.setUpdates);
  const [showNotes, setShowNotes] = useState(false);
  const info = availableUpdate(updates);
  if (!info || updates?.dismissedVersion === info.version) return null;

  return (
    <Panel tone="success">
      <View style={[styles.row, { gap: 10 }]}>
        <Icon name="arrow-up-bold-circle" size={28} color={colors.success} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.text, fontWeight: '900' }}>Update available: v{info.version}</Text>
          <Muted style={{ fontSize: 12 }}>You have v{APP_VERSION}. It installs over your current app and keeps your progress.</Muted>
        </View>
        <Pressable hitSlop={10} onPress={() => setUpdates({ dismissedVersion: info.version })} accessibilityLabel="Dismiss update">
          <Icon name="close" size={18} color={colors.muted} />
        </Pressable>
      </View>
      {showNotes && info.notes ? <Muted style={{ fontSize: 12 }}>{info.notes}</Muted> : null}
      <View style={[styles.row, { gap: 8 }]}>
        <Button small label={showNotes ? 'Hide notes' : "What's new"} variant="ghost" onPress={() => setShowNotes(!showNotes)} style={{ flex: 1 }} />
        <Button small label="Download" icon="download" variant="success" onPress={() => openUpdate(info)} style={{ flex: 1 }} />
      </View>
    </Panel>
  );
}

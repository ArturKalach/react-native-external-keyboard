import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Focus } from 'react-native-external-keyboard';
import {
  Button,
  Legend,
  Screen,
  Stage,
  StatusBanner,
  UIText,
  colors,
  palette,
  radius,
  space,
} from '../../ui';

const FocusTrapContent = ({ onClose }: { onClose: () => void }) => (
  <View style={styles.overlay}>
    <Focus.Trap forceLock style={styles.dialog}>
      <View style={styles.dialogHeader}>
        <UIText accessibilityRole="header" variant="heading">
          Focus trapped
        </UIText>
        <UIText variant="description" tone="secondary">
          Keyboard and screen reader focus is locked inside this area. The
          background content is unreachable until the dialog closes.
        </UIText>
      </View>
      <View style={styles.dialogActions}>
        <Button
          title="Confirm"
          variant="primary"
          onPress={() => console.log('confirmed')}
        />
        <Button title="Cancel" variant="secondary" onPress={onClose} />
      </View>
    </Focus.Trap>
  </View>
);

export const FocusLockExample = () => {
  const [shown, setShown] = React.useState(false);

  return (
    <Focus.Frame style={styles.flex}>
      <SafeAreaView style={styles.flex} edges={['bottom']}>
        <Screen
          scroll={false}
          description="A dialog keeps keyboard and screen-reader focus inside until it closes. Open it, then press Tab."
          contentStyle={styles.flex}
        >
          <Legend
            items={[
              {
                label: 'focused',
                color: colors.state.accent,
                ringColor: palette.ink,
              },
              {
                label: 'trapped area',
                variant: 'ring',
                color: palette.ink,
              },
              { label: 'unreachable', color: palette.navy },
            ]}
          />

          <Stage style={styles.stage}>
            <View style={styles.cards}>
              <BackgroundCard
                title="Outside button A"
                description="Reachable only while the dialog is closed"
              />
              <BackgroundCard
                title="Outside button B"
                description="Also unreachable while the trap is active"
              />
            </View>
            <Button
              title="Open focus trap"
              variant="onStage"
              onPress={() => setShown(true)}
            />
          </Stage>

          <StatusBanner
            active={shown}
            message={
              shown
                ? 'Dialog open: Tab stays inside the trapped area'
                : 'Dialog closed: Tab visits both buttons and Open'
            }
          />
        </Screen>

        {shown && <FocusTrapContent onClose={() => setShown(false)} />}
      </SafeAreaView>
    </Focus.Frame>
  );
};

const BackgroundCard = ({
  title,
  description,
}: {
  title: string;
  description: string;
}) => (
  <View style={styles.card}>
    <UIText variant="bodyStrong" tone="onStage">
      {title}
    </UIText>
    <UIText variant="caption" tone="onStageMuted">
      {description}
    </UIText>
    <Button
      title="Interact"
      variant="onStage"
      onPress={() => console.log(`${title} pressed`)}
    />
  </View>
);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stage: { flex: 1, justifyContent: 'space-between', gap: space.lg },
  cards: { gap: space.md },
  card: {
    gap: space.sm,
    padding: space.md + 2,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border.onStage,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.surface.stageDark,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
  },
  dialog: {
    width: '100%',
    gap: space.lg + 4,
    padding: space.xl,
    borderRadius: radius.lg,
    borderWidth: 3,
    borderColor: colors.state.accent,
    backgroundColor: colors.surface.card,
  },
  dialogHeader: { gap: space.sm },
  dialogActions: { gap: space.sm + 2 },
});

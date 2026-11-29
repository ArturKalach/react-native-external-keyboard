import { StyleSheet, Text, View } from 'react-native';
import { K } from 'react-native-external-keyboard';
import { Button } from '../atoms/Button';
import { colors, space, typography } from '../tokens';

export type NavFooterStep = { label: string; onPress: () => void };

export type NavFooterProps = {
  prev?: NavFooterStep;
  next?: NavFooterStep;
  /** Extra bottom padding, such as the safe-area inset. */
  bottomInset?: number;
  /** iOS focus group of the two buttons, so `Tab` reaches the footer in one stop. */
  groupIdentifier?: string;
};

/** Prev / Next footer. A missing step renders as visible, readable, non-focusable text. */
export const NavFooter = ({
  prev,
  next,
  bottomInset = 0,
  groupIdentifier,
}: NavFooterProps) => (
  <View
    collapsable={false}
    style={[styles.footer, { paddingBottom: bottomInset + space.md }]}
  >
    <K.GroupIdentifierProvider groupIdentifier={groupIdentifier}>
      <Step step={prev} caption="‹ Prev" align="start" />
      <Step step={next} caption="Next ›" align="end" />
    </K.GroupIdentifierProvider>
  </View>
);

const Step = ({
  step,
  caption,
  align,
}: {
  step?: NavFooterStep;
  caption: string;
  align: 'start' | 'end';
}) => {
  if (!step) {
    return (
      <View style={styles.slot}>
        <Text
          style={[styles.disabled, align === 'end' && styles.end]}
          accessibilityState={{ disabled: true }}
        >
          {caption}
        </Text>
      </View>
    );
  }
  return (
    <Button
      variant="ghost"
      title={caption}
      subtitle={step.label}
      align={align}
      accessibilityLabel={`${caption.replace(/[‹›]/g, '').trim()}: ${
        step.label
      }`}
      onPress={step.onPress}
      style={styles.slot}
    />
  );
};

const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    backgroundColor: colors.surface.page,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border.subtle,
  },
  slot: { flex: 1 },
  disabled: {
    ...typography.bodyStrong,
    color: colors.text.disabled,
    paddingHorizontal: space.lg,
  },
  end: { textAlign: 'right' },
});

import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { UIText } from '../atoms/Text';
import { space } from '../tokens';

export type SectionProps = PropsWithChildren<{
  title: string;
  /** Short note on the right of the title, such as "start ⇄ end". */
  sub?: string;
  /** Uppercase label style instead of a title, for list groups. */
  label?: boolean;
  style?: StyleProp<ViewStyle>;
}>;

/** Titled group of content. The title is a header for screen readers. */
export const Section = ({
  title,
  sub,
  label,
  style,
  children,
}: SectionProps) => (
  <View style={[styles.section, style]}>
    <View style={styles.head}>
      <UIText
        accessibilityRole="header"
        variant={label ? 'label' : 'title'}
        tone={label ? 'secondary' : 'primary'}
        style={styles.title}
      >
        {title}
      </UIText>
      {sub ? (
        <UIText variant="caption" tone="secondary">
          {sub}
        </UIText>
      ) : null}
    </View>
    {children}
  </View>
);

const styles = StyleSheet.create({
  section: { gap: space.sm },
  head: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space.md,
  },
  title: { flexShrink: 1 },
});

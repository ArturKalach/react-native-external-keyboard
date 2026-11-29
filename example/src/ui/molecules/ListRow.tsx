import type { ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Pressable } from 'react-native-external-keyboard';
import { UIText } from '../atoms/Text';
import { colors, palette, radius, space } from '../tokens';

export type ListRowProps = {
  title: string;
  description?: string;
  /** Leading mark, such as a `Badge`. */
  leading?: ReactNode;
  onPress: () => void;
};

/** Navigation row: leading mark, title, description, and a chevron. */
export const ListRow = ({
  title,
  description,
  leading,
  onPress,
}: ListRowProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityHint={description}
    haloCornerRadius={radius.md}
    defaultFocusHighlightEnabled={false}
    onPress={onPress}
    style={({ pressed, focused }) => [
      styles.row,
      pressed && styles.rowPressed,
      focused && Platform.OS === 'android' && styles.rowFocused,
    ]}
  >
    {leading}
    <View style={styles.texts}>
      <UIText variant="bodyStrong">{title}</UIText>
      {description ? (
        <UIText variant="caption" tone="secondary">
          {description}
        </UIText>
      ) : null}
    </View>
    <UIText
      tone="secondary"
      style={styles.chevron}
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      ›
    </UIText>
  </Pressable>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderWidth: 2,
    borderColor: 'transparent',
    // Matches the list card's corners, so the ring of the first and last rows follows them.
    borderRadius: radius.md,
    backgroundColor: colors.surface.card,
  },
  rowPressed: { backgroundColor: colors.surface.subtle },
  rowFocused: { borderColor: palette.azure },
  texts: { flex: 1, gap: space.xxs },
  chevron: { fontSize: 22, lineHeight: 26 },
});

import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Dot } from '../atoms/Dot';
import { UIText } from '../atoms/Text';
import { colors, palette, radius, space } from '../tokens';

export type StatusBannerProps = {
  message: string;
  /** Highlights the banner, for example right after a redirect. */
  active?: boolean;
  /** Mark color while active; defaults to azure. */
  dotColor?: string;
  /** Announces message changes to screen readers. */
  live?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** One-line status of a demo, such as "Focus Coffee, then press ↓". */
export const StatusBanner = ({
  message,
  active,
  dotColor = palette.azure,
  live = true,
  style,
}: StatusBannerProps) => (
  <View
    accessibilityLiveRegion={live ? 'polite' : 'none'}
    style={[styles.banner, active && styles.bannerActive, style]}
  >
    <Dot
      variant="filled"
      color={active ? dotColor : colors.state.inactive}
      ringColor={active ? palette.ink : colors.state.inactive}
      size={10}
    />
    <UIText
      variant="bodyStrong"
      tone={active ? 'accent' : 'primary'}
      style={styles.text}
    >
      {message}
    </UIText>
  </View>
);

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm + 2,
    paddingVertical: space.md,
    paddingHorizontal: space.md + 2,
    borderRadius: radius.sm + 2,
    borderWidth: 1,
    borderColor: colors.surface.subtle,
    backgroundColor: colors.surface.subtle,
  },
  bannerActive: {
    borderColor: palette.azure,
    backgroundColor: colors.surface.activeSoft,
  },
  text: { flex: 1 },
});

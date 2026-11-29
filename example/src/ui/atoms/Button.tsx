import { forwardRef, type ReactNode } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  Pressable,
  type KeyboardFocus,
  type KeyboardPressableProps,
} from 'react-native-external-keyboard';
import { colors, palette, radius, space, typography } from '../tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'onStage';

type VariantStyle = {
  bg: string;
  pressedBg: string;
  text: string;
  subtitle: string;
  border: string;
  /** Android focus ring (iOS uses the system halo). At least 3:1 against the button and its surroundings. */
  focusRing: string;
};

const VARIANTS: Record<ButtonVariant, VariantStyle> = {
  primary: {
    bg: palette.azure,
    pressedBg: palette.azureDeep,
    text: colors.text.onAccent,
    subtitle: colors.text.onStageMuted,
    border: palette.azure,
    focusRing: palette.ink,
  },
  secondary: {
    bg: palette.platinum,
    pressedBg: palette.gray200,
    text: colors.text.primary,
    subtitle: colors.text.secondary,
    border: palette.platinum,
    focusRing: palette.azure,
  },
  ghost: {
    bg: 'transparent',
    pressedBg: palette.platinum,
    text: colors.text.accent,
    subtitle: colors.text.secondary,
    border: 'transparent',
    focusRing: palette.azure,
  },
  onStage: {
    bg: palette.white,
    pressedBg: palette.platinum,
    text: colors.text.primary,
    subtitle: colors.text.accent,
    border: palette.white,
    focusRing: palette.ink,
  },
};

export type ButtonProps = Omit<
  KeyboardPressableProps,
  'style' | 'children' | 'containerStyle' | 'ref'
> & {
  title: string;
  subtitle?: string;
  variant?: ButtonVariant;
  align?: 'start' | 'center' | 'end';
  leading?: ReactNode;
  trailing?: ReactNode;
  /** Outer (native focus container) style, for layout such as `flex: 1`. */
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
};

/** Keyboard-focusable button: Space / Enter press, iOS halo, Android focus ring. */
export const Button = forwardRef<KeyboardFocus | View, ButtonProps>(
  function Button(
    {
      title,
      subtitle,
      variant = 'primary',
      align = 'center',
      leading,
      trailing,
      style,
      contentStyle,
      disabled,
      ...props
    },
    ref
  ) {
    const v = VARIANTS[variant];
    const justify =
      align === 'start'
        ? 'flex-start'
        : align === 'end'
        ? 'flex-end'
        : 'center';

    return (
      <Pressable
        ref={ref}
        accessibilityRole="button"
        accessibilityState={{ disabled: !!disabled }}
        haloCornerRadius={radius.sm}
        defaultFocusHighlightEnabled={false}
        {...props}
        disabled={disabled}
        containerStyle={style}
        style={({ pressed, focused }) => [
          styles.button,
          {
            justifyContent: justify,
            backgroundColor: v.bg,
            borderColor: v.border,
          },
          pressed && { backgroundColor: v.pressedBg },
          focused && Platform.OS === 'android' && { borderColor: v.focusRing },
          contentStyle,
        ]}
      >
        {leading}
        <View style={styles.texts}>
          <Text
            style={[
              styles.title,
              { color: disabled ? colors.text.disabled : v.text },
              align === 'center' && styles.center,
            ]}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[
                styles.subtitle,
                { color: v.subtitle },
                align === 'center' && styles.center,
              ]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
        {trailing}
      </Pressable>
    );
  }
);

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: 44,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm + 2,
    borderRadius: radius.sm,
    borderWidth: 2,
  },
  texts: { flexShrink: 1, gap: space.xxs },
  title: { ...typography.bodyStrong },
  subtitle: { ...typography.caption },
  center: { textAlign: 'center' },
});

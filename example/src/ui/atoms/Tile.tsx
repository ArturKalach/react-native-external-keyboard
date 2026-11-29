import { forwardRef, type ReactNode } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import {
  Pressable,
  type KeyboardFocus,
  type KeyboardPressableProps,
} from 'react-native-external-keyboard';
import { colors, palette, radius, space, typography } from '../tokens';

/**
 * - `default`: outlined tile on the stage
 * - `target`: ink veil, for targets and highlighted destinations
 * - `muted`: dashed outline, for skipped or unreachable stops
 */
export type TileKind = 'default' | 'target' | 'muted';

export type TileState = { focused?: boolean; pressed?: boolean };

/**
 * Tile styles for a stage, also for screens that render a raw `Pressable` (render modes, custom content).
 * Focus fills the tile with platinum (5.5:1 against the stage) and switches its text to ink.
 */
export const tileStyle = (
  kind: TileKind = 'default',
  { focused, pressed }: TileState = {}
): StyleProp<ViewStyle> => [
  styles.tile,
  kind === 'target' && styles.target,
  kind === 'muted' && styles.muted,
  focused && styles.focused,
  pressed && styles.pressed,
];

export const tileTextStyle = (
  kind: TileKind = 'default',
  { focused }: TileState = {}
): StyleProp<TextStyle> => [
  styles.title,
  focused && styles.titleFocused,
  kind === 'muted' && !focused && styles.titleMuted,
];

export const tileTagStyle = ({
  focused,
}: TileState = {}): StyleProp<TextStyle> => [
  styles.tag,
  focused && styles.tagFocused,
];

export type TileProps = Omit<
  KeyboardPressableProps,
  'style' | 'children' | 'containerStyle' | 'ref'
> & {
  title?: string;
  /** Small uppercase line under the title, such as "GUIDE TARGET". */
  tag?: string;
  kind?: TileKind;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  /** Custom content; receives the focus and press state. */
  children?: ReactNode | ((state: Required<TileState>) => ReactNode);
};

/** Focusable tile on a blueprint `Stage`. */
export const Tile = forwardRef<KeyboardFocus | View, TileProps>(function Tile(
  { title, tag, kind = 'default', style, contentStyle, children, ...props },
  ref
) {
  return (
    <Pressable
      ref={ref}
      haloEffect={false}
      defaultFocusHighlightEnabled={false}
      {...props}
      containerStyle={style}
      style={({ focused, pressed }) => [
        tileStyle(kind, { focused, pressed }),
        contentStyle,
      ]}
      renderContent={({ focused, pressed }) => (
        <>
          {title ? (
            <Text style={tileTextStyle(kind, { focused })}>{title}</Text>
          ) : null}
          {tag ? <Text style={tileTagStyle({ focused })}>{tag}</Text> : null}
          {typeof children === 'function'
            ? children({ focused: !!focused, pressed: !!pressed })
            : children}
        </>
      )}
    />
  );
});

/** Static, non-focusable tile with the same look, for diagrams. */
export const TileFrame = ({
  kind = 'default',
  focused,
  style,
  children,
}: {
  kind?: TileKind;
  focused?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}) => <View style={[tileStyle(kind, { focused }), style]}>{children}</View>;

const styles = StyleSheet.create({
  tile: {
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border.onStage,
    backgroundColor: 'transparent',
  },
  target: {
    borderColor: palette.white,
    backgroundColor: colors.surface.stageDark,
  },
  muted: { borderStyle: 'dashed', borderColor: colors.border.onStage },
  focused: {
    borderStyle: 'solid',
    borderColor: colors.state.focusRing,
    backgroundColor: colors.state.focus,
  },
  pressed: { borderColor: colors.state.accent },
  title: {
    ...typography.bodyStrong,
    color: colors.text.onStage,
    textAlign: 'center',
  },
  titleFocused: { color: colors.text.primary },
  titleMuted: { color: colors.text.onStageMuted },
  tag: {
    ...typography.label,
    fontSize: 11,
    marginTop: space.xxs,
    color: colors.text.onStageMuted,
    textAlign: 'center',
  },
  tagFocused: { color: colors.text.primary },
});

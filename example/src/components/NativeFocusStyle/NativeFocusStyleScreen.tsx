import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Pressable } from 'react-native-external-keyboard';
import {
  Screen,
  UIText,
  colors,
  fontFamily,
  palette,
  space,
  typography,
} from '../../ui';

// The halo is the subject here, so the cards sit on the white page: an azure stage would hide
// the default iOS halo (system blue, 1.4:1 against azure). Each tint is 3:1 or more against white.
const RAIL = colors.border.subtle;
const SYSTEM_BLUE = '#0a84ff';
const TINT_ORANGE = '#c2410c';
const TINT_GREEN = '#15803d';

type Variant = 'default' | 'tint' | 'expanded' | 'custom';

const CARDS: {
  variant: Variant;
  title: string;
  code: string;
  accent: string; // drives comet / node / focus wash
  tintProp?: string; // value passed to tintColor (undefined = system default)
}[] = [
  {
    variant: 'default',
    title: 'Default halo',
    code: '<Pressable />',
    accent: SYSTEM_BLUE,
  },
  {
    variant: 'tint',
    title: 'tintColor',
    code: `tintColor="${TINT_ORANGE}"`,
    accent: TINT_ORANGE,
    tintProp: TINT_ORANGE,
  },
  {
    variant: 'expanded',
    title: 'Expanded halo',
    code: 'haloExpendX={16} haloExpendY={16}',
    accent: TINT_GREEN,
    tintProp: TINT_GREEN,
  },
  {
    variant: 'custom',
    title: 'Custom ring',
    code: 'haloEffect={false} + focusStyle',
    accent: palette.ink,
  },
];

const CARD_H = 84;
const CARD_RADIUS = 12;
const GAP = 24;
const RAIL_W = 34;
const RAIL_CX = 17;
const DOT_R = 9;
const nodeY = (i: number) => i * (CARD_H + GAP) + CARD_H / 2;

export const NativeFocusStyleScreen = () => {
  const [focused, setFocused] = useState<number | null>(null);

  const t = useRef(new Animated.Value(0)).current;
  const cometOn = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (focused == null) {
      Animated.timing(cometOn, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }).start();
      return;
    }
    pop.setValue(0.6);
    Animated.parallel([
      Animated.timing(cometOn, {
        toValue: 1,
        duration: 140,
        useNativeDriver: true,
      }),
      Animated.spring(t, {
        toValue: focused,
        useNativeDriver: true,
        speed: 13,
        bounciness: 7,
      }),
      Animated.spring(pop, {
        toValue: 1,
        useNativeDriver: true,
        speed: 12,
        bounciness: 12,
      }),
    ]).start();
  }, [focused, cometOn, t, pop]);

  const onNav = (index: number, isFocused: boolean) =>
    setFocused((cur) => (isFocused ? index : cur === index ? null : cur));

  const cometColor = focused != null ? CARDS[focused]!.accent : SYSTEM_BLUE;

  return (
    <Screen description="Tab through the buttons: each shows a different native focus halo. iOS draws the halo; Android shows its system highlight.">
      <View style={styles.body}>
        {/* Left rail with a comet that follows the focused button. */}
        <View style={styles.rail}>
          <View style={styles.railLine} />
          {CARDS.map((c, i) => {
            const active = focused === i;
            return (
              <View
                key={c.variant}
                style={[
                  styles.node,
                  {
                    top: nodeY(i) - DOT_R,
                    borderColor: active ? c.accent : RAIL,
                  },
                  active && { backgroundColor: c.accent },
                ]}
              />
            );
          })}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.comet,
              {
                opacity: cometOn,
                transform: [
                  {
                    translateY: t.interpolate({
                      inputRange: CARDS.map((_, i) => i),
                      outputRange: CARDS.map((_, i) => nodeY(i)),
                    }),
                  },
                  { scale: pop },
                ],
              },
            ]}
          >
            <View style={[styles.cometCore, { backgroundColor: cometColor }]} />
          </Animated.View>
        </View>

        <View style={styles.cards}>
          {CARDS.map((c, i) => (
            <HaloCard
              key={c.variant}
              index={i}
              focused={focused === i}
              onNav={onNav}
              {...c}
            />
          ))}
        </View>
      </View>

      <UIText variant="caption" tone="secondary">
        The comet on the left tracks keyboard focus; the halo around each button
        is the native effect those props produce.
      </UIText>
    </Screen>
  );
};

const HaloCard = ({
  index,
  variant,
  title,
  code,
  accent,
  tintProp,
  focused,
  onNav,
}: {
  index: number;
  variant: Variant;
  title: string;
  code: string;
  accent: string;
  tintProp?: string;
  focused: boolean;
  onNav: (index: number, isFocused: boolean) => void;
}) => {
  const expanded = variant === 'expanded';
  const custom = variant === 'custom';
  // The halo radius isn't inferred from the card's borderRadius — set it explicitly
  // so the ring matches the rounded card. An opaque border makes RN render via the
  // image-border path, which zeroes the view's layer.cornerRadius, so UIKit's default
  // (unset-radius) halo would otherwise be square. The expanded variant also pads the
  // ring via haloExpend*.
  return (
    <Pressable
      onFocusChange={(isFocused) => onNav(index, isFocused)}
      tintColor={tintProp}
      haloEffect={!custom}
      haloExpendX={expanded ? 16 : undefined}
      haloExpendY={expanded ? 16 : undefined}
      haloCornerRadius={expanded ? 16 : CARD_RADIUS}
      defaultFocusHighlightEnabled={custom ? false : undefined}
      focusStyle={custom ? styles.customRing : undefined}
      style={[
        styles.card,
        focused && { backgroundColor: accent + '14', borderColor: accent },
      ]}
    >
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardCode}>{code}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  body: { flexDirection: 'row' },
  rail: { width: RAIL_W, height: nodeY(CARDS.length - 1) + CARD_H / 2 },
  railLine: {
    position: 'absolute',
    left: RAIL_CX,
    top: nodeY(0),
    height: nodeY(CARDS.length - 1) - nodeY(0),
    borderLeftWidth: 2,
    borderStyle: 'dashed',
    borderColor: RAIL,
  },
  node: {
    position: 'absolute',
    left: RAIL_CX - DOT_R + 1,
    width: DOT_R * 2,
    height: DOT_R * 2,
    borderRadius: DOT_R,
    borderWidth: 2,
    backgroundColor: colors.surface.page,
  },
  comet: {
    position: 'absolute',
    top: -DOT_R,
    left: RAIL_CX - DOT_R + 1,
    width: DOT_R * 2,
    height: DOT_R * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cometCore: {
    width: DOT_R * 2,
    height: DOT_R * 2,
    borderRadius: DOT_R,
    borderWidth: 3,
    borderColor: palette.white,
    shadowColor: palette.ink,
    shadowOpacity: 0.5,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },

  cards: { flex: 1, gap: GAP },
  card: {
    height: CARD_H,
    borderRadius: CARD_RADIUS,
    borderWidth: 2,
    borderColor: colors.border.strong,
    backgroundColor: colors.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs + 1,
  },
  cardTitle: { ...typography.title, color: colors.text.primary },
  cardCode: {
    fontFamily: fontFamily.mono,
    fontSize: 12.5,
    color: colors.text.secondary,
  },

  customRing: {
    borderWidth: 3,
    borderColor: palette.ink,
    backgroundColor: colors.surface.card,
  },
});

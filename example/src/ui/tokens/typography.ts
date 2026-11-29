import { Platform, type TextStyle } from 'react-native';

export const fontFamily = {
  mono: Platform.select({ ios: 'Menlo', default: 'monospace' }),
};

/** Text variants. Sizes stay at 12 or more so every role keeps its contrast readable. */
export const typography = {
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  title: { fontSize: 16, lineHeight: 22, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 21, fontWeight: '400' },
  bodyStrong: { fontSize: 15, lineHeight: 21, fontWeight: '600' },
  description: { fontSize: 14, lineHeight: 20, fontWeight: '400' },
  caption: { fontSize: 12.5, lineHeight: 17, fontWeight: '500' },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  code: { fontSize: 13, lineHeight: 18, fontFamily: fontFamily.mono },
} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;

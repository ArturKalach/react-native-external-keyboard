import { Text, type TextProps } from 'react-native';
import { colors, typography, type TypographyVariant } from '../tokens';

export type TextTone = keyof typeof colors.text;

export type UITextProps = TextProps & {
  variant?: TypographyVariant;
  tone?: TextTone;
  align?: 'left' | 'center' | 'right';
};

/** Text with a typography variant and a contrast-checked color role. */
export const UIText = ({
  variant = 'body',
  tone = 'primary',
  align,
  style,
  ...props
}: UITextProps) => (
  <Text
    {...props}
    style={[
      typography[variant],
      { color: colors.text[tone] },
      align ? { textAlign: align } : null,
      style,
    ]}
  />
);

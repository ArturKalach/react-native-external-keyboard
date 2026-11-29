import type { PropsWithChildren, ReactNode } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { UIText } from '../atoms/Text';
import { colors, space } from '../tokens';

export type ScreenProps = PropsWithChildren<{
  /** Intro text under the navigation header. A string, or rich text built with `UIText`. */
  description?: ReactNode;
  /** `false` renders a plain `View`, for screens that manage their own scrolling or overlays. */
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}>;

/** White page with an optional description and a vertical stack of content. */
export const Screen = ({
  description,
  scroll = true,
  contentStyle,
  children,
}: ScreenProps) => {
  const body = (
    <>
      {typeof description === 'string' ? (
        <UIText variant="description" tone="secondary">
          {description}
        </UIText>
      ) : (
        description
      )}
      {children}
    </>
  );

  if (!scroll) {
    return (
      <View style={[styles.root, styles.content, contentStyle]}>{body}</View>
    );
  }

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, contentStyle]}
      keyboardShouldPersistTaps="handled"
    >
      {body}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface.page },
  content: { padding: space.lg, paddingBottom: space.xxl, gap: space.lg },
});

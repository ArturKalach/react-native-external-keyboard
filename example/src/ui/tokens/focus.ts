import { Platform } from 'react-native';
import { palette } from './colors';

// Android-only focus borders. On iOS the system focus halo draws the indicator, so these resolve to `undefined`.
// Azure on white is 6.3:1 and ink on white 20:1, above the 3:1 needed for a focus indicator.
export const ANDROID_FOCUS_STYLE = Platform.select({
  android: { borderWidth: 2, borderColor: palette.azure, borderRadius: 12 },
});

export const ANDROID_SECONDARY_FOCUS_STYLE = Platform.select({
  android: { borderWidth: 2, borderColor: palette.ink, borderRadius: 12 },
});

import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import type { HapticKind } from './types';

export function haptic(kind: HapticKind) {
  if (Platform.OS === 'web') return;
  switch (kind) {
    case 'tick':
      Haptics.selectionAsync().catch(() => {});
      break;
    case 'light':
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      break;
    case 'medium':
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      break;
    case 'heavy':
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
      break;
    case 'success':
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      break;
  }
}

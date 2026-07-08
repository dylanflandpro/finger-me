import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { registerServiceWorker } from './src/pwa';
import { FingerGameScreen } from './src/screens/FingerGameScreen';
import { MenuScreen, type ToolId } from './src/screens/MenuScreen';
import { CoinFlipScreen } from './src/tools/CoinFlipScreen';
import { DiceScreen } from './src/tools/DiceScreen';
import { COLORS } from './src/theme';
import type { GameDef } from './src/types';

type Screen =
  | { type: 'menu' }
  | { type: 'game'; game: GameDef }
  | { type: 'tool'; tool: ToolId };

const TOOL_TITLES: Record<ToolId, string> = {
  coin: '🪙 Pile ou Face',
  dice: '🎲 Dé',
};

export default function App() {
  const [screen, setScreen] = useState<Screen>({ type: 'menu' });

  useEffect(() => {
    registerServiceWorker();
  }, []);

  const headerTitle =
    screen.type === 'game'
      ? `${screen.game.emoji} ${screen.game.title}`
      : screen.type === 'tool'
        ? TOOL_TITLES[screen.tool]
        : null;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <StatusBar style="light" />
        {headerTitle !== null && (
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => setScreen({ type: 'menu' })}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
              <Text style={styles.backText}>‹</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{headerTitle}</Text>
            <View style={styles.headerSpacer} />
          </View>
        )}
        {screen.type === 'menu' && (
          <MenuScreen
            onOpenGame={(game) => setScreen({ type: 'game', game })}
            onOpenTool={(tool) => setScreen({ type: 'tool', tool })}
          />
        )}
        {screen.type === 'game' && <FingerGameScreen game={screen.game} />}
        {screen.type === 'tool' && screen.tool === 'coin' && <CoinFlipScreen />}
        {screen.type === 'tool' && screen.tool === 'dice' && <DiceScreen />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    color: COLORS.text,
    fontSize: 26,
    lineHeight: 30,
    fontWeight: '600',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
  },
  headerSpacer: {
    width: 36,
  },
});

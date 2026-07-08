import { useCallback, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { FingerArena } from '../components/FingerArena';
import { COLORS } from '../theme';
import type { Finger, GameDef } from '../types';

type Props = {
  game: GameDef;
};

export function FingerGameScreen({ game }: Props) {
  const [optionValue, setOptionValue] = useState(game.option?.default ?? 0);

  const decide = useCallback(
    (fingers: Finger[]) => game.decide(fingers, optionValue),
    [game, optionValue],
  );

  const minFingers = game.option?.minFingersFromValue
    ? Math.max(game.minFingers, optionValue)
    : game.minFingers;

  return (
    <View style={styles.container}>
      {game.option && (
        <View style={styles.optionRow}>
          <Text style={styles.optionTitle}>{game.option.title}</Text>
          <View style={styles.chips}>
            {game.option.values.map((value) => (
              <TouchableOpacity
                key={value}
                style={[styles.chip, value === optionValue && styles.chipActive]}
                onPress={() => setOptionValue(value)}>
                <Text
                  style={[
                    styles.chipText,
                    value === optionValue && styles.chipTextActive,
                  ]}>
                  {game.option?.format(value)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
      {/* key force un reset complet de l'arène quand l'option change */}
      <FingerArena
        key={optionValue}
        minFingers={minFingers}
        instruction={game.instruction}
        decide={decide}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  optionTitle: {
    color: COLORS.textDim,
    fontSize: 15,
    fontWeight: '600',
  },
  chips: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  chipText: {
    color: COLORS.textDim,
    fontSize: 16,
    fontWeight: '700',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
});

import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { haptic } from '../haptics';
import { COLORS } from '../theme';

// Positions des points pour chaque valeur, sur une grille 3x3 (indices 0..8)
const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function DiceFace({ value }: { value: number }) {
  const pips = PIPS[value];
  return (
    <View style={styles.grid}>
      {Array.from({ length: 9 }, (_, index) => (
        <View key={index} style={styles.cell}>
          {pips.includes(index) && <View style={styles.pip} />}
        </View>
      ))}
    </View>
  );
}

export function DiceScreen() {
  const [value, setValue] = useState(6);
  const [rolling, setRolling] = useState(false);
  const [settled, setSettled] = useState(false);
  const scale = useRef(new Animated.Value(1)).current;
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const roll = useCallback(() => {
    if (rolling) return;
    setRolling(true);
    setSettled(false);
    timers.current.forEach(clearTimeout);
    timers.current = [];

    let t = 0;
    let gap = 80;
    let previous = value;
    while (gap < 420) {
      let next = 1 + Math.floor(Math.random() * 6);
      if (next === previous) next = (next % 6) + 1;
      previous = next;
      const shown = next;
      timers.current.push(
        setTimeout(() => {
          setValue(shown);
          haptic('tick');
        }, t),
      );
      t += gap;
      gap *= 1.16;
    }
    timers.current.push(
      setTimeout(() => {
        setValue(1 + Math.floor(Math.random() * 6));
        setRolling(false);
        setSettled(true);
        haptic('success');
        scale.setValue(0.75);
        Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 4 }).start();
      }, t + 180),
    );
  }, [rolling, value, scale]);

  return (
    <View style={styles.container}>
      <TouchableOpacity activeOpacity={0.8} onPress={roll}>
        <Animated.View style={[styles.dice, { transform: [{ scale }] }]}>
          <DiceFace value={value} />
        </Animated.View>
      </TouchableOpacity>
      <Text style={styles.hint}>
        {rolling ? 'Le dé roule…' : settled ? `Résultat : ${value} !` : 'Touchez le dé pour le lancer'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 40,
  },
  dice: {
    width: 180,
    height: 180,
    borderRadius: 32,
    backgroundColor: '#F2F4FF',
    padding: 22,
  },
  grid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '33.33%',
    height: '33.33%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pip: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#1A1E33',
  },
  hint: {
    color: COLORS.textDim,
    fontSize: 16,
    fontWeight: '600',
  },
});

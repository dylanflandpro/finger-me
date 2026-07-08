import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { haptic } from '../haptics';
import { COLORS } from '../theme';

type Face = 'PILE' | 'FACE';

export function CoinFlipScreen() {
  const [face, setFace] = useState<Face>('PILE');
  const [spinning, setSpinning] = useState(false);
  const [settled, setSettled] = useState(false);
  const scale = useRef(new Animated.Value(1)).current;
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const flip = useCallback(() => {
    if (spinning) return;
    setSpinning(true);
    setSettled(false);
    timers.current.forEach(clearTimeout);
    timers.current = [];

    let t = 0;
    let gap = 70;
    let current: Face = face;
    while (gap < 420) {
      current = current === 'PILE' ? 'FACE' : 'PILE';
      const next = current;
      timers.current.push(
        setTimeout(() => {
          setFace(next);
          haptic('tick');
        }, t),
      );
      t += gap;
      gap *= 1.16;
    }
    const result: Face = Math.random() < 0.5 ? 'PILE' : 'FACE';
    timers.current.push(
      setTimeout(() => {
        setFace(result);
        setSettled(true);
        setSpinning(false);
        haptic('success');
        scale.setValue(0.7);
        Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 4 }).start();
      }, t + 180),
    );
  }, [spinning, face, scale]);

  return (
    <View style={styles.container}>
      <TouchableOpacity activeOpacity={0.8} onPress={flip}>
        <Animated.View style={[styles.coin, { transform: [{ scale }] }]}>
          <Text style={styles.coinText}>{face}</Text>
        </Animated.View>
      </TouchableOpacity>
      <Text style={styles.hint}>
        {spinning ? 'La pièce tourne…' : settled ? `Résultat : ${face} !` : 'Touchez la pièce pour la lancer'}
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
  coin: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#FFD740',
    borderWidth: 8,
    borderColor: '#FFB300',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinText: {
    fontSize: 36,
    fontWeight: '900',
    color: '#7A4F00',
    letterSpacing: 2,
  },
  hint: {
    color: COLORS.textDim,
    fontSize: 16,
    fontWeight: '600',
  },
});

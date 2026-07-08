import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text } from 'react-native';

import type { FingerStatus } from '../types';

const SIZE = 108;

type Props = {
  x: number;
  y: number;
  color: string;
  status: FingerStatus;
  label?: string;
};

export function TouchCircle({ x, y, color, status, label }: Props) {
  const pulse = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(0.4)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // apparition du cercle
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 5 }),
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }),
    ]).start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.18,
          duration: 620,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 620,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, scale, opacity]);

  useEffect(() => {
    if (status === 'winner') {
      Animated.parallel([
        Animated.spring(scale, { toValue: 1.45, useNativeDriver: true, friction: 4 }),
        Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]).start();
    } else if (status === 'highlight') {
      Animated.spring(scale, { toValue: 1.22, useNativeDriver: true, friction: 5 }).start();
    } else if (status === 'eliminated') {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0.14, duration: 350, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 0.85, duration: 350, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 5 }),
        Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]).start();
    }
  }, [status, scale, opacity]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.container,
        {
          left: x - SIZE / 2,
          top: y - SIZE / 2,
          opacity,
          transform: [{ scale }],
        },
      ]}>
      <Animated.View
        style={[
          styles.ring,
          { borderColor: color, transform: [{ scale: pulse }] },
        ]}
      />
      <Animated.View style={[styles.disc, { backgroundColor: color }]} />
      {label ? <Text style={styles.label}>{label}</Text> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: 5,
  },
  disc: {
    position: 'absolute',
    width: SIZE - 34,
    height: SIZE - 34,
    borderRadius: (SIZE - 34) / 2,
    opacity: 0.35,
  },
  label: {
    fontSize: 34,
    fontWeight: '800',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowRadius: 6,
  },
});

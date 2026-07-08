import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  GestureResponderEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { haptic } from '../haptics';
import { COLORS, FINGER_COLORS } from '../theme';
import type { Decider, Finger, FingerVisual, Step } from '../types';
import { TouchCircle } from './TouchCircle';

type Phase = 'idle' | 'countdown' | 'resolving' | 'done';

const STABILIZE_MS = 900;
const COUNTDOWN_FROM = 3;
const COUNTDOWN_TICK_MS = 650;

type Props = {
  minFingers: number;
  instruction: string;
  decide: Decider;
};

export function FingerArena({ minFingers, instruction, decide }: Props) {
  const [fingers, setFingers] = useState<Record<number, Finger>>({});
  const [visuals, setVisuals] = useState<Record<number, FingerVisual>>({});
  const [phase, setPhase] = useState<Phase>('idle');
  const [countdown, setCountdown] = useState<number | null>(null);

  const phaseRef = useRef<Phase>('idle');
  phaseRef.current = phase;
  const fingersRef = useRef(fingers);
  fingersRef.current = fingers;

  const colorByTouchId = useRef(new Map<number, string>());
  const nextColorIndex = useRef(0);
  const armTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stepTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const arenaOffset = useRef({ x: 0, y: 0 });
  const arenaRef = useRef<View>(null);

  const clearStepTimers = useCallback(() => {
    stepTimers.current.forEach(clearTimeout);
    stepTimers.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearStepTimers();
      if (armTimer.current) clearTimeout(armTimer.current);
    };
  }, [clearStepTimers]);

  const measureArena = useCallback(() => {
    arenaRef.current?.measureInWindow((x, y) => {
      arenaOffset.current = { x, y };
    });
  }, []);

  const updateFromEvent = useCallback((e: GestureResponderEvent) => {
    if (phaseRef.current === 'resolving' || phaseRef.current === 'done') return;
    const next: Record<number, Finger> = {};
    for (const t of e.nativeEvent.touches) {
      const id = Number(t.identifier);
      let color = colorByTouchId.current.get(id);
      if (!color) {
        color = FINGER_COLORS[nextColorIndex.current % FINGER_COLORS.length];
        nextColorIndex.current += 1;
        colorByTouchId.current.set(id, color);
      }
      next[id] = {
        id,
        x: t.pageX - arenaOffset.current.x,
        y: t.pageY - arenaOffset.current.y,
        color,
      };
    }
    setFingers(next);
  }, []);

  const fingerList = useMemo(() => Object.values(fingers), [fingers]);
  const idsKey = useMemo(
    () =>
      Object.keys(fingers)
        .sort((a, b) => Number(a) - Number(b))
        .join(','),
    [fingers],
  );

  // Armement : quand le nombre de doigts requis est posé et stable,
  // on lance le compte à rebours. Tout changement de doigts annule.
  useEffect(() => {
    if (phaseRef.current === 'resolving' || phaseRef.current === 'done') return;
    if (armTimer.current) clearTimeout(armTimer.current);
    const count = idsKey === '' ? 0 : idsKey.split(',').length;
    // Tout changement de doigts annule le compte à rebours en cours.
    setPhase('idle');
    setCountdown(null);
    if (count >= minFingers) {
      armTimer.current = setTimeout(() => setPhase('countdown'), STABILIZE_MS);
    }
  }, [idsKey, minFingers]);

  const runSteps = useCallback(
    (steps: Step[]) => {
      let maxAt = 0;
      for (const step of steps) {
        maxAt = Math.max(maxAt, step.at);
        stepTimers.current.push(
          setTimeout(() => {
            if (step.haptic) haptic(step.haptic);
            setVisuals((prev) => {
              const merged = { ...prev };
              for (const [id, visual] of Object.entries(step.visuals)) {
                merged[Number(id)] = { ...merged[Number(id)], ...visual };
              }
              return merged;
            });
          }, step.at),
        );
      }
      stepTimers.current.push(
        setTimeout(() => setPhase('done'), maxAt + 500),
      );
    },
    [],
  );

  // Compte à rebours 3, 2, 1 puis résolution.
  useEffect(() => {
    if (phase !== 'countdown') return;
    let n = COUNTDOWN_FROM;
    setCountdown(n);
    haptic('tick');
    const interval = setInterval(() => {
      n -= 1;
      if (n <= 0) {
        clearInterval(interval);
        setCountdown(null);
        setPhase('resolving');
        runSteps(decide(Object.values(fingersRef.current)));
      } else {
        setCountdown(n);
        haptic('tick');
      }
    }, COUNTDOWN_TICK_MS);
    return () => clearInterval(interval);
  }, [phase, decide, runSteps]);

  const reset = useCallback(() => {
    clearStepTimers();
    if (armTimer.current) clearTimeout(armTimer.current);
    colorByTouchId.current.clear();
    nextColorIndex.current = 0;
    setFingers({});
    setVisuals({});
    setCountdown(null);
    setPhase('idle');
  }, [clearStepTimers]);

  const count = fingerList.length;
  const showInstruction = phase === 'idle' && count < minFingers;
  const showHold = phase === 'idle' && count >= minFingers;

  return (
    <View
      ref={arenaRef}
      style={styles.arena}
      onLayout={measureArena}
      onTouchStart={updateFromEvent}
      onTouchMove={updateFromEvent}
      onTouchEnd={updateFromEvent}
      onTouchCancel={updateFromEvent}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {fingerList.map((finger) => {
          const visual = visuals[finger.id] ?? {};
          return (
            <TouchCircle
              key={finger.id}
              x={finger.x}
              y={finger.y}
              color={visual.color ?? finger.color}
              status={visual.status ?? 'normal'}
              label={visual.label}
            />
          );
        })}
      </View>

      <View pointerEvents="box-none" style={styles.overlay}>
        {showInstruction && (
          <View pointerEvents="none" style={styles.messageBox}>
            <Text style={styles.instruction}>{instruction}</Text>
            <Text style={styles.hint}>
              {count === 0
                ? `Posez au moins ${minFingers} doigts sur l'écran`
                : `Encore ${minFingers - count} doigt${minFingers - count > 1 ? 's' : ''}…`}
            </Text>
          </View>
        )}
        {showHold && (
          <Text pointerEvents="none" style={styles.holdText}>
            Ne bougez plus…
          </Text>
        )}
        {countdown !== null && (
          <Text pointerEvents="none" style={styles.countdown}>
            {countdown}
          </Text>
        )}
        {phase === 'done' && (
          <TouchableOpacity style={styles.replayButton} onPress={reset}>
            <Text style={styles.replayText}>Rejouer</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  arena: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageBox: {
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 10,
  },
  instruction: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  hint: {
    color: COLORS.textDim,
    fontSize: 15,
    textAlign: 'center',
  },
  holdText: {
    color: COLORS.textDim,
    fontSize: 18,
    fontWeight: '600',
  },
  countdown: {
    color: COLORS.text,
    fontSize: 120,
    fontWeight: '900',
    opacity: 0.9,
  },
  replayButton: {
    position: 'absolute',
    bottom: 48,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 36,
    paddingVertical: 14,
    borderRadius: 28,
  },
  replayText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
});

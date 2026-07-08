import { TEAM_COLORS } from '../theme';
import type { Finger, FingerVisual, GameDef, Step } from '../types';

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function forAll(
  fingers: Finger[],
  fn: (finger: Finger) => FingerVisual,
): Record<number, FingerVisual> {
  return Object.fromEntries(fingers.map((f) => [f.id, fn(f)]));
}

const chosenOne: GameDef = {
  id: 'chosen-one',
  title: "L'Élu",
  emoji: '👆',
  tagline: 'Un doigt est choisi au hasard',
  instruction: 'Qui sera choisi par le destin ?',
  minFingers: 2,
  decide: (fingers) => {
    const winner = fingers[Math.floor(Math.random() * fingers.length)];
    return [
      {
        at: 0,
        haptic: 'success',
        visuals: forAll(fingers, (f) =>
          f.id === winner.id ? { status: 'winner' } : { status: 'eliminated' },
        ),
      },
    ];
  },
};

const roulette: GameDef = {
  id: 'roulette',
  title: 'Roulette',
  emoji: '🎡',
  tagline: 'La lumière tourne, ralentit… et s\'arrête',
  instruction: 'La roulette désignera un doigt',
  minFingers: 2,
  decide: (fingers) => {
    const order = shuffle(fingers);
    const steps: Step[] = [];
    let t = 0;
    let gap = 90;
    let i = 0;
    while (gap < 430) {
      const current = order[i % order.length];
      steps.push({
        at: t,
        haptic: 'tick',
        visuals: forAll(fingers, (f) => ({
          status: f.id === current.id ? 'highlight' : 'normal',
        })),
      });
      t += gap;
      gap *= 1.13;
      i += 1;
    }
    const winner = order[(i - 1) % order.length];
    steps.push({
      at: t + 200,
      haptic: 'success',
      visuals: forAll(fingers, (f) =>
        f.id === winner.id ? { status: 'winner' } : { status: 'eliminated' },
      ),
    });
    return steps;
  },
};

const teams: GameDef = {
  id: 'teams',
  title: 'Équipes',
  emoji: '🤝',
  tagline: 'Répartition aléatoire en équipes de couleur',
  instruction: 'Chaque doigt rejoindra une équipe',
  minFingers: 2,
  option: {
    title: 'Nombre d\'équipes',
    values: [2, 3, 4],
    default: 2,
    format: (v) => `${v}`,
    minFingersFromValue: true,
  },
  decide: (fingers, teamCount) => {
    const order = shuffle(fingers);
    return order.map((finger, index) => ({
      at: index * 260,
      haptic: 'tick' as const,
      visuals: {
        [finger.id]: {
          status: 'highlight' as const,
          color: TEAM_COLORS[index % teamCount],
        },
      },
    }));
  },
};

const order: GameDef = {
  id: 'order',
  title: 'Ordre de passage',
  emoji: '🔢',
  tagline: 'Un numéro aléatoire pour chaque doigt',
  instruction: 'Qui passe en premier ?',
  minFingers: 2,
  decide: (fingers) => {
    const sequence = shuffle(fingers);
    return sequence.map((finger, index) => ({
      at: index * 450,
      haptic: 'tick' as const,
      visuals: {
        [finger.id]: {
          label: String(index + 1),
          status: index === 0 ? ('highlight' as const) : ('normal' as const),
        },
      },
    }));
  },
};

const elimination: GameDef = {
  id: 'elimination',
  title: 'Élimination',
  emoji: '💀',
  tagline: 'Les doigts tombent un à un, le dernier gagne',
  instruction: 'Le dernier doigt survivant gagne',
  minFingers: 3,
  decide: (fingers) => {
    const sequence = shuffle(fingers);
    const losers = sequence.slice(0, -1);
    const survivor = sequence[sequence.length - 1];
    const steps: Step[] = losers.map((finger, index) => ({
      at: 600 + index * 900,
      haptic: 'medium' as const,
      visuals: { [finger.id]: { status: 'eliminated' as const } },
    }));
    steps.push({
      at: 600 + losers.length * 900,
      haptic: 'success',
      visuals: { [survivor.id]: { status: 'winner' } },
    });
    return steps;
  },
};

export const GAMES: GameDef[] = [chosenOne, roulette, teams, order, elimination];

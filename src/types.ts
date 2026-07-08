export type Finger = {
  id: number;
  x: number;
  y: number;
  color: string;
};

export type FingerStatus = 'normal' | 'highlight' | 'winner' | 'eliminated';

export type FingerVisual = {
  status?: FingerStatus;
  label?: string;
  color?: string;
};

export type HapticKind = 'tick' | 'light' | 'medium' | 'heavy' | 'success';

export type Step = {
  at: number;
  haptic?: HapticKind;
  visuals: Record<number, FingerVisual>;
};

export type Decider = (fingers: Finger[]) => Step[];

export type GameDef = {
  id: string;
  title: string;
  emoji: string;
  tagline: string;
  instruction: string;
  minFingers: number;
  option?: {
    title: string;
    values: number[];
    default: number;
    format: (v: number) => string;
    // si true, le minimum de doigts requis = valeur de l'option
    minFingersFromValue?: boolean;
  };
  decide: (fingers: Finger[], option: number) => Step[];
};

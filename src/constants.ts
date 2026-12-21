import type { TKey } from './i18n';
import type {
  ActionName,
  AnimName,
  CameraShot,
  Emotion,
  HairStyle,
  SceneId,
  SfxKind,
} from './types';

export const MAX_CAST = 4;

export const SLOTS: { pos: [number, number, number]; rot: number }[] = [
  { pos: [-1.2, 0, 0], rot: Math.PI / 2 - 0.35 },
  { pos: [1.2, 0, 0], rot: -(Math.PI / 2 - 0.35) },
  { pos: [-2.7, 0, -0.9], rot: Math.PI / 2 - 0.5 },
  { pos: [2.7, 0, -0.9], rot: -(Math.PI / 2 - 0.5) },
];

export const SCENES: { id: SceneId; key: TKey; emoji: string }[] = [
  { id: 'cafe', key: 'sceneCafe', emoji: '☕' },
  { id: 'street', key: 'sceneStreet', emoji: '🏙️' },
  { id: 'office', key: 'sceneOffice', emoji: '🏢' },
];

export const EMOTIONS: { id: Emotion; key: TKey }[] = [
  { id: 'neutral', key: 'neutral' },
  { id: 'happy', key: 'happy' },
  { id: 'angry', key: 'angry' },
  { id: 'sad', key: 'sad' },
];

export const ACTIONS: { id: ActionName; key: TKey }[] = [
  { id: 'wave', key: 'wave' },
  { id: 'nod', key: 'nod' },
  { id: 'shrug', key: 'shrug' },
];

export const SHOTS: { id: CameraShot; key: TKey }[] = [
  { id: 'wide', key: 'shotWide' },
  { id: 'closeup', key: 'shotCloseup' },
  { id: 'overShoulder', key: 'shotOver' },
  { id: 'panLeft', key: 'shotPanLeft' },
  { id: 'panRight', key: 'shotPanRight' },
];

export const SFX_KINDS: { id: SfxKind; key: TKey }[] = [
  { id: 'pause', key: 'sfxPause' },
  { id: 'ding', key: 'sfxDing' },
  { id: 'knock', key: 'sfxKnock' },
  { id: 'door', key: 'sfxDoor' },
  { id: 'whoosh', key: 'sfxWhoosh' },
  { id: 'buzz', key: 'sfxBuzz' },
];

export const HAIR_STYLES: { id: HairStyle; key: TKey }[] = [
  { id: 'short', key: 'hairShort' },
  { id: 'long', key: 'hairLong' },
  { id: 'afro', key: 'hairAfro' },
  { id: 'bald', key: 'hairBald' },
];

export const ACTION_MS: Record<ActionName, number> = {
  wave: 2400,
  nod: 1500,
  shrug: 1700,
};

export const emotionToAnim = (e: Emotion): AnimName => (e === 'neutral' ? 'idle' : e);

export const SKIN_TONES = ['#fde0c8', '#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#5c3a21', '#3b2417'];
export const HAIR_COLORS = ['#0f0a08', '#3b2417', '#6b4423', '#b5651d', '#d4a017', '#c2c2c2', '#7c3aed', '#ef4444'];
export const CLOTH_COLORS = [
  '#7c3aed',
  '#f59e0b',
  '#ef4444',
  '#22c55e',
  '#06b6d4',
  '#3b82f6',
  '#ec4899',
  '#f8fafc',
  '#111827',
  '#1f2937',
  '#1e3a8a',
  '#78350f',
];

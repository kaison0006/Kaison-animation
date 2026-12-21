import { CLOTH_COLORS, HAIR_COLORS, SKIN_TONES } from '../constants';
import type {
  Block,
  BlockType,
  CameraShot,
  CharacterDef,
  Emotion,
  Lang,
  Project,
  SceneId,
  TimeOfDay,
} from '../types';

export const uid = (): string => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

export function sceneAt(blocks: Block[], index: number): { location: SceneId; time: TimeOfDay } {
  let current: { location: SceneId; time: TimeOfDay } = { location: 'cafe', time: 'day' };
  for (let i = 0; i <= index && i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === 'scene') current = { location: b.location, time: b.time };
  }
  return current;
}

export function defaultCharacter(index: number, lang: Lang): CharacterDef {
  const pick = <T,>(arr: T[]): T => arr[index % arr.length];
  return {
    id: uid(),
    name: `${lang === 'sw' ? 'Mhusika' : 'Character'} ${index + 1}`,
    skin: pick(SKIN_TONES.slice(2)),
    hairStyle: pick(['short', 'long', 'afro', 'bald'] as const),
    hair: pick(HAIR_COLORS.slice(0, 4)),
    shirt: pick(CLOTH_COLORS.slice(0, 7)),
    pants: pick(['#1f2937', '#1e3a8a', '#78350f', '#111827']),
    pitch: 1,
    rate: 1,
    voiceName: '',
    voiceLang: lang,
  };
}

export function defaultBlock(type: BlockType, cast: CharacterDef[], blocks: Block[]): Block {
  const id = uid();
  if (type === 'scene') return { id, type, location: 'cafe', time: 'day' };
  if (type === 'sfx') return { id, type, kind: 'pause', duration: 1 };
  const lastSpeaker = [...blocks].reverse().find((b) => b.type === 'dialogue' || b.type === 'action');
  const lastIndex = lastSpeaker && 'characterId' in lastSpeaker ? cast.findIndex((c) => c.id === lastSpeaker.characterId) : -1;
  const next = cast[(lastIndex + 1) % cast.length] ?? cast[0];
  if (type === 'action') return { id, type, characterId: next.id, action: 'wave', camera: 'wide' };
  return { id, type: 'dialogue', characterId: next.id, emotion: 'neutral', text: '', camera: 'closeup' };
}

export function createBlank(lang: Lang): Project {
  const a = defaultCharacter(0, lang);
  const b = defaultCharacter(1, lang);
  a.hairStyle = 'short';
  b.hairStyle = 'long';
  b.shirt = '#f59e0b';
  return {
    id: uid(),
    name: lang === 'sw' ? 'Hadithi yangu mpya' : 'My new story',
    cast: [a, b],
    blocks: [{ id: uid(), type: 'scene', location: 'cafe', time: 'day' }],
    updatedAt: Date.now(),
  };
}

interface Line {
  who: 0 | 1;
  emotion: Emotion;
  camera: CameraShot;
  text: string;
}

const EN_LINES: Line[] = [
  { who: 0, emotion: 'happy', camera: 'closeup', text: 'Neema! Over here! I saved us the best table in the whole café.' },
  { who: 1, emotion: 'happy', camera: 'overShoulder', text: 'Habari, Amani! Sorry I am late. The bus was stuck in traffic again.' },
  { who: 0, emotion: 'neutral', camera: 'wide', text: 'No worries. Guess what? I finally finished my first animated story.' },
  { who: 1, emotion: 'happy', camera: 'closeup', text: 'Really? Show me, show me!' },
];

const EN_LINES_2: Line[] = [
  { who: 0, emotion: 'sad', camera: 'closeup', text: 'Well... the file crashed. Three hours of work, gone.' },
];

const EN_LINES_3: Line[] = [
  { who: 1, emotion: 'neutral', camera: 'overShoulder', text: 'Do not worry. Save often, and tell stories that matter to you.' },
  { who: 0, emotion: 'angry', camera: 'closeup', text: 'From now on I will press Save every five minutes. Every. Five. Minutes!' },
];

const EN_LINES_4: Line[] = [
  { who: 0, emotion: 'happy', camera: 'panRight', text: 'Tonight we start. Kai Story Studio is open!' },
  { who: 1, emotion: 'happy', camera: 'wide', text: 'Let us make stories the whole world will want to watch.' },
];

const SW_LINES: Line[] = [
  { who: 0, emotion: 'happy', camera: 'closeup', text: 'Neema! Hapa! Nimetuhifadhia meza nzuri kuliko zote kwenye mkahawa huu.' },
  { who: 1, emotion: 'happy', camera: 'overShoulder', text: 'Habari, Amani! Samahani nimechelewa. Daladala ilikwama kwenye foleni tena.' },
  { who: 0, emotion: 'neutral', camera: 'wide', text: 'Usijali. Nikuambie kitu? Hatimaye nimemaliza hadithi yangu ya kwanza ya katuni.' },
  { who: 1, emotion: 'happy', camera: 'closeup', text: 'Kweli? Nionyeshe, nionyeshe!' },
];

const SW_LINES_2: Line[] = [
  { who: 0, emotion: 'sad', camera: 'closeup', text: 'Lakini... faili limeharibika. Kazi ya saa tatu imepotea.' },
];

const SW_LINES_3: Line[] = [
  { who: 1, emotion: 'neutral', camera: 'overShoulder', text: 'Usijali. Hifadhi mara kwa mara, na usimulie hadithi zinazokuhusu.' },
  { who: 0, emotion: 'angry', camera: 'closeup', text: 'Kuanzia sasa nitabonyeza Hifadhi kila baada ya dakika tano. Kila. Dakika. Tano!' },
];

const SW_LINES_4: Line[] = [
  { who: 0, emotion: 'happy', camera: 'panRight', text: 'Usiku huu tunaanza. Kai Story Studio imefunguliwa!' },
  { who: 1, emotion: 'happy', camera: 'wide', text: 'Tutengeneze hadithi ambazo dunia nzima itapenda kuzitazama.' },
];

export function createSample(lang: Lang): Project {
  const amani: CharacterDef = {
    id: uid(),
    name: 'Amani',
    skin: '#8d5524',
    hairStyle: 'short',
    hair: '#0f0a08',
    shirt: '#7c3aed',
    pants: '#1f2937',
    pitch: 0.8,
    rate: 1,
    voiceName: '',
    voiceLang: lang,
  };
  const neema: CharacterDef = {
    id: uid(),
    name: 'Neema',
    skin: '#c68642',
    hairStyle: 'long',
    hair: '#0f0a08',
    shirt: '#f59e0b',
    pants: '#1e3a8a',
    pitch: 1.3,
    rate: 1.02,
    voiceName: '',
    voiceLang: lang,
  };
  const cast = [amani, neema];
  const sw = lang === 'sw';

  const dlg = (l: Line): Block => ({
    id: uid(),
    type: 'dialogue',
    characterId: cast[l.who].id,
    emotion: l.emotion,
    text: l.text,
    camera: l.camera,
  });

  const blocks: Block[] = [
    { id: uid(), type: 'scene', location: 'cafe', time: 'day' },
    { id: uid(), type: 'action', characterId: amani.id, action: 'wave', camera: 'wide' },
    ...(sw ? SW_LINES : EN_LINES).map(dlg),
    { id: uid(), type: 'sfx', kind: 'ding', duration: 1 },
    ...(sw ? SW_LINES_2 : EN_LINES_2).map(dlg),
    { id: uid(), type: 'action', characterId: neema.id, action: 'shrug', camera: 'closeup' },
    ...(sw ? SW_LINES_3 : EN_LINES_3).map(dlg),
    { id: uid(), type: 'sfx', kind: 'pause', duration: 0.7 },
    { id: uid(), type: 'scene', location: 'street', time: 'night' },
    { id: uid(), type: 'action', characterId: amani.id, action: 'nod', camera: 'wide' },
    ...(sw ? SW_LINES_4 : EN_LINES_4).map(dlg),
  ];

  return {
    id: uid(),
    name: sw ? 'Siku ya kwanza ya studio' : 'Opening day at the studio',
    cast,
    blocks,
    updatedAt: Date.now(),
  };
}

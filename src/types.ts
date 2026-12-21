export type Lang = 'en' | 'sw';
export type SceneId = 'cafe' | 'street' | 'office';
export type TimeOfDay = 'day' | 'night';
export type Emotion = 'neutral' | 'happy' | 'angry' | 'sad';
export type ActionName = 'wave' | 'nod' | 'shrug';
export type CameraShot = 'wide' | 'closeup' | 'overShoulder' | 'panLeft' | 'panRight';
export type SfxKind = 'pause' | 'ding' | 'knock' | 'door' | 'whoosh' | 'buzz';
export type HairStyle = 'short' | 'long' | 'afro' | 'bald';
export type AnimName = 'idle' | 'happy' | 'angry' | 'sad' | 'wave' | 'nod' | 'shrug';

export interface CharacterDef {
  id: string;
  name: string;
  skin: string;
  hairStyle: HairStyle;
  hair: string;
  shirt: string;
  pants: string;
  pitch: number;
  rate: number;
  voiceName: string;
  voiceLang: Lang;
}

export interface SceneBlock {
  id: string;
  type: 'scene';
  location: SceneId;
  time: TimeOfDay;
}

export interface DialogueBlock {
  id: string;
  type: 'dialogue';
  characterId: string;
  emotion: Emotion;
  text: string;
  camera: CameraShot;
}

export interface ActionBlock {
  id: string;
  type: 'action';
  characterId: string;
  action: ActionName;
  camera: CameraShot;
}

export interface SfxBlock {
  id: string;
  type: 'sfx';
  kind: SfxKind;
  duration: number;
}

export type Block = SceneBlock | DialogueBlock | ActionBlock | SfxBlock;
export type BlockType = Block['type'];

export type BlockPatch = Partial<
  Omit<SceneBlock, 'type'> & Omit<DialogueBlock, 'type'> & Omit<ActionBlock, 'type'> & Omit<SfxBlock, 'type'>
>;

export interface Project {
  id: string;
  name: string;
  cast: CharacterDef[];
  blocks: Block[];
  updatedAt: number;
}

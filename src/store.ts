import { create } from 'zustand';
import { MAX_CAST, emotionToAnim } from './constants';
import { createBlank, createSample, defaultBlock, defaultCharacter, sceneAt, uid } from './data/projects';
import {
  loadSavedProjects,
  loadSettings,
  writeSavedProjects,
  writeSettings,
  type Settings,
} from './persistence';
import type {
  AnimName,
  Block,
  BlockPatch,
  BlockType,
  CameraShot,
  CharacterDef,
  Lang,
  Project,
  SceneId,
  TimeOfDay,
} from './types';

export interface Subtitle {
  speaker: string;
  text: string;
  color: string;
}

export type InspectorTab = 'characters' | 'scene' | 'camera';
export type MobileTab = 'script' | 'inspector';
export type PlayStatus = 'idle' | 'playing' | 'paused';
export type ModalName = null | 'projects' | 'settings';

interface StudioState {
  lang: Lang;
  settings: Settings;

  project: Project;
  projects: Record<string, Project>;
  lastSavedAt: number;

  selectedBlockId: string | null;
  selectedCharId: string;
  inspectorTab: InspectorTab;
  mobileTab: MobileTab;
  modal: ModalName;

  stageScene: { location: SceneId; time: TimeOfDay };
  stageCamera: { shot: CameraShot; targetId: string | null; startedAt: number };
  charAnim: Record<string, { anim: AnimName; talking: boolean }>;

  playStatus: PlayStatus;
  playIndex: number;
  subtitle: Subtitle | null;
  fade: number;
  exporting: boolean;
  toast: { id: number; text: string } | null;

  setLang: (lang: Lang) => void;
  setSettings: (patch: Partial<Omit<Settings, 'lang'>>) => void;
  setInspectorTab: (tab: InspectorTab) => void;
  setMobileTab: (tab: MobileTab) => void;
  setModal: (modal: ModalName) => void;
  showToast: (text: string) => void;

  setProjectName: (name: string) => void;
  saveNow: () => void;
  openProject: (id: string) => void;
  newBlankProject: () => void;
  loadSample: (lang: Lang) => void;
  deleteProject: (id: string) => void;

  selectBlock: (id: string | null) => void;
  addBlock: (type: BlockType) => void;
  updateBlock: (id: string, patch: BlockPatch) => void;
  removeBlock: (id: string) => void;
  duplicateBlock: (id: string) => void;
  moveBlock: (from: number, to: number) => void;
  moveBlockBy: (id: string, delta: number) => void;

  selectCharacter: (id: string) => void;
  addCharacter: () => void;
  updateCharacter: (id: string, patch: Partial<CharacterDef>) => void;
  removeCharacter: (id: string) => void;

  setStageScene: (scene: { location: SceneId; time: TimeOfDay }) => void;
  setStageCamera: (shot: CameraShot, targetId: string | null) => void;
  setAnim: (id: string, anim: AnimName, talking: boolean) => void;
  resetAnims: () => void;
  setPlay: (status: PlayStatus, index: number) => void;
  setSubtitle: (subtitle: Subtitle | null) => void;
  setFade: (fade: number) => void;
  setExporting: (exporting: boolean) => void;
}

const settings0 = loadSettings();
const saved0 = loadSavedProjects();
const project0: Project = saved0 ? saved0.projects[saved0.currentId] : createSample(settings0.lang);
const projects0: Record<string, Project> = saved0 ? saved0.projects : { [project0.id]: project0 };

export const useStudio = create<StudioState>()((set, get) => ({
  lang: settings0.lang,
  settings: settings0,

  project: project0,
  projects: projects0,
  lastSavedAt: 0,

  selectedBlockId: null,
  selectedCharId: project0.cast[0].id,
  inspectorTab: 'characters',
  mobileTab: 'script',
  modal: null,

  stageScene: sceneAt(project0.blocks, 0),
  stageCamera: { shot: 'wide', targetId: null, startedAt: 0 },
  charAnim: {},

  playStatus: 'idle',
  playIndex: -1,
  subtitle: null,
  fade: 0,
  exporting: false,
  toast: null,

  setLang: (lang) => {
    const settings = { ...get().settings, lang };
    writeSettings(settings);
    set({ lang, settings });
  },

  setSettings: (patch) => {
    const settings = { ...get().settings, ...patch };
    writeSettings(settings);
    set({ settings });
  },

  setInspectorTab: (inspectorTab) => set({ inspectorTab }),
  setMobileTab: (mobileTab) => set({ mobileTab }),
  setModal: (modal) => set({ modal }),

  showToast: (text) => {
    const id = Date.now();
    set({ toast: { id, text } });
    window.setTimeout(() => {
      if (get().toast?.id === id) set({ toast: null });
    }, 5200);
  },

  setProjectName: (name) => set((s) => ({ project: { ...s.project, name } })),

  saveNow: () => persistCurrent(),

  openProject: (id) => {
    persistCurrent();
    const target = get().projects[id];
    if (!target) return;
    resetForProject(target);
  },

  newBlankProject: () => {
    persistCurrent();
    resetForProject(createBlank(get().lang));
  },

  loadSample: (lang) => {
    persistCurrent();
    resetForProject(createSample(lang));
  },

  deleteProject: (id) => {
    const { projects, project } = get();
    const rest = { ...projects };
    delete rest[id];
    if (id === project.id) {
      const nextId = Object.keys(rest)[0];
      if (nextId) {
        set({ projects: rest });
        resetForProject(rest[nextId]);
      } else {
        set({ projects: rest });
        resetForProject(createSample(get().lang));
      }
    } else {
      set({ projects: rest });
    }
    persistCurrent();
  },

  selectBlock: (id) => {
    const { project, playStatus } = get();
    set({ selectedBlockId: id });
    if (!id || playStatus !== 'idle') return;
    const idx = project.blocks.findIndex((b) => b.id === id);
    if (idx < 0) return;
    const b = project.blocks[idx];
    const patch: Partial<StudioState> = { stageScene: sceneAt(project.blocks, idx) };
    if (b.type === 'dialogue' || b.type === 'action') {
      patch.stageCamera = { shot: b.camera, targetId: b.characterId, startedAt: performance.now() };
      patch.selectedCharId = b.characterId;
      patch.charAnim = {
        [b.characterId]: { anim: b.type === 'dialogue' ? emotionToAnim(b.emotion) : 'idle', talking: false },
      };
    } else {
      patch.charAnim = {};
    }
    set(patch);
  },

  addBlock: (type) => {
    const { project, selectedBlockId } = get();
    const blocks = [...project.blocks];
    const at = selectedBlockId ? blocks.findIndex((b) => b.id === selectedBlockId) : -1;
    const insertAt = at >= 0 ? at + 1 : blocks.length;
    const nb = defaultBlock(type, project.cast, blocks);
    blocks.splice(insertAt, 0, nb);
    set({ project: { ...project, blocks } });
    get().selectBlock(nb.id);
  },

  updateBlock: (id, patch) => {
    set((s) => ({
      project: {
        ...s.project,
        blocks: s.project.blocks.map((b) => (b.id === id ? ({ ...b, ...patch } as Block) : b)),
      },
    }));
    if (get().playStatus === 'idle') get().selectBlock(id);
  },

  removeBlock: (id) => {
    set((s) => ({
      project: { ...s.project, blocks: s.project.blocks.filter((b) => b.id !== id) },
      selectedBlockId: s.selectedBlockId === id ? null : s.selectedBlockId,
    }));
  },

  duplicateBlock: (id) => {
    const { project } = get();
    const idx = project.blocks.findIndex((b) => b.id === id);
    if (idx < 0) return;
    const copy = { ...project.blocks[idx], id: uid() } as Block;
    const blocks = [...project.blocks];
    blocks.splice(idx + 1, 0, copy);
    set({ project: { ...project, blocks } });
    get().selectBlock(copy.id);
  },

  moveBlock: (from, to) => {
    const { project } = get();
    if (from === to || from < 0 || to < 0 || from >= project.blocks.length || to >= project.blocks.length) return;
    const blocks = [...project.blocks];
    const [item] = blocks.splice(from, 1);
    blocks.splice(to, 0, item);
    set({ project: { ...project, blocks } });
  },

  moveBlockBy: (id, delta) => {
    const idx = get().project.blocks.findIndex((b) => b.id === id);
    if (idx >= 0) get().moveBlock(idx, idx + delta);
  },

  selectCharacter: (id) => set({ selectedCharId: id }),

  addCharacter: () => {
    const { project, lang } = get();
    if (project.cast.length >= MAX_CAST) return;
    const c = defaultCharacter(project.cast.length, lang);
    set({ project: { ...project, cast: [...project.cast, c] }, selectedCharId: c.id });
  },

  updateCharacter: (id, patch) =>
    set((s) => ({
      project: { ...s.project, cast: s.project.cast.map((c) => (c.id === id ? { ...c, ...patch } : c)) },
    })),

  removeCharacter: (id) => {
    const { project } = get();
    if (project.cast.length <= 1) return;
    const cast = project.cast.filter((c) => c.id !== id);
    const fallback = cast[0].id;
    const blocks = project.blocks.map((b) =>
      (b.type === 'dialogue' || b.type === 'action') && b.characterId === id ? { ...b, characterId: fallback } : b,
    );
    set({ project: { ...project, cast, blocks }, selectedCharId: fallback });
  },

  setStageScene: (stageScene) => set({ stageScene }),
  setStageCamera: (shot, targetId) => set({ stageCamera: { shot, targetId, startedAt: performance.now() } }),
  setAnim: (id, anim, talking) => set((s) => ({ charAnim: { ...s.charAnim, [id]: { anim, talking } } })),
  resetAnims: () => set({ charAnim: {} }),
  setPlay: (playStatus, playIndex) => set({ playStatus, playIndex }),
  setSubtitle: (subtitle) => set({ subtitle }),
  setFade: (fade) => set({ fade }),
  setExporting: (exporting) => set({ exporting }),
}));

function persistCurrent(): void {
  const s = useStudio.getState();
  const current: Project = { ...s.project, updatedAt: Date.now() };
  const projects = { ...s.projects, [current.id]: current };
  useStudio.setState({ projects, lastSavedAt: Date.now() });
  writeSavedProjects({ currentId: current.id, projects });
}

function resetForProject(p: Project): void {
  useStudio.setState({
    project: p,
    projects: { ...useStudio.getState().projects, [p.id]: p },
    selectedBlockId: null,
    selectedCharId: p.cast[0].id,
    stageScene: sceneAt(p.blocks, 0),
    stageCamera: { shot: 'wide', targetId: null, startedAt: performance.now() },
    charAnim: {},
    subtitle: null,
    fade: 0,
    playStatus: 'idle',
    playIndex: -1,
    modal: null,
  });
  persistCurrent();
}

let autosaveTimer: number | undefined;
useStudio.subscribe((state, prev) => {
  if (state.project !== prev.project) {
    window.clearTimeout(autosaveTimer);
    autosaveTimer = window.setTimeout(() => {
      const s = useStudio.getState();
      const current: Project = { ...s.project, updatedAt: Date.now() };
      const projects = { ...s.projects, [current.id]: current };
      useStudio.setState({ projects });
      writeSavedProjects({ currentId: current.id, projects });
    }, 600);
  }
});

if (!saved0) persistCurrent();

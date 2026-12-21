import type { Lang, Project } from './types';

const PROJECTS_KEY = 'kai-story-studio:projects:v1';
const SETTINGS_KEY = 'kai-story-studio:settings:v1';

export interface SavedProjects {
  currentId: string;
  projects: Record<string, Project>;
}

export interface Settings {
  lang: Lang;
  ttsEngine: 'browser' | 'openai';
  openaiKey: string;
}

const isProject = (p: unknown): p is Project => {
  if (!p || typeof p !== 'object') return false;
  const o = p as Record<string, unknown>;
  return typeof o.id === 'string' && Array.isArray(o.cast) && o.cast.length > 0 && Array.isArray(o.blocks);
};

export function loadSavedProjects(): SavedProjects | null {
  try {
    const raw = window.localStorage.getItem(PROJECTS_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as SavedProjects;
    const projects: Record<string, Project> = {};
    for (const [id, p] of Object.entries(data.projects ?? {})) {
      if (isProject(p)) projects[id] = p;
    }
    if (!Object.keys(projects).length) return null;
    const currentId = projects[data.currentId] ? data.currentId : Object.keys(projects)[0];
    return { currentId, projects };
  } catch {
    return null;
  }
}

export function writeSavedProjects(data: SavedProjects): void {
  try {
    window.localStorage.setItem(PROJECTS_KEY, JSON.stringify(data));
  } catch {
    /* storage full or blocked: the app keeps working in memory */
  }
}

export function loadSettings(): Settings {
  const fallbackLang: Lang = navigator.language?.toLowerCase().startsWith('sw') ? 'sw' : 'en';
  const defaults: Settings = { lang: fallbackLang, ttsEngine: 'browser', openaiKey: '' };
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {
    return defaults;
  }
}

export function writeSettings(s: Settings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

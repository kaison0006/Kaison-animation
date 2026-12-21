# Kai Story Studio

Write a script, direct 3D characters, and export your own animated movie. Runs in the browser and on Android (phone layout included). Interface in English and Kiswahili.

## Run it

```bash
npm install
npm run dev        # open the printed address, press Play
npm run build      # production build in dist/
```

The build uses relative paths (`base: './'`), so `dist/` works on GitHub Pages and inside a Capacitor/Cordova Android wrapper.

## Folder structure

```
kai-story-studio/
├─ index.html
├─ package.json · vite.config.ts · tsconfig.json · tailwind.config.js · postcss.config.js
├─ public/                    logo.png, icons, favicon, manifest.webmanifest
└─ src/
   ├─ main.tsx · App.tsx · index.css
   ├─ types.ts                Project, Block (scene/dialogue/action/sfx), CharacterDef
   ├─ constants.ts            stage slots, palettes, shot / emotion / action lists
   ├─ i18n.ts                 English + Swahili dictionary
   ├─ persistence.ts          localStorage (projects + settings)
   ├─ store.ts                Zustand store: project, selection, stage, playback state
   ├─ data/projects.ts        blank project + sample story (EN / SW) with Amani and Neema
   ├─ engine/
   │  ├─ player.ts            runs blocks in order: scene, camera, animation, voice, sfx; pause/resume/export
   │  ├─ tts.ts               TTS providers (browser Web Speech, OpenAI) behind one interface
   │  ├─ audio.ts             WebAudio: synthesized sound effects, recording destination
   │  ├─ recorder.ts          canvas + subtitles + logo + audio -> MediaRecorder (.mp4 or .webm)
   │  └─ stageRef.ts          handle to the WebGL canvas
   ├─ three/
   │  ├─ Stage.tsx            R3F canvas
   │  ├─ Scenes.tsx           Modern Café, City Street, Office Room (day / night)
   │  ├─ Character.tsx        primitive-built avatar, 7 animations, lip-sync
   │  ├─ CameraRig.tsx        smooth camera moves
   │  ├─ cameraShots.ts       wide / close-up / over-the-shoulder / pan left / pan right
   │  └─ parts.tsx            Box, Cylinder, Chair, Plant, Lights helpers
   └─ ui/                     Header, ScriptEditor, Inspector, Viewport, Modals, Splash
```

## How to use

1. **Script** (left panel, or the Script tab on a phone): add Scene, Dialogue, Action and Sound/Pause blocks. Reorder with the arrows (or drag on desktop), duplicate, delete, or press the small play button to start from a block.
2. **Inspector** (right panel): customize characters (skin, hair, clothes, voice pitch/speed/voice), pick the scene and time of day, and choose camera shots.
3. **Stage** (center): Play, Pause, Restart, Stop. Subtitles follow each line.
4. **Export video** records the whole movie from the first block. Projects auto-save in the browser and can be managed from **Projects**.

## Voices and video export (important)

- The free **browser voices** (Web Speech API) play through the device speakers. Browsers do not let a page record that audio, so a video exported with browser voices contains the picture, subtitles and sound effects but not the spoken voices.
- To get voices inside the exported file, open **Settings** and choose **OpenAI voices**, then paste your API key. Those voices go through WebAudio and are recorded. The key is kept only in the browser's local storage. This provider is written but has not been tested against the live API.
- Swahili speech depends on the voices installed on the device (Android: install the Swahili voice in Google Text-to-Speech). Without it the app falls back to the default voice.
- Pausing during a spoken line restarts that line when you resume (this is the most reliable behavior across Android and desktop browsers).

## Adding another voice engine

Implement the `TTSProvider` interface in `src/engine/tts.ts` (`speak`, `cancel`, `capturable`) and return it from `getTTS()`. If it plays audio through `playBuffer()` from `audio.ts`, it is captured by the exporter automatically.

## Test on GitHub

Push to `main`. The workflow in `.github/workflows/deploy.yml` builds the app and publishes it to GitHub Pages.
In the repo go to Settings > Pages > Source and choose "GitHub Actions" once. Then open the Pages link on your phone.

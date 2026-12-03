# Affirmation Journey

A single-page, ambient affirmation experience built with Vite and vanilla
Three.js. Soft pink cloud visuals, GSAP-driven text fades, and ambient audio
guide the user through a short, calming moment before revealing a scripture
affirmation at a time.

## Flow

1. **Loading** — animated percentage counter.
2. **Intro** — title, three steps, and a "Begin experience" button. Clicking
   it is the user gesture that unlocks audio playback.
3. **Experience** — a full-screen Three.js scene (soft floating particles and
   orbs, slow camera drift) with one affirmation faded in and out at a time,
   each paired with its scripture reference, synced to a gentle ambient audio
   swell.

## Tech.

- [Vite](https://vitejs.dev/) — dev server and build
- [Three.js](https://threejs.org/) — WebGL scene (particles, orbs, camera)
- [GSAP](https://gsap.com/) — text fade timelines and glow pulses

## Requirements handled

- Portrait-orientation overlay on mobile landscape
- `prefers-reduced-motion` respected throughout (reduced particle drift,
  shorter fades, no camera motion)
- Three.js resources (geometries, materials, textures, renderer) are properly
  disposed on teardown and on Vite HMR
- Audio only starts after a user gesture (the "Begin experience" click)

## Getting started

```bash
npm install
npm run dev       # start the dev server
npm run build     # production build to dist/
npm run preview   # preview the production build
```

## Notes

- Ambient audio is streamed from an external URL (organimo.com). If that file
  ever moves, or on Safari/iOS (which doesn't support `.webm` audio), ambient
  sound will silently fail to play — everything else in the experience still
  works. For production use, consider hosting an audio file (with an MP3
  fallback) alongside this project instead.
- The affirmation list lives in `src/modules/affirmations.js` — add, remove,
  or reorder entries there.

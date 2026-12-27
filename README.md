# Study Pet
Run: `npm install`, `npm run check`, `npm run build`, then open dist/index.html.
## Status
Phases 1-5 built, plus Settings tab and local playlist; sound uses Web Audio and <audio>, not Howler (bought furniture is movable; starter furniture is fixed), plus manual weather and timer-end alerts (tab must be open). Type-checked, timer logic tested, not yet play-tested. Phase 6A (quests, achievements) built; 6B mini-games built; Phase 7 not started.
## Asset manifest (all TEMPORARY, src/sprites.ts)
fox-{a,b,blink,happy,sleep} 52x44; crow-{a,b,blink,happy,sleep} 36x34. Room art: src/room.ts.
## Save
IndexedDB `study-pet`, store `save`, key `main`, `version: 7`; songs in IndexedDB `study-pet-music` (older saves are upgraded on load).

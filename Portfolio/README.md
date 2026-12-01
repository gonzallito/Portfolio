# Gonçalo Ferreira — Personal Portfolio

Interactive personal portfolio built with **React**, **TypeScript**, **Tailwind CSS**, **Three.js**, **GSAP**, and **Lenis** featuring a single persistent full-screen WebGL stage and a custom LEGO minifigure companion that transitions across all six sections.

## Architecture Overview

- **Single Persistent WebGL Canvas (`src/components/WebGLStage.tsx` & `src/scene/PortfolioStage.ts`)**: Mounts one `THREE.WebGLRenderer` once with `RoomEnvironment` PBR reflections, software-WebGL pacing, and selective pointer forwarding so HTML UI controls remain clickable.
- **Custom GLSL Liquid Reveal (`src/scene/liquidRevealShader.ts`)**: Multi-lobe metaball distortion shader blending the procedural LEGO face with Gonçalo's studio portrait when hovering or tapping the hero minifigure's head.
- **Procedural Multi-Part LEGO Rig (`src/scene/legoMinifigure.ts`)**: 12-part articulated rig with smooth pose interpolation across `hero`, `companion`, `seated` (at miniature workstation), `center-spiral`, `sliding` (down the 3D Deep Pine Green & Gold perspective road), and `signpost` states.
- **Pure Decoupled Scene Math (`src/scene/math.ts` & `src/scene/math.test.ts`)**: Deterministic formulas for section transitions, 3D cylinder carousel placement, helical photo spiral transforms, and perspective road checkpoints.

## Swapping in Custom Assets (`.glb` Models, Portrait, Gallery Photos)

All replaceable media and model paths live in a single configuration object inside `src/data/portfolio.ts`:

1. **Real Portrait (Hero Liquid Reveal)**
   - Place your square studio portrait inside `public/images/portrait.jpg` (or `src/assets/images/`).
   - Update `ASSET_CONFIG.portraitImage` in `src/data/portfolio.ts`.

2. **Custom LEGO Minifigure `.glb` Poses**
   - Place exported `.glb` models in `public/models/` (e.g., `lego_standing.glb`, `lego_seated.glb`, `lego_sliding.glb`).
   - Set `ASSET_CONFIG.customModels.standingGlb`, `seatedGlb`, and `slidingGlb` in `src/data/portfolio.ts` and attach `GLTFLoader` inside `src/scene/legoMinifigure.ts` (procedural fallback remains active whenever a field is `null`).

3. **Personal Gallery Photos (Section 4 3D Spiral)**
   - Add your photos under `public/images/memories/` (recommended `4:5` aspect ratio).
   - Add an `imageUrl: '/images/memories/your-photo.jpg'` property to any item in `LIFE_MEMORIES` in `src/data/portfolio.ts`.

4. **Project Previews & Case Studies**
   - Edit `PROJECTS` in `src/data/portfolio.ts` to update preview images, benchmarks, architecture nodes, and repository links. Every project automatically powers both the Section 2 3D Cylinder Carousel and `/projects/[slug]`.

## Scripts

```bash
npm run dev       # Start dev server on port 3000
npm run lint      # TypeScript type-check
npm run build     # Production build
npx tsx --test src/scene/math.test.ts  # Run 3D choreography unit tests
```

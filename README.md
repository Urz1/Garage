# Saltline Garage — "Every part has a story"

A production-quality 3D WebGL scroll-story, appointment booking, and loyalty card demo for **Saltline Garage** (Halifax, Nova Scotia).

## Tech Stack
- **Next.js (App Router)** + TypeScript + Tailwind CSS (deploy target: Vercel)
- **Three.js** + `@react-three/fiber` + `@react-three/drei` + `@react-three/postprocessing`
- **GSAP + ScrollTrigger** wired to **Lenis** smooth scroll
- **Zustand** for client state + `localStorage` persistence
- **QRCode** for dynamic Saltline Card QR generation
- **Web Audio API** procedural studio hum, explode whoosh, and star-pattern torque clicks

## Customizing Brand Data
All brand name, address, phone, shop hours, service catalog, prices, mock plates, loyalty tiers, rewards, and chapter copy live in one file:
- [`src/content/brand.ts`](src/content/brand.ts)

## Running Locally
```bash
npm install
npm run dev
```
Open `http://localhost:3000` for the main experience, and `http://localhost:3000/shop` for the Shop Owner View reading from the same `localStorage` data.

## Asset Sources & Licences
All 3D wheel-corner parts (tire, 5-spoke alloy rim, 5 chrome lug nuts, drilled rotor, caliper with decal, brake pads, 5-stud hub, helix coil spring, strut) and normal/decal textures are **procedurally generated in code**.

Environment & floor assets from **Poly Haven** (CC0 1.0 Universal — no attribution required):
- **Blocky Photo Studio (1K HDRI)**: `https://polyhaven.com/a/blocky_photo_studio` (CC0)
- **Workshop (1K HDRI)**: `https://polyhaven.com/a/workshop` (CC0)
- **Garage Floor (1K Diffuse & Roughness)**: `https://polyhaven.com/a/garage_floor` (CC0)

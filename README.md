# COSMOS — Cinematic Interactive 3D Universe Explorer

COSMOS is a browser-native, real-time 3D astronomical exploration experience built with **React**, **TypeScript**, **Vite**, **Three.js**, **React Three Fiber**, **@react-three/drei**, **custom GLSL shaders**, and **GSAP**.

Every starfield, planetary surface, atmospheric halo, Saturn/Uranus ring system, volumetric-inspired nebula, relativistic black hole accretion disk, and galaxy morphology is generated procedurally in real time with WebGL.

## Destinations

- **Home (CosmicIntro)**: Animated deep-space starfield, procedural nebula reveal, and kinetic typography.
- **Solar System**: The Sun (animated convective plasma & corona shader) and all eight planets (Mercury through Neptune) with procedural textures, bump relief, Earth's cloud deck and Moon, tilted axial rotations, clickable inspection, and NASA/JPL data paired with explicit artistic scale disclosures.
- **Nebulae**: Orion Molecular Cloud (M42), Eagle Pillars (M16), and Helix Planetary Shell (NGC 7293).
- **Black Holes**: Relativistic accretion disk with Doppler-beaming asymmetry, Einstein-ring gravitational lensing halo, and polar jets (M87* and Sagittarius A* presets).
- **Galaxies**: Interactive spiral, elliptical, and irregular starburst morphologies.
- **Deep Space**: Globular cluster, supernova remnant pulsar shell, TRAPPIST-1 compact exoplanet system, and large-scale cosmic web filaments.

## Local Development

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`.

### Scripts

- `npm run typecheck` — Run TypeScript compiler checks (`tsc --noEmit`).
- `npm test` — Run deterministic astronomy math & catalog unit tests.
- `npm run build` — Build the production bundle into `dist/`.

## GitHub Pages Deployment

The repository includes two GitHub Actions workflows:

1. `.github/workflows/build-test.yml` — Runs `npm ci`, `npm run typecheck`, `npm test`, and `npm run build` on pushes and pull requests.
2. `.github/workflows/deploy.yml` — Automatically builds with `VITE_BASE_PATH="/${{ github.event.repository.name }}/"` and deploys `dist/` to GitHub Pages on pushes to `main`.

To enable GitHub Pages on your repository:
1. Push this repository to GitHub with `main` as the default branch.
2. Open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to `main` (or trigger **Deploy to GitHub Pages** manually from the Actions tab).

If hosting at a custom root domain (`/`), override `VITE_BASE_PATH=/` in the workflow environment.

## Scientific Data Citations

- **NASA / JPL Planetary & Solar Fact Sheets** (planetary radii, orbital periods, axial tilts, gravity, temperatures, moon counts)
- **Event Horizon Telescope (EHT) Collaboration** (M87* and Sgr A* mass and shadow parameters)
- **ESA Gaia DR3, Hubble & JWST Archives** (nebula distances, stellar clusters, TRAPPIST-1 system parameters)
- **Planck Collaboration** (large-scale cosmic energy proportions)

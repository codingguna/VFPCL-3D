# Vanur Farmer Producer Company Limited — 3D Shop & Manufacturing Unit

Interactive 3D digital twin and web showcase of the **Vanur Farmer Producer Company Limited** (*Siraazhi* wood-pressed oils) shop-cum-manufacturing building in Kiliyanur / Thailapuram, Vanur Taluk, Villupuram, Tamil Nadu.

Built in **Blender 3.6 LTS** (via `mcp-for-blender`) from real reference photos and exported as a `.glb` model into a **Vite + React + TypeScript + React Three Fiber** web interface.

---

## Features

- **Real-world shop digital twin** modeled from 11 site photos in `images/` (exterior signage, yellow/teal/brown walls, concrete plinth & steps, shutters, corrugated steel roof & siding, green side door, roof water tank).
- **Real photo-textured signage** packed into the `.blend` and embedded in the `.glb` (main VFPCL banner, left services flex banner, shareholder board, blue chalk *தகவல் பலகை*, Federal Bank UPI QR, and interior *Exposure Visit* boards).
- **Interactive Camera Tour:** Smooth transitions between `Front`, `Oil Rack`, `Hero Bottles`, `Machines`, `Office`, and `Cutaway`.
- **Roof On / Cutaway Toggle:** Instantly hide or show the `03_Roof` collection to inspect the floor plan from above.
- **Lighting Presets:** Switch between **Day**, **Sunset**, and **Night** lighting with matching sky, fog, sun, and interior shop/bay practical lights.
- **360° Oil Bottle Studio Preview:** Click any oil bottle or 5L can in the scene to open an interactive draggable turntable preview with oil details, sizes (`500 ml` / `1 L` / `5 L`), and a WhatsApp inquiry button (`97516 80093`).
- **Machine Inspector:** Click `Mara Chekku #1`, `Mara Chekku #2`, or the `BALAJI` unit to view machine details and its role in the manufacturing bay.

---

## Project Structure

```text
d:\software\3d\
├── vanur_fpc_shop.blend        # Blender 3.6 digital twin (449 objects, 10 collections, packed textures)
├── addon.py                    # ahujasid/mcp-for-blender Blender add-on (v2.11)
├── images/                     # Real shop reference photos (11 JPGs)
├── SKILL.TXT                   # List of skills, MCP servers, and installed skill packs used
├── README.md                   # This file
└── web/                        # Interactive 3D web frontend (Vite 8 + React 18 + R3F + Three.js)
    ├── public/models/
    │   ├── vanur_fpc_shop.glb  # Exported glTF 2.0 binary (~18.49 MB, textures embedded)
    │   └── scene_meta.json     # Three.js Y-up camera viewpoints & toggleable roof object list
    ├── src/
    │   ├── components/
    │   │   ├── ShopScene.tsx   # Main 3D shop canvas, camera glides, lighting, roof toggle, raycasting
    │   │   └── BottleStudio.tsx# 360° turntable preview modal for oil bottles & 5L can
    │   ├── data/
    │   │   └── catalog.ts      # Product & machine info, camera view definitions, hit matchers
    │   ├── App.tsx             # HUD layout, controls, loader, inspector modals
    │   ├── index.css           # Glassmorphic UI styling
    │   └── main.tsx
    ├── package.json
    ├── vite.config.ts          # Configured with @vitejs/plugin-react v6 (OXC) & host 0.0.0.0
    ├── tsconfig.json
    └── .gitignore
```

---

## Blender Scene Collections (`vanur_fpc_shop.blend`)

| Collection | Contents |
| --- | --- |
| `01_Ground` | Soil ground, asphalt road apron, concrete plinth, front/rear steps |
| `02_Building_Shell` | Yellow front walls, teal office wall, brown back wall, corrugated siding, green metal side door, shutters, dark-green storage room |
| `03_Roof` | Corrugated steel roof, purlins, white water tank & stand (toggleable for cutaway) |
| `04_Signage` | UV-mapped banners & boards from the real shop photos |
| `05_Shop_Showcase` | 4×4 white aluminum/glass oil rack, flip-top counter, 3-tier groundnut pouch counter |
| `06_Oil_Bottles` | 1L PET bottles (Coconut green-cap, Sesame red-cap, Groundnut yellow-cap) & 5L Siraazhi cans + hero counter lineup |
| `07_Manufacturing_Machines` | Two uncovered blue *Mara Chekku* presses, `BALAJI` unit, starter switchboxes, service blocks & stool, brown chairs |
| `08_Office_Interior` | Yellow-clothed billing desk, PC/monitor/keyboard/mouse/speakers, HP printer, overhead cabinet, trophy/lamp shelves, ceiling fan |
| `09_Storage_Room` | Gunny seed sacks, plastic basins, wooden crate |
| `10_Cameras_Lights` | Sun/area lights and 6 named tour cameras (`Cam_Front`, `Cam_OilRack`, `Cam_BottleCloseup`, `Cam_Machines`, `Cam_Office`, `Cam_Cutaway`) |

---

## Running the Web Frontend

### Prerequisites
- Node.js & npm (tested with Node `v26.15.1` / npm `11.21.3`)

### Commands
```powershell
cd d:\software\3d\web
npm install
npm run dev
```

- **Dev server:** Binds to `0.0.0.0:5173` (`http://localhost:5173` or your local network IP on port `5173`).
- **Production build:** `npm run build` (`tsc && vite build` using Vite 8 + `@vitejs/plugin-react` v6 OXC).
- **Preview build:** `npm run preview` (binds to `0.0.0.0:4173`).

---

## Planned Refinements (Next Reference Pass)

- Wrap-around printed **Siraazhi** labels on each 1L bottle and 5L can
- Smoother sculpted 5L handled jerrycan mesh
- Exact uncovered geometry & nameplates for both *Mara Chekku* presses and the `BALAJI` unit
- Additional side/interior wall angles as more photos are added

After updating `vanur_fpc_shop.blend`, re-export to `web/public/models/vanur_fpc_shop.glb` (with procedural nodes temporarily bypassed to direct `Base Color` values so glTF preserves solid wall/oil colors while keeping `Mat_Sign_*` image textures intact) and refresh the browser.

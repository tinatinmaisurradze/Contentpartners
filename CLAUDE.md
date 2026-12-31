@AGENTS.md

# Content Partners: handover

Read this first. The owner of this project (Nino) may upload this folder and only say what she wants changed. Everything needed to continue is here.

## What this is
- A gift from Nino to her sister **Ani** and Ani's work partner **Megi**. Their brand is Content Partners (instagram.com/contentpartners, tiktok.com/@contentpartners). It is also a piece in Nino's own portfolio, so quality matters more than speed.
- Both girls film and both edit. They met at Alterbridge University in Tbilisi, PR faculty. They began by posting that they were new and would film for free; now it is paid work.
- Clients can be any business: café, beauty, bar, clinic, restaurant, workshop, cottage, other.

## What Nino asked for and wants kept
- **Phone first.** Most visitors use a phone. Check 375 to 430 px wide before anything else, then her MacBook (about 1280 × 611).
- It must never lag, shake or jump. Smooth, even movement everywhere.
- Georgian first, English second. The Georgian must sound natural, not translated. Informal "შენ". Both languages must fit.
- Must not look like a template or like AI. Solid colours, chic, modern. No prices, no real client names.
- Visitors contact the girls only by direct message on Instagram or TikTok. No forms, no email, no phone number.
- Things she liked: the paper cutouts and paper scenery, the big name in the opening, the lamp joke in the contact section, the reel phone with the timeline, raw and edited comparison.
- Things she rejected: pink and cheap looks, blur on photos, plain carousels, sample or template wording on the page, a scroll-mouse icon, buttons lying on top of the lamp, sounds that start by themselves.
- Palette (her request, 2027): burgundy `#5A1530` / ink `#3B0B20`, baby blue `#C6D8EA`, pink `#EDBBC6`, cream `#F8EEDF`, crimson accent `#C8405A`. Business colours are in `src/lib/projects.ts`.
- She works in VS Code on a Mac and deploys with Vercel. Give her exact terminal lines. She writes in English and Georgian.

## How the page works
One page, five parts, one animation loop (`src/components/SmoothScroll.tsx`: Lenis for wheel and trackpad, native scroll on touch). There is no scroll snapping on purpose: each part stays pinned long enough, and changes play by the clock.
1. **Opening + suitcase** `Journey.tsx`, `lib/scene.ts`. The girls stand in the visitor's kind of business; tapping the word or the page changes the whole set. `Scene.fit()` keeps the word off Ani's face: long words get smaller (`EDGE` in `lib/scene-data.ts` is her outline). On scroll the cutouts turn into photos (`CUT` in `lib/scene-data.ts` places each cutout exactly over its photo) and land in the lid (`LID`). Items drop in by clock, not by scroll. The closing lid (`lib/frames.ts`) is 72 pre-rendered pictures at 60 per second with easing and motion blur already in them; phones play every second one. The camera makes one single movement while it closes: two movements looked like shaking.
2. **Message** `DmStarter.tsx`, `lib/dm.ts`. Writes the visitor's first message, copies it and opens the chat. On a computer it is held in place next to the case; on a phone it is a sheet. The object of the chosen business stands on the closed case (`Props` in `Journey.tsx`): `o-*.webp` is the object alone, `h-*.webp` is only its shadow. The object falls, the shadow stays on the lid. Never cut objects out of a photo of the case: pieces of the case then fall with them.
3. **Work** `Work.tsx`, `Reel.tsx`. One screen per business type. `showcase()` in `lib/projects.ts` decides what plays: the shelf from the studio, then the first real project, then a built-in idea. Ideas use stock photos and are labelled "ასე გადავიღებდით", so nothing pretends to be real client work. Keep it honest.
4. **Story** `Story.tsx`, `lib/rally.ts`. A chat: the visitor's reply button and scrolling do the same thing. The last step is the passing game.
5. **Contact** `Contact.tsx`, `lib/chain.ts`. Film lamp with a ball chain (simulated on a small canvas). It pulls itself once so people see what it is for. Works by drag, tap and keyboard.
- `lib/i18n.tsx` holds every visitor text as [Georgian, English]. `lib/sound.ts` is silent until switched on.
- `src/studio/` is the private planner in plain JavaScript (calendar, projects and shelf, money split, site texts). `store.js` uses Supabase when the two keys exist, otherwise localStorage key `cp-studio-1`. Security is in the database rules, `supabase/schema.sql`.

## Pictures
`source/` contains the photos, masks, Blender scripts and textures. Change a render, then run `pack.py`, which writes `public/` and updates `src/lib/scene-data.ts`.
```
pip install bpy pillow numpy scipy opencv-python-headless
python source/case.py lid: stage:0,1,2,3,4,5,6,7 item:1,2,3,4,5,6,7 field:0,1,2,3,4,5,6,7 play:0,1,…,71   # the suitcase, about 80 minutes on 2 cores
python source/lamp.py ; python source/things.py                                                        # lamp, business objects
python source/cutouts.py ; python source/beam.py ; python source/pack.py
```
Add `-lo` to a Blender script for a quick look. New portraits need `cutouts.py` (outline polygons are by hand; automatic cutouts removed Megi's green top, so always check that nobody loses clothing) and new `lid:`, `stage:` and `play:` renders, because the photos lie in the lid. Never alter the girls' faces or bodies.

## Before handing over a change
`npm run check` (types, lint, build), then look at every part in both languages at 390 × 760, 375 × 620, 1280 × 611 and 1440 × 820, click everything, and measure frame times while scrolling. Give new names to changed pictures if they may be cached.

## Still open
- Real reels from Ani and Megi. They can add them in the studio.
- Supabase and Vercel accounts belong to Nino or the girls; the steps are in README.md.

# Reference Video Reverse-Engineering Breakdown

**Source File:** `What happened after 20 years of childlessness #realstory #family #emotional.mp4`  
**Technical Specs:** `720x1280` (9:16 vertical), `30.00 fps` CFR, `149.6s` (2m 29.6s), H.264 Main Profile, AAC Stereo 44.1 kHz.

---

## 1. Visual Pipeline Verdict
- **Primary Medium:** **100% Cel-Shaded 3D Animation** (consistent geometric topology, stable perspective parallax, zero AI warping/flicker, crisp inverted-hull / Freestyle ink outlines, reusable 3D character rigs and modular low-poly set pieces).
- **Character Architecture:**
  - **Head:** Warm peach/terracotta sphere/ellipsoid with 2-band toon shading and thick dark-brown/black outline.
  - **Torso/Garment:** Flared conical robe (white thobe for men, hooded abaya/hijab cloak for women in burgundy, deep purple, teal, ochre-brown; white lab coat + stethoscope for physicians).
  - **Headwear:** Geometric embroidered skullcap (kufi) with zigzag/dotted pattern bands for men; draped hooded hijab for women.
  - **Limbs:** Smooth curved tubular "noodle" arms with spherical hand tips, animated procedurally for waving, gesturing, holding cups, or raising hands in prayer.
  - **Facial Rig:** 2D flat/curved decal plane slightly offset in front of the head sphere with swappable eye states (neutral oval, happy `^ ^`, joyous `> <`, sad tilted brows, closed), viseme mouth shapes (neutral, open, `O`, wavy frown, wide smile), animated teardrop (`💧`), and age progression (brown beard → white beard).

## 2. Environment Inventory (8 Reusable 3D Sets)
1. **Arabian Majlis (Living Room):** Sadu woven bolsters, low green/blue sofas, patterned geometric red/gold/blue rug, round wooden table with brass dallah coffee pot and finjan cups, arched lattice windows. Lighting shifts from warm amber daylight to cool indigo twilight during emotional divorce beats.
2. **Symbolic Ring Void:** Deep starry indigo backdrop over a warm wood ledge; two gold bevelled rings spin together, then separate and roll apart on divorce cues.
3. **Desert Farm Courtyard:** Ochre sand ground, circular stone/brick well with animated water ripples, wooden swing set (empty swing as the visual motif of childlessness; filled with playing kids + striped ball at the finale), rotating lattice windmill, low-poly date palms, crenelated mud-brick courtyard wall with blue studded wooden gate, flowering shrubs, sunflowers.
4. **Medical Clinic (Riyadh & Local):** Teal clinical walls, horizontal venetian blinds, wall ECG monitor, desk with pen cup, medical chart folder with `+` cross, and ultrasound monitor with animated static + fetal silhouette.
5. **Yemeni Mud-Brick City Street:** Multi-story terracotta mud-brick towers with white-framed arched windows, narrow street, potted plants.
6. **Desert Highway:** Asphalt road with yellow dashed lane lines, desert dunes, date palms, vintage boxy teal sedan driving laterally; later features Riyadh's Kingdom Centre Tower in the skyline.
7. **Official Document Desk:** Overhead angled close-up of permit/medical report paper with animated red ink stamp press and medical folder.
8. **Night Prayer Room:** Cool indigo candlelit majlis, crescent moon outside the arched window, flickering oil lamp glow, hands raised in heartfelt prayer.

## 3. Pacing, Camera & Packaging
- **Shot Rhythm:** Fast 1.5s–4.5s cuts matching narrative clauses; uses shot/reverse-shot dialogue framing, smooth camera push-ins on emotional reveals, overhead tilt on the farm well, lateral car tracking, and macro close-ups on rings, clock hands fast-forwarding, and documents.
- **Captions:** Centered in lower third (~78% height), heavy bold white sans-serif with thick black stroke and soft drop shadow; active spoken word highlights in bright golden yellow (`#FFD43B`), 2–4 words per chunk. Occasional small top-right contextual badge.
- **Audio & SFX:** Calm conversational male narrator voicing both narration and subtle dialogue shifts; soft emotional underscore ducked under speech; crisp synced Foley (ring clink, clock fast-forward, car pass, stamp thud, ultrasound beep, cheerful finale cues).

## 4. Copyright-Safe Rewrite Strategy
This repository implements the complete cel-shaded 3D storytelling engine in **Three.js + Vite + Playwright + `edge-tts` + FFmpeg + 6-job GitHub Actions**, paired with an **original, copyright-safe narrative** (*The Empty Swing: 22 Years of Waiting*) in `config/story.json` so you can render and publish safely—or drop in new `story.json` scripts to produce unlimited episodes with the same 3D engine.

# CAPPYLORD™ — COMBINED DESIGN SPECIFICATION & AUDIT (`CAPPYLORD-COMBINED.md`)

> **Source of Truth Audited:** `CAPPYLORD_PROTOTYPE.md` (`CAPPYLORD_CARD_GAME.pdf` — Codex Draft 1 + expansions, 655 lines) cross-compared against the live codebase (`index.html`, `style.css`, `game.js`, `cards.js`).
> **Core Design Mandate:** *"Simple to Play, Infinite to Master"* — keep playing mechanics clean and fast so nobody gets lost, while packing deep lore, sacred geometry, sound/frequency, color alchemy, and ritual symbolism into art, flavor, and the inspectable Codex/Lore layer.

---

## 1. PROTOTYPE CONFLICTS RESOLVED (Single Canonical Choice Used Everywhere)

`CAPPYLORD_PROTOTYPE.md` contains multiple competing drafts. To eliminate all contradictions, ONE option is locked for every conflict below and used everywhere in this specification:

| Conflict in `CAPPYLORD_PROTOTYPE.md` | Prototype Variants Found | **LOCKED CANONICAL CHOICE** | Why |
|---|---|---|---|
| **Starting HP** | **40 HP** (Draft 1, Sec 4) vs **20 HP** default customizable (Older Progress Summary, Sec 4) | **20 HP** | Matches the fast, punchy YGO-mobile duel pace and the live `game.js` engine. 40 HP stalls matches on phones. |
| **Deck Size & Copy Limits** | **30–40 cards, max 3** (Draft 1) vs **Starter 30 / Standard 40 / Expansion 50–60** (Base Format) vs **40–60 cards, max 3 common, max 1 legendary/mythic, 1–3 colors, 10 sideboard** (Master Codex) | **40-card Main Deck + separate Fusion Pool**; **max 3 copies** (Common/Rare/Epic), **max 1 copy** (Legendary/God-tier), **min 3 ROYGBIV colors**, no sideboard | 40 cards hits the sweet spot between consistency and variety (matching all 3 starter decks in `cards.js`) without bloat. |
| **Board Zones & Playmat (3 layouts)** | **Layout A (Draft 1):** 5 Main + 1 Fusion + 3 Trap/Spell + 1 Relic + 1 Sigil Aura + Codex + Deck + Discard<br>**Layout B (YGO):** 3 CappyForm + 2 Spell + Fusion Gate + Grave + Source Crystal<br>**Layout C (Sacred Zones):** 7 Chakra Gates with positional bonuses | **5 Cappy slots + 3 Spell/Trap/Relic slots + 1 Field/Sigil slot + Deck Pile + Graveyard + Fusion Pool** | Preserves mobile readability while allowing full combo breadth. Positional 7-Chakra Gate math stays optional/cosmetic so casual players aren't overwhelmed. |
| **Stats System** | **ATK 2500 / DEF 1800** (Crystal Basilisk Entry 1, Sec 17) vs **Small Power/HP (2–8)** (Sapphire Griffin, Solar Seraph, Entry 2, `cards.js`) + **Defense stat** | **Small integers `Power` (2–8) + `HP` (3–7)** + **Defense Mode (no 3rd DEF number)** | Small numbers obey *"dont over complicate the game"*; Defense Mode (90° rotation, halved damage, 1-hit survival shield) delivers tactical defense cleanly. |
| **Card Type Taxonomy** | **Draft 1 Table:** `CappyForm`, `Spell`, `Trap`, `Fusion`, `Relic`, `Field`, `Sigil` vs **Older:** `Upgrades`, `Downgrades`, `Actions` vs **YGO:** `Artifacts` | **7 Canonical Types:** `CappyForm` (subkinds: `cappy`, `familiar`, `spirit`), `Fusion CappyForm`, `Spell`, `Trap`, `Relic`, `Field`, `Sigil` (+ `Fusion Spell` / Ritual trigger) | Unifies Upgrades/Downgrades into Spells/Relics and Artifacts into Relics. Keeps `Sigil` as the Sacred Geometry/frequency passive aura slot sharing the Field/Aura layer. |
| **Turn Flow (Versions A, B, C)** | **A:** Draw -> 1 Play -> Battle -> End (max 7)<br>**B:** 5 hand -> Draw -> 1 Play -> Optional Boost<br>**C:** Draw -> Main -> Battle (attack/defend) -> End | **Unified 4-Phase Turn:** Start/Draw -> Main (1 Normal Summon + 1 Trap/Relic + Unlimited Spells/Field/Fusion/Switch ATK↔DEF) -> Battle (Turn 2+) -> End (Hand Limit 7) | Combines Versions A and C cleanly while keeping Turn 1 first-player attack lock for fairness. |

---

## 2. RETAINED (Kept Exactly From `CAPPYLORD_PROTOTYPE.md`)

- **Core Identity & Philosophy:** *"Simple to Play, Infinite to Master"* — ROYGBIV alchemy + Sacred Geometry + turn-based duel board without rule overload.
- **Opening Setup & Hand Limit:** Start with **5 cards**, draw **1 card/turn**, **7-card max hand limit**.
- **2–4 Player Modes:** Supports **Solo vs AI (1v1)** and **2–4 player Free-for-All (Local Pass-and-Play)**.
- **8-Color Archetype System (Sec 6 + 16K):**
  - *Red (Root / Fire / C):* Warrior Cappy, Viking Cappy, Fire Sage Cappy
  - *Orange (Sacral / Water-Flow / D):* Trickster Cappy, Cyberpunk Cappy, Alchemist Cappy
  - *Yellow (Solar / Air / E):* Solar Cappy, Enlightened Sage, Bard Cappy
  - *Green (Heart / Ether / F):* Forest Guardian, Herbalist Cappy, Earth Shaman
  - *Blue (Throat / Sound / G):* Oceanic Mystic, Water Vortex Cappy, Cyber Mage
  - *Indigo (Brow / Light / A):* Shadow Ninja Cappy, Cosmic Wavelord, Dreamwalker
  - *Violet / White (Crown / Spirit / B):* Fusions & God-tier omni-spectrum masters
- **Preserved Prototype Cards, Lore & Mechanics:**
  - *Solar Seraph of the Golden Light* (Yellow, `8/6`, *Solar Pulse* + *Radiant Shield*, exact Note E / 320 Hz / Dodecahedron / spiral-light ritual lore).
  - *Sapphire Griffin* (Blue, `4/6`, negates opponent Red card once per turn, Mental Clarity lore snippet).
  - *Prismalux the Vortex Crown* (God-tier White, counts as all colors, *Fractal Implosion Burst*).
  - *Solunara, Timeworn Star* (Legendary Violet, Graveyard Spell recursion).
  - *Spectral Wanderer* (takes Power/HP of last ally played), *Colorburst Myconid* (multi-color Power scaling), *Toxic Vine Lord* (Corruption debuff).
  - *Ember Cat → Fire Lynx* (**Phase Shift** using Fusion Meter).
  - *Fractal Pulse*, *Vortex Shield*, *Aether Rebalance*, *Corruption* (-1 Power debuff).
- **Card Frame Anatomy (Sec 5):** Card Name, ROYGBIV Rainbow Bar, Art Box, Type/Color Strip, Effect Box, Corner Power/HP Badges, Rarity Gem/Holo Shine, 3D Flip Inspection, and Lore Modal.

---

## 3. ADDED (Built in Live App, NOT in `CAPPYLORD_PROTOTYPE.md`)

1. **Dual AI Modes (`index.html`, `game.js`, `netlify/functions/groq-chat.js`) [MUST KEEP]:**
   - **CappyLord Card Game AI (`#aiModeCappy`):** Answers strictly about CAPPYLORD cards, decks, colors, fusions, zones, and rules.
   - **Free / Freedom AI (`#aiModeFree`):** Unrestricted general AI via `/.netlify/functions/groq-chat` (`openai/gpt-oss-120b` → `openai/gpt-oss-20b`), with live tab switching in Wave Buddy and the collapsed bubble chat.
2. **Direct Attack Enforcement Turn 2+ (`game.js`, `index.html`, `style.css`) [MUST KEEP]:**
   - Turn 1 (`ply === 1`) cannot declare attacks. Starting Turn 2+ (`ply >= 2`), players can attack opponents directly via **⚡ Direct Attack**, opponent banner click, or empty `#f1` slot ONLY when opponent controls 0 Cappys; blocked if any enemy Cappy is on field.
3. **Defense Mode — Horizontal 90° Rotation & 1-Hit Protection (`game.js`, `style.css`, `index.html`) [MUST KEEP]:**
   - Every friendly Cappy has an `ATK ↔ DEF` switch button on its slot badge, `#fieldActionBar`, and `#sw`.
   - `DEF` rotates card **90° horizontally** (`.pos-def`), halves incoming battle damage (`max(1, floor(ATK / 2))`), and prevents destruction from a single higher-Attack hit (surviving at 1 HP once per stance/turn).
4. **Familiar Bond (`+1/+1`) Mechanic (`cards.js`, `game.js`):** Shared field bonus when `familiar` + `befriended_by` Cappy fight together (*Ember Cat/Fire Lynx ↔ Fire Sage Cappy*, *Violet Phoenix ↔ Warrior Cappy*, *Sapphire Griffin ↔ Oceanic Mystic*, *Colorburst Myconid ↔ Herbalist Cappy*).
5. **Expanded Playable Set in `cards.js` (to complete 3 playable 40-card decks):** Added *Solar Flare*, *Rage of Root*, *Sun Shield*, *War Drum*, *Radiant Counter*, *Crown of Courage*, *Phoenix Rebirth*, *Mind Tide*, *Toroidal Mirror*, *Torus of Ken*, *Vortex Fusion*, *Deep Freeze*, *Echo Wave*, *Mystic Draw*, *Herb Bloom*, *Alchemist Transmute*, *Vine Growth*, *Vine Snare*, *Philosopher's Vial*, *Verdant Fusion*, *Nature Shield*, *Orange Spark*, *Harmony Bloom*, *Solar Field*, *Ocean Field*, *Garden Field*, *Tide Bard*, and *Cosmic Sage* (filling out Decks 1–3 cleanly with prototype-aligned themes).
6. **Collapse Chain Signature on *Cosmic Wavelord* (`cards.js`, `game.js`):** Once per duel, destroying a Cappy in battle lets you play up to 2 Spells free.
7. **Mobile Architecture & Polish:** Wave Buddy floating bubble (`BUBBLE_RULE`), Pass-and-Play privacy screen (`#passOverlay`), built-in Strategy Playbook (`#playbook`), on-screen boot error handler (`#bootError`), bright ROYGBIV card borders, and active `#fieldBanner`.

---

## 4. EDITED / CHANGED (Changed From `CAPPYLORD_PROTOTYPE.md` & Why)

| Feature | Prototype Version | Live Build Version | Why Changed |
|---|---|---|---|
| **Summoning Economy** | Mana/Essence by color (`Master Codex`) OR 1 card/turn (`Draft 1`) | **1 Normal Summon / turn** + **Spirits quick-summon** + **Fusion Meter (`FM`)** | Eliminates mana-screw and per-color resource tracking overhead on mobile. |
| **Solar Seraph Summon** | Ritual + Fusion (`Yellow + White + Fire Spell`) | **Main-deck Legendary** (`8/6`, max 1 in *Solar Vanguard*) | Keeps starter deck playable immediately without requiring external Ritual spell setup. |
| **Violet Phoenix Recipe** | Red Form + Blue Form (Sec 10 Table) | **1 Red Cappy + 1 Other-Color Cappy** via *Phoenix Rebirth* | Allows *Solar Vanguard* (Red/Yellow/Orange) to summon its own Fusion without needing Blue cards. |
| **Sapphire Griffin Aura** | Static `"Aura: Mental Clarity – Blue zone cards gain +1"` | Moved Aura text to `lore`; mechanical boost comes from **Familiar Bond (+1/+1)** with *Oceanic Mystic* | Keeps passive board math unified under Bond & Field cards. |
| **Solunara Effect** | `"Can reverse the last card played"` | **Replay 1 Spell from Graveyard for free each turn** | Avoids complex stack-rewind state bugs while preserving time-loop identity. |
| **Colorburst Myconid** | `"Gains strength when all 7 colors are in play"` | **+1 Power for each color on your field** (+ Bond with *Herbalist Cappy*) | Works organically on 3-color starter decks while rewarding full rainbow setups. |
| **Torus Vortex Core / Ken Wheeler** | *Auralis Infinitum* — full field/hand Resonant Reset | Adapted into Relic **Torus of Ken** (+1 FM per Spell cast) | Prevents frustrating full-game reset loops in casual matches while honoring the prototype reference. |
| **Crown of Courage vs Forgebrand Blade** | Prototype listed *Forgebrand Blade* (+2 ATK to Fire) | Named **Crown of Courage** (+2 Power to Red Cappys) in *Solar Vanguard* | Same mechanical role (+2 ATK/Power Red equip Relic) unified under a Cappy-themed Relic name. |
| **Ritual Invocation Prompts** | Printable mini-challenges / breathwork / chanting to unlock tokens | Stored strictly inside inspectable **`lore` / Codex layer** (optional) | Follows prototype directive to keep depth in flavor/ritual without slowing down turn flow. |

---

## 5. ELIMINATED / DUPLICATED (Removed or Merged & Why)

- **Removed:** Per-color mana pool, 7 positional Chakra Gates (`Root Gate`–`Void Ring`), Dice re-roll bonuses, `Sideboard` (10 cards), and separate `Upgrades`/`Downgrades` card classes (folded cleanly into `Spell` & `Relic`). *Reason:* Prevented rule bloat that violates *"dont over complicate the game"*.
- **Removed Duplicate/Contradictory Stats:** Dropped *Crystal Basilisk* Entry 1's `ATK 2500 / DEF 1800` scale in favor of Entry 2 / Draft 1's small `Power 2–8 / HP 3–7` numbers.
- **Merged:** Prototype `Artifacts` / `Weapons` / `Tools` merged into **Relics** (`Crown of Courage`, `Torus of Ken`, `Philosopher's Vial`). Prototype *Illusions / Light-Mirrors* concepts folded into Reactive `Traps` (*Toroidal Mirror*, *Radiant Counter*).
- **Disabled Unused Data Duplicate:** `docs/cards.json` kept strictly inactive; `cards.js` is single source of truth at runtime.

---

## 6. MISSING (In `CAPPYLORD_PROTOTYPE.md`, Still Missing From Live Build)

### A. Prototype Game Mechanics & Win Conditions (Status Check)
1. **Secondary Win Condition — Great Convergence / CappyFormation (Cosmic Chain) — DONE / FIXED:** In `checkVictory()`, if a player controls all 7 ROYGBIV colors (Red, Orange, Yellow, Green, Blue, Indigo, Violet) at end of any action, they win. *Prismalux* counts as 1 missing color wildcard only, NOT auto-win alone.
2. **Standalone `Sigil` Card Type & `Ritual Summon` Method:** Neither `Sigil` aura cards (*Sigil of the Vortex*, *Sigil Surge*) nor *Ritual Summon* discard-chant summons exist as playable cards in `cards.js` (planned for Set 002).
3. **2 Previously Unimplemented Card Effects Written in `cards.js` — DONE / FIXED:**
   - **Alchemist Cappy — FIXED:** At start of turn, swaps weakest hand card with top of deck.
   - **Spectral Wanderer — FIXED:** On summon, copies Power/HP of last ally played this turn.
4. **Optional Guard / Echo / Phase Flip Keywords (Sec 9):** *Guard* (fulfilled by Defense Mode & Shields), *Echo* (triggers again next turn), and additional *Phase Flip* cards (beyond *Ember Cat*'s Phase Shift).

### B. Missing Prototype Card Pool (~46 Named Prototype Cards Not Yet in `cards.js`)
- **Sec 16A God-tier (8/10 missing):** *Auralith of the 7-Sing*, *Chroma Seraphion* (`Harmony Nova`), *Zerogon Echo of the Void*, *Elderaether Dragonox*, *Mythralith Ascendant*, *The Unformed One*, *Noetikon Prime*, *Cappricornus*.
- **Sec 16B–16I Color Archetypes (26 missing):**
  - *Red:* Blazebeak Griffin, Moltra Lava Lancer, Flareling Spryte, Scarlord Craterox, Cindertail Vulpixia
  - *Orange:* Emberwave Dancer, Solarion Mechazoa, Pumpkron Chimeraclaw
  - *Yellow:* Voltpetal Bumbleon, Zapscorch Pixibolt, Sunhalo Owlume
  - *Green:* Verdantusk Behemoth, Thornshade Spriggloid, Sapherna Dryad Warden
  - *Blue:* Mistwillow Sirenette, Cryomancer Kitari, Depthsinger Shalun
  - *Indigo:* Oculith Seerbeast, Moonshroud Lynkara, Gloomsworn Batlock
  - *White:* Halcyon Divinarch, Lumyn Wispseer, Radieth Solar Flame
  - *Black/Void:* Umbrosk Revenant, Dreadcoil Mantilich, Xylnar the Hollow
- **Sec 16K Violet Trio (3 missing):** *Mad Scientist Cappy*, *Mystic Seer*, *Spirit Guide*.
- **Sec 17 Detailed Cards & Five Solids (9+ missing):** *Crimson Dragon of the First Flame* (*Ash Serpent*), *Crystal Basilisk of the Indigo Abyss* (*Aether Serpent* + *Dream Weaver*), *Solar Merkabynx*, *Torus Vortex Core — Auralis Infinitum*, *Vector Equilibrium — Equilux Coreframe*, *Crystal Matrix Seed — Quantum Bloom Entheon*, *The Great Stellated Dodecahedron — Voidwalk Seraphon*, and the *Five Solids of the Aether Throne* (*Rootfire Initiate [Tetrahedron]*, *Atlas Framewalker [Cube]*, *Skyblade Lumina [Octahedron]*, *Naiad's Dreamcoil [Icosahedron]*, *Aetherion Voxgate [Dodecahedron]*).
- **Sec 18–19 Spells, Relics, Sigils & Illusions:** *Sigil Surge*, *Sigil of the Vortex*, *Ritual Serpent*, *Forgebrand Blade*, *Chronoglass Hourdrop*, *Violet Prism Lens*, *Mimicform Mirage*, *Illusory Prismwall*.

### C. Missing Content, Art & Modes
- **60 Custom Card Art PNGs** in `assets/` (matching `cards.js` slugs).
- **Lore Entries on 56/60 Live Cards** (only 4 cards have populated `lore` with Chakra/Note/Hz/Geometry/Ritual prompt).
- **Custom 40-Card Deck Builder** (save/load user decks vs inspect-only starter viewer), **Lore Trials Campaign**, **Lore Codes**, **Online Multiplayer**.

---

## 7. ASSESSMENT (What to KEEP, CHANGE, or DROP)

| Action | Item | Reasoning |
|---|---|---|
| **KEEP** | **20 HP · 40-Card Decks · Small Power/HP (2–8) · 5+3+1 Board Zones** | Locked consensus honoring prototype philosophy (*"Simple to Play, Infinite to Master"*). |
| **KEEP** | **All 3 Gameplay Fixes Already Built:** Dual AI Modes (`CappyLord AI` + `Freedom AI`), Turn 2+ Direct Attack, and Defense Mode 90° rotation + 1-hit survival | Tested, intuitive on mobile, and directly answers playability feedback. |
| **KEEP** | **All Sacred Geometry / Chakra / Frequency / Ritual Layers in `lore`** | Delivers deep esoteric richness inside card inspection & Playbook without slowing duels. |
| **KEEP (DONE / FIXED)** | **Great Convergence Win Condition (`checkVictory`)** | In `checkVictory()`, if a player controls all **7 ROYGBIV colors** (Red, Orange, Yellow, Green, Blue, Indigo, Violet) at end of any action, they win. *Prismalux* counts as 1 missing color wildcard only, NOT auto-win alone! |
| **KEEP (DONE / FIXED)** | **Implement *Alchemist Cappy* & *Spectral Wanderer*** | Both now match their printed `cards.js` effects 100%: *Alchemist Cappy* swaps weakest hand card with top of deck at start of turn; *Spectral Wanderer* copies Power/HP of last ally played this turn on summon. |
| **CHANGE** | **Balance *Verdant Alchemist* vs *Solar/Vortex* & Add Future Expansion Sets** | Ship Set 001 (60 cards + 60 PNGs + lore fill-ins), then release the 46 Prototype Vault cards (Platonic Solids, Crystal Basilisk, Chroma Seraphion, Sigil cards) cleanly as Set 002 without bloating rules. |
| **DROP** | **7-Zone Positional Chakra Math, Color Mana Pools, 2500/1800 ATK/DEF numbers, & Mandatory Chants** | Eliminating these removes rule fatigue permanently. |

---

## 8. FINAL COMBINED GAME (Single Consistent Canon)

### A. Lore / Law Layer (The CappyVerse)
- **Mythos:** Flat Earth / Aether cosmology of vibrational light and dielectric currents; **CappyLords** are capybara sages embodying mastery of mind, body, and spirit across the 7 ROYGBIV frequency bands + White Omni-light + Black/Shadow Corruption.
- **Melendez-Goss Color-Frequency Law:** Every card carries an optional Codex profile (Chakra, Element, Musical Note, Hz Frequency, Platonic Solid, Cymatic Glyph, Affirmation/Ritual Prompt). **Gameplay stays fast; depth lives in the Lore & Art.**

| Color | Chakra | Element | Note | Archetype | Gameplay Identity |
|---|---|---|---|---|---|
| **Red** | Root | Fire | C | Warrior | Aggro, +Power buffs, raid HP damage |
| **Orange** | Sacral | Flow/Alchemical Water | D | Alchemist / Trickster | FM theft, cycling, Phase Shift evolutions |
| **Yellow** | Solar Plexus | Air/Light | E | Strategist | Team buffs, shields, passive burn |
| **Green** | Heart | Ether | F | Healer | HP healing, regen fields, permanent Corruption |
| **Blue** | Throat | Sound/Water | G | Bard / Mystic | High HP, Freeze, Spell/Trap disruption |
| **Indigo** | Third Eye | Shadow/Light | A | Mystic / Ninja | Trap evasion, Spell counters, Collapse Chain |
| **Violet** | Crown | Spirit | B | Sage / Fusion | High-impact Fusion bosses & Spell recursion |
| **White** | Omni | All-Spectrum | All | God-tier | Wildcard spectrum (*Prismalux the Vortex Crown*) |

### B. Canonical Card Types (7 Unified Types)
1. **CappyForm™** (`cappy`, `familiar`, `spirit`) — Core combat creatures with `Power` & `HP`.
2. **Fusion / Fusion CappyForm™** — Evolved boss forms summoned from the **Fusion Pool** via a `Fusion Spell` or **Phase Shift**.
3. **Spell** — Instant / sorcery effects (damage, heal, draw, freeze, buffs); moves to Graveyard on resolve.
4. **Trap** — Set face-down in Spell/Trap Zone; triggers automatically on opponent attack or Spell.
5. **Relic** — Equip-style continuous artifact occupying a Spell/Trap/Relic slot.
6. **Field** — Terrain card placed in the Field Zone; transforms board visuals & grants passive aura effects.
7. **Sigil** *(Codex Set 002 Expansion Type — shares Field/Aura slot)* — Passive Sacred Geometry frequency aura empowering a specific color, solid, or fusion turn without adding extra zone clutter.

### C. Canonical Zones (Per Player)
1. **Cappy Zone (5 slots):** Holds `CappyForm` & `Fusion CappyForm` in **ATK (vertical)** or **DEF (horizontal 90°)**.
2. **Spell / Trap / Relic Zone (3 slots):** Holds face-down `Trap` and face-up `Relic` cards.
3. **Field / Sigil Zone (1 slot):** Active `Field` (or future `Sigil` aura).
4. **Deck Pile:** 40-card main deck.
5. **Fusion Pool (Extra):** Holds `Fusion CappyForm` cards (drawn when Fused or Phase Shifted, never Normal Drawn).
6. **Graveyard (Void):** Destroyed Cappys, resolved Spells, triggered Traps, Fusion sacrifices.

### D. Canonical Rules & Turn Flow
- **Match Modes:** Solo vs AI (`1v1`), Local Pass-and-Play (`2–4` players FFA with hidden-hand **Tap to Reveal** screen). Online Multiplayer marked *Coming Soon*.
- **Setup:** **20 HP** per player, **5-card opening hand**, Player 1 starts Turn 1 (`ply = 1`).
- **Turn Sequence:**
  1. **Start / Draw Phase:** Draw **1 card** (skipped by Player 1 on Turn 1 `ply === 1`). Refresh attacks, clear expired Shields, resolve start-of-turn Field/Relic/Cappy triggers.
  2. **Main Phase:**
     - **1 Normal Summon** (`cappy` or `familiar`) per turn onto an open Cappy slot (enters vertical `ATK`, gains **+1 FM**). `spirit` Cappys (*Dreamwalker*) quick-summon freely.
     - **1 Trap or Relic** per turn onto an open Spell/Trap slot.
     - Cast unlimited **Spells**, **Field**, **Fusion Spells**, or valid **Phase Shifts**.
     - **Switch Mode (`ATK ↔ DEF`):** Freely rotate any friendly non-frozen Cappy between **Attack (vertical)** and **Defense (90° horizontal)** on your turn.
  3. **Battle Phase (Unlocked Turn 2+ / `ply >= 2`):**
     - Each non-frozen **ATK** Cappy may attack once per turn (`DEF` cards cannot attack).
     - **If opponent has Cappys on field (`opp.field.length > 0`):** Must target an enemy Cappy first — **Direct Attack blocked**.
       - *vs ATK Cappy:* Mutual damage equal to effective `Power`; `HP <= 0` sends Cappy to Graveyard.
       - *vs DEF Cappy:* Incoming damage is **halved** (`max(1, floor(ATK / 2))`). If hit by a higher-Attack card (or when multi-HP defender would be KO'd in one hit), **Defense Protection prevents destruction and saves it at 1 HP**; attacker only suffers `max(0, defPower - atkPower)` recoil.
     - **If opponent has 0 Cappys on field (`opp.field.length === 0`):** Declare **Direct Attack** against opponent HP directly!
  4. **End Phase:** Clear Freeze (`Deep Freeze` / `Vine Snare`) on the active player's Cappys; discard manually down to **7 cards** if over hand limit.

### E. Canonical Win Conditions
1. **HP Elimination:** Reduce opponent HP to **0** (in 2–4 player FFA, last player above 0 HP wins).
2. **Great Convergence (CappyFormation — Prototype Signature) `[DONE / FIXED]`:** In `checkVictory()`, if a player controls all **7 ROYGBIV colors** (Red, Orange, Yellow, Green, Blue, Indigo, Violet) at end of any action, they win! *Prismalux* counts as **1 missing color wildcard only**, NOT auto-win alone.

### F. Canonical Keywords
- **Bond (+1/+1):** Shared field between a `familiar` and its `befriended_by` Cappy gives **+1 Power / +1 HP** to both.
- **Phase Shift:** Pay **2 FM** on *Ember Cat* to evolve into *Fire Lynx* (+2 dmg to enemy), or trigger *Prismalux*'s once/duel *Fractal Implosion Burst* (-3 HP to all enemy Cappys).
- **Collapse Chain:** *Cosmic Wavelord* once/duel on battle KO casts 1 free Spell (+1 more if that Spell KO's a Cappy; max 2).
- **Corruption:** Hit enemy Cappy loses **1 Power permanently**.
- **Freeze:** Frozen Cappy cannot attack or switch ATK/DEF during its owner's turn; thaws at End Phase.
- **Defense Mode:** Horizontal 90° stance; halves incoming battle damage and survives 1 lethal hit at 1 HP.
- **Direct Attack:** Attack opponent HP directly when their Cappy Zone is empty (Turn 2+).
- **Guard / Shield / Radiant Shield:** Prevents incoming attack damage (`Solar Seraph` first hit/turn; `Sun Shield` / `Vortex Shield` for 1 turn).

### G. Full Card List

#### Part 1: Set 001 — Playable Core Roster (60 Unique Cards / 120 Copies in `cards.js`)
*(Items tagged `[ADDED]` were added cleanly to `cards.js` beyond the named cards in `CAPPYLORD_PROTOTYPE.md` to complete 3 balanced 40-card starter decks.)*

**Deck 1 — Solar Vanguard (40 Cards)**
1. **Solar Seraph of the Golden Light** ×1 (Yellow, Legendary, `8/6`, CappyForm): Solar Pulse (1 dmg to all enemy Cappys/turn) + Radiant Shield (prevent 1st attack/turn). Full 320 Hz / Note E lore.
2. **Warrior Cappy** ×3 (Red, Common, `4/4`, CappyForm): +1 Power if you control another Red Cappy.
3. **Viking Cappy** ×3 (Red, Common, `5/3`, CappyForm): When this attacks, +1 extra dmg to opponent HP.
4. **Fire Sage Cappy** ×3 (Red, Rare, `3/5`, CappyForm): Each turn, 1 dmg to 1 enemy Cappy.
5. **Solar Cappy** ×3 (Yellow, Common, `4/4`, CappyForm): When played, +1 Fusion Meter.
6. **Bard Cappy** ×3 (Yellow, Rare, `3/4`, CappyForm): All Yellow Cappys gain +1 Power.
7. **Ember Cat** ×3 (Orange, Common, `2/3`, Familiar — Bond: *Fire Sage Cappy*): Phase Shift: pay 2 FM → *Fire Lynx*.
8. **Fire Lynx** ×2 (Orange, Epic, `5/4`, Fusion CappyForm — Bond: *Fire Sage Cappy*): When summoned, 2 dmg to 1 enemy Cappy.
9. **Enlightened Sage** ×2 (Yellow, Rare, `4/6`, CappyForm): Survive battle → draw 1 card.
10. **Strategist Cappy** ×2 (Yellow, Rare, `3/5`, CappyForm): Look at top 3 cards, keep 1.
11. **Fractal Pulse** ×3 (Yellow, Common, Spell): Deal damage = number of colors you control.
12. **Solar Flare** ×2 `[ADDED]` (Yellow, Common, Spell): Deal 3 dmg to 1 enemy Cappy.
13. **Rage of Root** ×2 `[ADDED]` (Red, Common, Spell): All Red Cappys gain +2 Power this turn.
14. **Radiant Counter** ×1 `[ADDED]` (Yellow, Rare, Trap): Negate enemy attack & deal 2 dmg back.
15. **Crown of Courage** ×1 `[ADDED — evolved from Forgebrand Blade]` (Red, Rare, Relic): Red Cappys gain +2 Power.
16. **Solar Field** ×1 `[ADDED]` (Yellow, Rare, Field): All Yellow Cappys gain +1 HP.
17. **Phoenix Rebirth** ×1 `[ADDED]` (Red, Epic, Fusion Spell): Sacrifice 1 Red Cappy + 1 other-color Cappy → summon *Violet Phoenix*.
18. **Violet Phoenix** ×1 (Violet, Epic, Fusion CappyForm — Bond: *Warrior Cappy*): When summoned, 2 dmg to all enemy Cappys.
19. **Sun Shield** ×2 `[ADDED]` (Yellow, Common, Spell): Prevent all damage to your Cappys until next turn.
20. **War Drum** ×1 `[ADDED]` (Red, Common, Spell): Draw 1 card if you control 2+ Red Cappys.

**Deck 2 — Vortex Mystic (40 Cards)**
1. **Cosmic Wavelord** ×1 (Indigo, Legendary, `6/7`, CappyForm): Collapse Chain — once/duel on battle KO, play up to 2 Spells free.
2. **Sapphire Griffin** ×3 (Blue, Rare, `4/6`, Familiar — Bond: *Oceanic Mystic*): Negate opponent's 1st Red card once/turn.
3. **Oceanic Mystic** ×3 (Blue, Common, `3/5`, CappyForm): Return 1 enemy Trap to hand.
4. **Water Vortex Cappy** ×3 (Blue, Common, `4/4`, CappyForm): When attacking, enemy loses 1 Power.
5. **Cyber Mage** ×3 (Blue, Rare, `3/4`, CappyForm): Each turn, opponent discards 1 Spell from hand.
6. **Shadow Ninja Cappy** ×3 (Indigo, Rare, `5/3`, CappyForm): Untargetable by Traps + Corruption (-1 Power).
7. **Dreamwalker** ×3 (Indigo, Common, `3/5`, Spirit): Quick-summon; when destroyed, draw 1 card.
8. **Spectral Wanderer** ×2 (Violet, Epic, `5/5`, Fusion Spirit): On summon, copies Power/HP of last ally played this turn `[FIXED]`.
9. **Cosmic Sage** ×2 `[ADDED]` (Indigo, Rare, `4/5`, CappyForm): Playing a Blue card gives +1 FM.
10. **Tide Bard** ×2 `[ADDED]` (Blue, Common, `2/6`, CappyForm): All Blue Cappys gain +1 HP.
11. **Vortex Shield** ×3 (Blue, Common, Spell): Protect all your Cappys until next turn.
12. **Aether Rebalance** ×2 (Blue, Common, Spell): Remove Corruption/freeze, heal 3 HP.
13. **Mind Tide** ×2 `[ADDED]` (Indigo, Common, Spell): Opponent discards 1 random card.
14. **Toroidal Mirror** ×1 `[ADDED]` (Indigo, Rare, Trap): Negate opponent Spell & deal 3 dmg.
15. **Torus of Ken** ×1 `[ADDED — adapted from Torus Vortex Core/Ken Wheeler]` (Indigo, Rare, Relic): +1 FM per Spell cast.
16. **Ocean Field** ×1 `[ADDED]` (Blue, Rare, Field): Blue Cappys gain +1 Power when defending.
17. **Vortex Fusion** ×1 `[ADDED]` (Blue, Epic, Fusion Spell): Sacrifice *Water Vortex Cappy* + *Shadow Ninja Cappy* → summon *Spectral Wanderer*.
18. **Deep Freeze** ×2 `[ADDED]` (Blue, Common, Spell): Freeze 1 enemy Cappy for 1 turn.
19. **Echo Wave** ×1 `[ADDED]` (Indigo, Rare, Spell): Copy last Spell played this turn.
20. **Mystic Draw** ×1 `[ADDED]` (Indigo, Common, Spell): Draw 2 cards, discard 1.

**Deck 3 — Verdant Alchemist (40 Cards)**
1. **Prismalux the Vortex Crown** ×1 (White, God-tier, `7/7`, CappyForm): Counts as all colors; once/duel *Fractal Implosion Burst* (3 dmg to all enemy Cappys).
2. **Forest Guardian** ×3 (Green, Common, `4/6`, CappyForm): When played, heal 2 HP.
3. **Herbalist Cappy** ×3 (Green, Common, `3/5`, CappyForm): Each turn, heal 2 HP on your lead Cappy.
4. **Earth Shaman** ×3 (Green, Rare, `4/5`, CappyForm): Playing a Green card gives +1 FM.
5. **Trickster Cappy** ×3 (Orange, Common, `4/3`, CappyForm): When played, steal 1 FM.
6. **Alchemist Cappy** ×3 (Orange, Common, `3/4`, CappyForm): At start of turn, swaps weakest hand card with top of deck `[FIXED]`.
7. **Cyberpunk Cappy** ×3 (Orange, Rare, `5/3`, CappyForm): +1 Power if you control a Green Cappy.
8. **Toxic Vine Lord** ×2 (Green, Epic, `6/5`, Fusion CappyForm): Corruption (-1 Power permanently).
9. **Colorburst Myconid** ×2 (Green, Rare, `3/3`, Familiar — Bond: *Herbalist Cappy*): +1 Power per color on your field.
10. **Solunara Timeworn Star** ×1 (Violet, Legendary, `5/6`, CappyForm): Each turn, replay 1 Spell from Graveyard free.
11. **Herb Bloom** ×3 `[ADDED]` (Green, Common, Spell): Heal 6 HP.
12. **Alchemist Transmute** ×2 `[ADDED]` (Orange, Common, Spell): Draw 1 card.
13. **Vine Growth** ×2 `[ADDED]` (Green, Common, Spell): Green Cappys gain +1/+1 this turn.
14. **Vine Snare** ×1 `[ADDED]` (Green, Rare, Trap): Negate attack & freeze attacker 1 turn.
15. **Philosopher's Vial** ×1 `[ADDED]` (Orange, Rare, Relic): Gain +1 FM per turn.
16. **Garden Field** ×1 `[ADDED]` (Green, Rare, Field): Heal 1 HP at start of each turn.
17. **Verdant Fusion** ×1 `[ADDED]` (Green, Epic, Fusion Spell): Sacrifice 2 Green Cappys → summon *Toxic Vine Lord*.
18. **Nature Shield** ×2 `[ADDED]` (Green, Common, Spell): Prevent 3 damage to HP (+3 HP buffer).
19. **Orange Spark** ×2 `[ADDED]` (Orange, Common, Spell): Deal 2 dmg & draw 1 card.
20. **Harmony Bloom** ×1 `[ADDED]` (Green, Rare, Spell): If 3+ colors on field, draw 2 cards.

#### Part 2: Prototype Vault Roster — Set 002 Expansion (Listed in `CAPPYLORD_PROTOTYPE.md`, Uncoded Yet)
- **God-Tier (8):** *Auralith of the 7-Sing*, *Chroma Seraphion*, *Zerogon Echo of the Void*, *Elderaether Dragonox*, *Mythralith Ascendant*, *The Unformed One*, *Noetikon Prime*, *Cappricornus*
- **Color Elementals (26):** *Blazebeak Griffin*, *Moltra Lava Lancer*, *Flareling Spryte*, *Scarlard Craterox*, *Cindertail Vulpixia* (Red); *Emberwave Dancer*, *Solarion Mechazoa*, *Pumpkron Chimeraclaw* (Orange); *Voltpetal Bumbleon*, *Zapscorch Pixibolt*, *Sunhalo Owlume* (Yellow); *Verdantusk Behemoth*, *Thornshade Spriggloid*, *Sapherna Dryad Warden* (Green); *Mistwillow Sirenette*, *Cryomancer Kitari*, *Depthsinger Shalun* (Blue); *Oculith Seerbeast*, *Moonshroud Lynkara*, *Gloomsworn Batlock* (Indigo); *Halcyon Divinarch*, *Lumyn Wispseer*, *Radieth Solar Flame* (White); *Umbrosk Revenant*, *Dreadcoil Mantilich*, *Xylnar the Hollow* (Black/Void)
- **Violet Archetype Trio (3):** *Mad Scientist Cappy*, *Mystic Seer*, *Spirit Guide*
- **Geometry Bosses & Five Solids (9+):** *Crimson Dragon of the First Flame* (*Ash Serpent*), *Crystal Basilisk of the Indigo Abyss*, *Solar Merkabynx*, *Torus Vortex Core — Auralis Infinitum*, *Vector Equilibrium — Equilux Coreframe*, *Crystal Matrix Seed — Quantum Bloom Entheon*, *The Great Stellated Dodecahedron — Voidwalk Seraphon*, *Tetrahedron Rootfire Initiate*, *Cube Atlas Framewalker*, *Octahedron Skyblade Lumina*, *Icosahedron Naiad's Dreamcoil*, *Dodecahedron Aetherion Voxgate*
- **Sigils, Rituals, Artifacts & Illusions (8):** *Sigil of the Vortex*, *Sigil Surge*, *Ritual Serpent*, *Forgebrand Blade*, *Chronoglass Hourdrop*, *Violet Prism Lens*, *Mimicform Mirage*, *Illusory Prismwall*

---

## 9. CHANGES NEEDED NEXT (Prioritized Action List)

1. **Core Prototype Rules in `game.js` — DONE / FIXED:**
   - **Alchemist Cappy — DONE / FIXED:** At start of turn, swaps weakest hand card with top of deck.
   - **Spectral Wanderer — DONE / FIXED:** On summon, copies Power/HP of last ally played this turn.
   - **Great Convergence — DONE / FIXED:** In `checkVictory()`, if a player controls all 7 ROYGBIV colors (Red, Orange, Yellow, Green, Blue, Indigo, Violet) at end of any action, they win. *Prismalux* counts as 1 missing color wildcard only, NOT auto-win alone.
2. **Art & Lore Population:** Drop the 60 card PNGs into `assets/` and populate `lore` on the remaining 56 cards in `cards.js` using the Section 15 Codex template.
3. **Balance & Set 002 Expansion:** Trim *Herb Bloom* (`6 → 4 HP`) or add 1 God-tier finisher each to *Solar Vanguard* and *Vortex Mystic*; then introduce Set 002 (*Platonic Solids*, *Sigils*, and Prototype Vault roster) without changing core duel mechanics.

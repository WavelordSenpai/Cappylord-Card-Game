# CAPPYLORD — COMBINED DESIGN & CODE AUDIT (`CAPPYLORD-COMBINED.md`)

> **Source Verification Note:** `CAPPYLORD-PROTOTYPE.md` does **not** exist in the imported workspace repository and was unreachable at `https://raw.githubusercontent.com/WavelordSenpai/Cappylord-Card-Game/main/CAPPYLORD-PROTOTYPE.md` and `.../master/CAPPYLORD-PROTOTYPE.md`. Per strict engineering accuracy rules, this document compares the **live build** (`index.html`, `style.css`, `game.js`, `cards.js`, `server.js`, `netlify/functions/groq-chat.js`) directly against the **prototype artifacts actually present in the repository** (`cards.js`, `cappylord_prototype_mistakes.txt`, `README.md`, `docs/cards.json`). No external or missing prototype claims have been invented.

---

## 1. RETAINED (Kept Exactly From Repository Prototype Baseline)

- **Stack Architecture (Plain HTML/CSS/JS — Stack B):** Zero framework/bundler runtime (`index.html`, `style.css`, `game.js`, `cards.js`), Capacitor Android wrapper (`capacitor.config.js`), and print sheet workflow (`print/print.html`).
- **Master Card Database (`cards.js` / `window.CARDS_DATA`):** All **60 unique cards / 120 total copies** split evenly across **3 starter decks of 40 cards each** (*Solar Vanguard*, *Vortex Mystic*, *Verdant Alchemist*).
- **8-Color ROYGBIV + White System:** Red, Orange, Yellow, Green, Blue, Indigo, Violet, and White (Omni).
- **Card Categories & Roles:**
  - `CappyForm` (`cappy`, `familiar`, `spirit`)
  - `Fusion CappyForm`
  - `Spell`
  - `Trap`
  - `Relic`
  - `Field`
  - `Fusion Spell`
- **5 Rarity Tiers:** Common, Rare, Epic, Legendary, God-tier.
- **Core Stats & Match Target:** Starting **20 HP** per player, **5-card starting hand**, **7-card max hand**, **1 Normal Summon / turn**, **1 Trap or Relic set / turn**.
- **Signature Card Triggers & Combos:**
  - **Bond (+1/+1):** Familiar + `befriended_by` Cappy on the same field (*Ember Cat ↔ Fire Sage Cappy*, *Fire Lynx ↔ Fire Sage Cappy*, *Violet Phoenix ↔ Warrior Cappy*, *Sapphire Griffin ↔ Oceanic Mystic*, *Colorburst Myconid ↔ Herbalist Cappy*).
  - **Phase Shift:** *Ember Cat* pays 2 Fusion Meter → *Fire Lynx*; *Prismalux the Vortex Crown* uses *Fractal Implosion Burst* once per duel.
  - **Collapse Chain:** *Cosmic Wavelord* once per duel plays 1 free Spell after destroying a Cappy in battle (+1 more if that Spell destroys a Cappy, max 2).
  - **Continuous & Trigger Effects:** *Solar Seraph* (Solar Pulse + Radiant Shield), *Sapphire Griffin* (negate 1 Red card/turn), *Viking Cappy* (+1 raid HP damage), *Toroidal Mirror*, *Radiant Counter*, *Vine Snare*, *Solunara* Spell replay, *Shadow Ninja Cappy* trap immunity & Corruption, *Toxic Vine Lord* permanent Corruption.
- **Collection & 3D Viewer:** Type/Color/Rarity filters, search by name/text, 3D rotating front/back stage (`#stage`), custom art upload (`localStorage`), and physical A4 card print support (`print/print.html`).

---

## 2. ADDED (Added Beyond Early Prototype Baseline)

- **Dual AI Modes (`#aiModeCappy` + `#aiModeFree`):**
  - **CappyLord Card Game AI (`mode: 'cappy'`):** Scoped strictly to CAPPYLORD cards, decks, colors, fusions, zones, mechanics, and lore.
  - **Free / Freedom AI (`mode: 'freedom'`):** Unrestricted general AI powered via `/.netlify/functions/groq-chat` (`openai/gpt-oss-120b` → fallback `openai/gpt-oss-20b`) with in-app/in-bubble mode switcher tabs (`#wbModeBar`, `#bpModeBar`).
- **Wave Buddy + Persistent Floating Bubble (`#wb`, `#bubbleFab`, `#bubblePopup`):**
  - Stack-compliant Collapse (`#appShell.hidden`, never unmounted), draggable bubble with 12px tap threshold, horizontal edge-snapping, `localStorage` coordinates, and `Return to App` / `Talk to AI` / `Exit App`.
- **Attack / Defense Mode Rotation & Combat Protection:**
  - Per-card `ATK` (vertical) ↔ `DEF` (90° horizontal) toggle buttons directly on each friendly Cappy slot (`button.pos-badge`), in `#fieldActionBar`, and on `#sw`.
  - Defense protection halves incoming battle damage (`floor(ATK / 2)`, min 1) and prevents single-hit destruction from a higher-Attack attacker (surviving at 1 HP once per stance/turn cycle).
- **Local Pass-and-Play (2–4 Players):** Multi-player HUD chips (`#multiHud`), free-for-all target selection across living opponents, and hidden-hand **Tap to Reveal** privacy screen (`#passOverlay`).
- **Visual Field Banner & Board Transformation (`#fieldBanner`):** Vivid full-board theme tint + top status banner showing the exact active Field Card rule (*Solar Field*, *Ocean Field*, *Garden Field*).
- **Playbook & Strategy Guide (`#playbook`):** Built-in Deck breakdowns, ROYGBIV Color matrix, Rarity audit, Glossary, Tactics, and 3–4P FFA guide.
- **Boot & Load Error Protection (`#bootError`):** Global `error` / `unhandledrejection` handlers + script `onerror` hooks replace endless black loading screens with actionable on-screen errors.
- **Express Backend + Admin Verification (`server.js`):** Local Express server forwarding `/.netlify/functions/groq-chat` and `POST /api/admin-verify` with server-side `ADMIN_PIN` check (`sessionStorage` gated).

---

## 3. EDITED / CHANGED (Modified From Prototype Baseline & Why)

| Area | Earlier Prototype | Current Combined Implementation | Reason |
| :--- | :--- | :--- | :--- |
| **Turn 1 & Direct Attack Tracking** | Checked `turnNum === 1 && turnIdx === 0`; lacked per-turn ply counter & explicit Direct Attack UI | Added `G.ply` incrementing on every turn handoff (`ply === 1` blocks attacks; `ply >= 2` allows attacks); added `#directAtkBtn`, `#oppTopBar.direct-target`, and empty `#f1` direct-target click | Ensures Turn 1 → Turn 2 → Turn 3+ Direct Attack works cleanly when opponent has 0 Cappys, and strictly blocks direct hits when enemy Cappys exist |
| **Defense Mode Mechanics** | `#sw` button only toggled Main ↔ Battle Phase; cards had no `ATK`/`DEF` state or rotation | Added `pos: 'ATK' \| 'DEF'` on every summoned/fused Cappy, CSS 90° horizontal rotation (`.pos-def`), halved incoming damage, and 1-hit survival shield | Makes Defense Mode visually obvious and tactically meaningful |
| **Fusion Summoning** | Early card list mixed `Fusion CappyForm` into main deck draws | `Fusion CappyForm` cards are separated into the **Fusion Pool (`extra`)** and require casting their matching `Fusion Spell` (or *Phase Shift* for *Fire Lynx*) | Prevents overpowered boss cards from bypassing fusion material costs |
| **Spell/Trap Zone Slots** | Prototype notes mentioned 5 Spell/Trap slots in mobile wishlist (`cappylord_prototype_mistakes.txt`) | Standardized to **3 Spell/Trap/Relic slots** + **1 Field slot** on mobile board (`#s0`, `#s1`) | Keeps mobile YGO duel board legible without shrinking cards below tappable thresholds |
| **Concede & Discard UX** | Instant concede on 1 tap; auto-discarded lowest card | Added confirmation modal (`#cc`) and manual hand discard selection (`G.pendingDiscard`) when hand > 7 | Prevents accidental forfeits and preserves player choice |
| **Split End Turn / Phase Controls** | Single `#np` button changed labels | Dedicated `#np` (`⚔️ Battle Phase`), `#endTurn` (`End Turn ▶`), `#sw` (`🔄 ATK ↔ DEF`), `#ps` (`⚡ Phase Shift`), `#directAtkBtn` | Clear single-tap controls during mobile duels |

---

## 4. ELIMINATED / DUPLICATED (Removed, Merged, or Deprecated & Why)

- **Eliminated — Direct Client Calls to AI Providers:** All AI requests route strictly through `/.netlify/functions/groq-chat` (`server.js` locally) so API keys stay server-side only.
- **Eliminated — `bun.lock` & Legacy Framework Artifacts:** Removed in favor of standard npm `package.json` + Express runtime on port `3000`.
- **Deprecated / Unused — `docs/cards.json`:** Retained only as passive backup data; **not loaded** at runtime so there is no drift with `window.CARDS_DATA` in `cards.js`.
- **Deferred (Marked Coming Soon) — Online Multiplayer & Custom Deck Saving:** Online Lobby (`#play` modal) and custom 40-card deck construction (`#db` modal currently inspects all 3 starter decks) are kept explicitly non-fake as *Coming Soon* per integrity rules.
- **Merged — Phase & Battle Messaging:** Combined redundant status elements (`#ph`, `#turnBadge`, `#battleMsg`) into one coordinated duel prompt flow while preserving element IDs.

---

## 5. MISSING (In Prototype Wishlists / Missing From Live Repo)

- **`CAPPYLORD-PROTOTYPE.md` Source File:** Not present in repo root/docs or reachable on GitHub during verification (needed if deeper lore/ritual/sigil text exists outside `cards.js` and `cappylord_prototype_mistakes.txt`).
- **60 Custom Card Art PNGs in `assets/`:** Only `assets/card-back.png`, `assets/icon-192.png`, and `assets/icon-512.png` are present; all 60 card illustrations fall back cleanly to styled ROYGBIV gradient frames until art PNGs matching `card.file` slugs are added.
- **Standalone `Sigil` Card Type:** Mentioned in design discussions, not represented in `cards.js` (where all 60 cards use the 7 active types below). To preserve zero invented mechanics, `Sigil` is treated as flavor/symbolism inside card `lore` unless formally added to `cards.js`.
- **5-Slot Spell/Trap Expansion (vs current 3-Slot):** Current layout uses 3 Spell/Trap/Relic slots per player for phone fit; expanding to 5 would require CSS grid scaling.
- **Lore Entries for 56/60 Cards:** Only 4 cards currently have populated `lore` in `cards.js` (*Solar Seraph*, *Sapphire Griffin*, *Prismalux*, *Solunara*); 56 have `lore: null`.
- **Custom Deck Builder Save Flow & Push Notifications:** Currently inspect-only / Coming Soon.

---

## 6. ASSESSMENT (Keep / Change / Drop)

| Decision | Item | Rationale |
| :--- | :--- | :--- |
| **KEEP** | **20 HP, 40-card decks, 5 Cappy + 3 S/T + 1 Field zones, single Power/HP** | Embodies *"Simple to Play, Infinite to Master"* — fast mobile matches with zero math bloat |
| **KEEP** | **`cards.js` as Single Source of Truth (60 cards / 120 copies)** | Avoids sync bugs across game, collection, AI context, and physical print sheets |
| **KEEP** | **Defense Mode 90° horizontal rotation + 1-hit protection + Direct Attack rules** | Core tactical pillars cleanly implemented and verified |
| **KEEP** | **Dual AI Modes (`CappyLord AI` vs `Freedom AI`) + Bubble Rule** | Lets players learn exact game rules without cluttering general AI requests |
| **CHANGE** | **Verdant Alchemist Rarity / Sustain Balance (v2)** | *Verdant Alchemist* currently holds the game's only God-tier (*Prismalux* 7/7) + a Legendary (*Solunara*) + 24+ HP healing. Future v2 should trim *Herb Bloom* (`6 → 4 HP`) or add 1 God-tier card each to *Solar Vanguard* and *Vortex Mystic* |
| **CHANGE** | **Drop 60 PNG Art Files into `assets/`** | Filenames already match `cards.js` slugs (`assets/<slug>.png`); adding PNGs immediately unlocks full artwork in-game and in `print/print.html` |
| **DROP** | **Editing or loading `docs/cards.json` separately** | Drop reliance on `cards.json` permanently; generate any export directly from `cards.js` |

---

## 7. FINAL COMBINED GAME (Single Locked Canonical Specification)

> **Conflict Resolutions (Single Canonical Choice Used Everywhere):**
> - **Starting HP:** **20 HP** per player (not 40 HP).
> - **Deck Size:** **40 cards** per deck + separate Fusion Pool for `Fusion CappyForm` cards (not 30 or 60).
> - **Board Zones per Player:** **5 Monster (Cappy) slots**, **3 Spell/Trap/Relic slots**, **1 Field Zone**, **Deck**, **Graveyard**, and **Fusion Pool** (resolved from 3 vs 5 S/T conflict in favor of crisp mobile layout).
> - **Active Card Types:** **7 Canonical Types** strictly matching `cards.js`: `CappyForm`, `Fusion CappyForm`, `Spell`, `Trap`, `Relic`, `Field`, `Fusion Spell`. *(Symbolism, frequencies, notes, and rituals belong inside the `lore` layer so duel rules stay fast and clean.)*

### A. Philosophy & Lore / Law Layer
- **Core Philosophy:** *"Simple to Play, Infinite to Master."* Keep duel mechanics streamlined (small numbers, 20 HP, clear zones) while packing deep flavor, color resonance, Sacred Geometry, and CappyVerse lore into card art and the inspectable `lore` layer.
- **Colors (ROYGBIV + White):**
  - **Red:** Aggro / Power surges / Raid damage
  - **Orange:** Trick / Tech / Fusion Meter manipulation / Phase Shift
  - **Yellow:** Aura / Team Buffs / Burn / Shields
  - **Green:** Sustain / Healing / Corruption
  - **Blue:** Control / High HP / Freeze / Trap bounce
  - **Indigo:** Combo / Counter / Spell negation / Collapse Chain
  - **Violet:** Fusion Bosses / Spell Recursion
  - **White (Omni):** *Prismalux the Vortex Crown* — counts as all colors simultaneously

### B. Canonical Zones (Per Player)
1. **Cappy Zone (5 slots):** Holds `CappyForm` and `Fusion CappyForm` cards in **Attack Mode (`ATK`, vertical)** or **Defense Mode (`DEF`, rotated 90° horizontal)**.
2. **Spell / Trap / Relic Zone (3 slots):** Holds set face-down `Trap` cards and active face-up `Relic` cards.
3. **Field Zone (1 slot):** Holds 1 active `Field` card; activates board-wide visual theme + passive stat/heal effect.
4. **Deck Pile:** 40-card main deck pool (non-Fusion cards).
5. **Fusion Pool (Extra Deck):** Holds `Fusion CappyForm` cards (*Fire Lynx*, *Violet Phoenix*, *Spectral Wanderer*, *Toxic Vine Lord*).
6. **Graveyard:** Destroyed Cappys, resolved Spells, triggered Traps, and Fusion materials.

### C. Canonical Rules & Turn Flow
1. **Setup:** Each player starts with **20 HP** and draws **5 cards**. Player 1 starts Turn 1 (**Step 1 / `ply = 1`**).
2. **Start of Turn:**
   - All players except Player 1 on very first turn (`ply === 1`) draw **1 card**.
   - Refresh `hasAttacked`, `atkBonus`, `seraphShieldUsed`, `defProtected`, `griffinUsed`, and start-of-turn triggers (*Garden Field* +1 HP, *Philosopher's Vial* +1 FM, *Solar Pulse*, *Fire Sage*, *Cyber Mage*, *Herbalist*, *Solunara*).
3. **Main Phase:**
   - **Normal Summon:** Play **1** `CappyForm` (`cappy` or `familiar`) per turn onto an open Cappy slot (enters in `ATK` vertical; gains +1 FM). `spirit` Cappys (*Dreamwalker*) may quick-summon without using your 1/turn limit.
   - **Set Trap / Equip Relic:** Up to **1** per turn onto an open Spell/Trap slot.
   - **Cast Spells / Field / Fusion Spell / Phase Shift:** Unlimited Spells if materials/conditions match.
   - **Switch Mode (`ATK ↔ DEF`):** On your turn, tap any friendly Cappy button to rotate between **Attack Mode (Vertical)** and **Defense Mode (90° Horizontal)**.
4. **Battle Phase (Unlocked Starting Turn 2 / `ply >= 2`):**
   - Each `ATK`-mode non-frozen Cappy may attack **once** per turn. `DEF`-mode Cappys cannot declare attacks.
   - **Enemy Cappys Present (`opp.field.length > 0`):** Must target an opponent's Cappy — **Direct Attacks are blocked**.
     - *vs ATK Cappy:* Both deal full effective Power to each other's HP; `HP <= 0` destroys the card.
     - *vs DEF Cappy:* Incoming damage is **halved** (`max(1, floor(ATK / 2))`). If a higher-Attack card (or multi-HP defender) would reduce the defending card to `<= 0 HP` in a single hit, **Defense Protection saves it at 1 HP**; attacker only takes recoil if `defPower > atkPower`.
   - **Enemy Field Empty (`opp.field.length === 0`):** May declare a **Direct Attack** against the opponent's HP (via `⚡ Direct Attack`, empty slot, or opponent banner).
   - **Multi-Player (2–4 Local Pass-and-Play):** Target any living opponent by tapping their HUD chip; hands are concealed behind **Tap to Reveal** between turns.
5. **End Phase & Hand Limit:** Freeze (`Deep Freeze` / `Vine Snare`) clears after its controller's turn ends; hands > **7 cards** require manual discard down to 7.

### D. Win Conditions
- **Solo vs AI (1v1):** First player to reduce opponent HP to **0** wins.
- **Local Pass-and-Play (2–4 Players FFA):** Last player remaining above **0 HP** wins.

### E. Canonical Keywords
- **Bond (+1/+1):** Shared field between a `familiar` and its `befriended_by` Cappy grants **+1 Power / +1 HP** to both.
- **Phase Shift:** Spend **2 FM** on *Ember Cat* to evolve into *Fire Lynx* (+2 damage to 1 enemy Cappy), or trigger *Prismalux*'s once-per-duel **Fractal Implosion Burst** (3 damage to all enemy Cappys).
- **Collapse Chain:** *Cosmic Wavelord* once per duel plays 1 Spell free after destroying a Cappy in battle (+1 more if that Spell destroys a Cappy; max 2).
- **Corruption:** Permanently reduces hit enemy Cappy's base Power by 1 (*Shadow Ninja Cappy*, *Toxic Vine Lord*).
- **Freeze:** Target cannot attack or switch stance on its owner's next turn (*Deep Freeze*, *Vine Snare*).
- **Radiant Shield / Shield:** Prevents incoming battle damage (*Solar Seraph* first attack/turn; *Sun Shield* / *Vortex Shield* until next turn).
- **Direct Attack:** Attack opponent HP directly when they control 0 Cappys (Turn 2+).
- **Defense Mode:** 90° horizontal stance; halves incoming damage and survives a single lethal blow at 1 HP.

### F. Full Canonical Card List (60 Unique / 120 Copies From `cards.js`)

#### Deck 1: Solar Vanguard (40 Cards)
| Qty | Card | Color | Type (Kind) | Stats | Rarity | Effect |
|---:|---|---|---|---|---|---|
| 1 | Solar Seraph of the Golden Light | Yellow | CappyForm (`cappy`) | 8 / 6 | Legendary | Solar Pulse: 1 dmg to all enemy Cappys/turn. Radiant Shield: prevent 1st attack/turn |
| 3 | Warrior Cappy | Red | CappyForm (`cappy`) | 4 / 4 | Common | +1 Power if you control another Red Cappy |
| 3 | Viking Cappy | Red | CappyForm (`cappy`) | 5 / 3 | Common | When this attacks, deal 1 extra damage to opponent HP |
| 3 | Fire Sage Cappy | Red | CappyForm (`cappy`) | 3 / 5 | Rare | Each turn: 1 damage to 1 enemy Cappy |
| 3 | Solar Cappy | Yellow | CappyForm (`cappy`) | 4 / 4 | Common | When played, gain 1 Fusion Meter |
| 3 | Bard Cappy | Yellow | CappyForm (`cappy`) | 3 / 4 | Rare | All Yellow Cappys gain +1 Power |
| 3 | Ember Cat | Orange | CappyForm (`familiar`) | 2 / 3 | Common | Bond (Fire Sage Cappy). Phase Shift: pay 2 FM to become Fire Lynx |
| 2 | Fire Lynx | Orange | Fusion CappyForm (`familiar`) | 5 / 4 | Epic | Bond (Fire Sage Cappy). When summoned, 2 dmg to 1 enemy Cappy |
| 2 | Enlightened Sage | Yellow | CappyForm (`cappy`) | 4 / 6 | Rare | When this survives battle, draw 1 card |
| 2 | Strategist Cappy | Yellow | CappyForm (`cappy`) | 3 / 5 | Rare | When played, look at top 3 cards, keep 1 |
| 3 | Fractal Pulse | Yellow | Spell (`spell`) | — | Common | Deal damage equal to number of colors you control |
| 2 | Solar Flare | Yellow | Spell (`spell`) | — | Common | Deal 3 damage to 1 enemy Cappy |
| 2 | Rage of Root | Red | Spell (`spell`) | — | Common | All Red Cappys gain +2 Power this turn |
| 1 | Radiant Counter | Yellow | Trap (`trap`) | — | Rare | When enemy attacks, negate attack and deal 2 damage back |
| 1 | Crown of Courage | Red | Relic (`relic`) | — | Rare | Red Cappys gain +2 Power |
| 1 | Solar Field | Yellow | Field (`field`) | — | Rare | All Yellow Cappys gain +1 HP |
| 1 | Phoenix Rebirth | Red | Fusion Spell (`fusion`) | — | Epic | Sacrifice 1 Red Cappy + 1 other-color Cappy to summon Violet Phoenix |
| 1 | Violet Phoenix | Violet | Fusion CappyForm (`familiar`) | 6 / 5 | Epic | Bond (Warrior Cappy). When summoned, 2 dmg to all enemy Cappys |
| 2 | Sun Shield | Yellow | Spell (`spell`) | — | Common | Prevent all damage to your Cappys until your next turn |
| 1 | War Drum | Red | Spell (`spell`) | — | Common | Draw 1 card if you control 2+ Red Cappys |

#### Deck 2: Vortex Mystic (40 Cards)
| Qty | Card | Color | Type (Kind) | Stats | Rarity | Effect |
|---:|---|---|---|---|---|---|
| 1 | Cosmic Wavelord | Indigo | CappyForm (`cappy`) | 6 / 7 | Legendary | Collapse Chain: once/duel on battle KO, play up to 2 Spells free |
| 3 | Sapphire Griffin | Blue | CappyForm (`familiar`) | 4 / 6 | Rare | Bond (Oceanic Mystic). Negate opponent's 1st Red card once/turn |
| 3 | Oceanic Mystic | Blue | CappyForm (`cappy`) | 3 / 5 | Common | When played, return 1 enemy Trap to hand |
| 3 | Water Vortex Cappy | Blue | CappyForm (`cappy`) | 4 / 4 | Common | When this attacks, enemy Cappy loses 1 Power |
| 3 | Cyber Mage | Blue | CappyForm (`cappy`) | 3 / 4 | Rare | Each turn: opponent discards 1 Spell from hand |
| 3 | Shadow Ninja Cappy | Indigo | CappyForm (`cappy`) | 5 / 3 | Rare | Cannot be targeted by Traps. Corruption: hit enemy loses 1 Power |
| 3 | Dreamwalker | Indigo | CappyForm (`spirit`) | 3 / 5 | Common | Quick-summon Spirit. When destroyed, draw 1 card |
| 2 | Spectral Wanderer | Violet | Fusion CappyForm (`spirit`) | 5 / 5 | Epic | Takes Power/HP of last ally played this turn |
| 2 | Cosmic Sage | Indigo | CappyForm (`cappy`) | 4 / 5 | Rare | When you play a Blue card, gain 1 Fusion Meter |
| 2 | Tide Bard | Blue | CappyForm (`cappy`) | 2 / 6 | Common | All Blue Cappys gain +1 HP |
| 3 | Vortex Shield | Blue | Spell (`spell`) | — | Common | Protect all your Cappys until your next turn |
| 2 | Aether Rebalance | Blue | Spell (`spell`) | — | Common | Remove debuffs/freeze from your Cappys, heal 3 HP |
| 2 | Mind Tide | Indigo | Spell (`spell`) | — | Common | Opponent discards 1 card at random |
| 1 | Toroidal Mirror | Indigo | Trap (`trap`) | — | Rare | When opponent plays a Spell, negate it and deal 3 damage |
| 1 | Torus of Ken | Indigo | Relic (`relic`) | — | Rare | Each Spell you play gives +1 Fusion Meter |
| 1 | Ocean Field | Blue | Field (`field`) | — | Rare | Blue Cappys gain +1 Power when defending |
| 1 | Vortex Fusion | Blue | Fusion Spell (`fusion`) | — | Epic | Sacrifice Water Vortex Cappy + Shadow Ninja Cappy to summon Spectral Wanderer |
| 2 | Deep Freeze | Blue | Spell (`spell`) | — | Common | Freeze 1 enemy Cappy; cannot attack next turn |
| 1 | Echo Wave | Indigo | Spell (`spell`) | — | Rare | Copy last Spell played this turn |
| 1 | Mystic Draw | Indigo | Spell (`spell`) | — | Common | Draw 2 cards, discard 1 card |

#### Deck 3: Verdant Alchemist (40 Cards)
| Qty | Card | Color | Type (Kind) | Stats | Rarity | Effect |
|---:|---|---|---|---|---|---|
| 1 | Prismalux the Vortex Crown | White | CappyForm (`cappy`) | 7 / 7 | God-tier | Counts as all colors. Fractal Implosion Burst: once/duel, 3 dmg to all enemy Cappys |
| 3 | Forest Guardian | Green | CappyForm (`cappy`) | 4 / 6 | Common | When played, heal 2 HP |
| 3 | Herbalist Cappy | Green | CappyForm (`cappy`) | 3 / 5 | Common | Each turn: heal 2 HP on your lead Cappy |
| 3 | Earth Shaman | Green | CappyForm (`cappy`) | 4 / 5 | Rare | When you play a Green card, gain 1 Fusion Meter |
| 3 | Trickster Cappy | Orange | CappyForm (`cappy`) | 4 / 3 | Common | When played, steal 1 Fusion Meter from opponent |
| 3 | Alchemist Cappy | Orange | CappyForm (`cappy`) | 3 / 4 | Common | Each turn: swap weakest hand card with top of deck (v2 AI/UI) |
| 3 | Cyberpunk Cappy | Orange | CappyForm (`cappy`) | 5 / 3 | Rare | +1 Power if you control a Green Cappy |
| 2 | Toxic Vine Lord | Green | Fusion CappyForm (`cappy`) | 6 / 5 | Epic | Corruption: enemy Cappys hit lose 1 Power permanently |
| 2 | Colorburst Myconid | Green | CappyForm (`familiar`) | 3 / 3 | Rare | Bond (Herbalist Cappy). +1 Power for each color on your field |
| 1 | Solunara Timeworn Star | Violet | CappyForm (`cappy`) | 5 / 6 | Legendary | Each turn: replay 1 Spell from Graveyard for free |
| 3 | Herb Bloom | Green | Spell (`spell`) | — | Common | Heal 6 HP |
| 2 | Alchemist Transmute | Orange | Spell (`spell`) | — | Common | Draw 1 card |
| 2 | Vine Growth | Green | Spell (`spell`) | — | Common | All Green Cappys gain +1 HP and +1 Power this turn |
| 1 | Vine Snare | Green | Trap (`trap`) | — | Rare | When enemy attacks, stop attack and freeze attacker 1 turn |
| 1 | Philosopher's Vial | Orange | Relic (`relic`) | — | Rare | Gain +1 Fusion Meter per turn |
| 1 | Garden Field | Green | Field (`field`) | — | Rare | Heal 1 HP at start of each of your turns |
| 1 | Verdant Fusion | Green | Fusion Spell (`fusion`) | — | Epic | Sacrifice 2 Green Cappys to summon Toxic Vine Lord |
| 2 | Nature Shield | Green | Spell (`spell`) | — | Common | Prevent 3 damage to your HP (+3 HP buffer) |
| 2 | Orange Spark | Orange | Spell (`spell`) | — | Common | Deal 2 damage and draw 1 card |
| 1 | Harmony Bloom | Green | Spell (`spell`) | — | Rare | If you have 3+ colors on field, draw 2 cards |

### G. Remaining Content & Asset Changes Needed
1. Add `CAPPYLORD-PROTOTYPE.md` to GitHub if additional lore/ritual text beyond `cards.js` exists.
2. Add the 60 matching PNG files to `assets/` (and `docs/cards.json` sync if needed for archive).
3. In v2 balance pass, adjust *Verdant Alchemist* sustain vs *Solar Vanguard* / *Vortex Mystic* finisher access.

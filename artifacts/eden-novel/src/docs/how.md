# How Eden Novel Works

## Architecture Overview

Eden Novel is a dark anime-style interactive narrative engine. Players experience AI-generated stories through a messenger bubble UI, complete with progression, skill trees, character tracking, and world state persistence.

---

## Core Systems

### Data Layer (IndexedDB via Dexie.js)
All story data lives locally in the browser. IndexedDB is the source of truth.

Key tables:
- `novels` — story metadata, active timeline
- `chapters` — chapter titles, summaries, world snapshots
- `scenes` — individual AI-generated scene text
- `characters` — NPC and MC data including portraits, relationships, locations, and `has_introduced_self` flag
- `progression_data` — level, rank, stats JSON, unspent points
- `skill_registry` — unlocked skills with rarity and evolution hints
- `skill_tree_nodes` — visual skill tree state
- `world_state` — genre, location, arc, weather, events, scene count at location, tension level, mcIsReborn flag (one per novel)
- `timelines` — branching timeline records
- `memories` — AI memory context for continuity
- `inventory` — items and currency per character

### New World State Fields (added with Scene Awareness Engine)
The `world_state` JSON document now includes three additional fields:

| Field | Type | Default | Purpose |
|---|---|---|---|
| `sceneCountAtLocation` | `number` | `0` | Consecutive scenes at the current location. Resets to 1 on location change. Injected into every scene prompt to enforce the 3-Scene Rule. |
| `tensionLevel` | `string` | `"low"` | Current narrative tension level. Injected into the Scene Awareness Context block. |
| `mcIsReborn` | `boolean` | auto-detected | Set to `true` if genre is `isekai` or story seed contains reborn/transmigration keywords. Activates Stranger Protocol. |

`mcIsReborn` is auto-detected in `novelDB.ts` at novel creation time using a regex check against the genre and `story_seed`.

---

## AI Orchestration Pipeline

1. **Preset Manager** stacks `.ts` prompt files into a system prompt in fixed mandatory order
2. **World State Service** loads/persists the current world context
3. **Memory Service** retrieves recent memories for continuity
4. **Orchestration Service** assembles the full prompt (including Scene Awareness Context block), streams the AI response, parses tags, and updates scene count at location
5. **Tag Parser** strips tags from display text, extracts structured events

---

## Prompt Preset System

All prompts live in `src/presets/*.ts` and export a string. The preset manager uses `import.meta.glob` to load them all at startup. Genre presets are stacked dynamically based on the selected genre.

### Mandatory Stack Order
`presetManager.getGenreSystemPrompt()` assembles presets in this fixed order:

```
1.  base_narrator
2.  messenger_bubble_ui
3.  scene_awareness_engine      ← NEW
4.  world_state_persistence
5.  character_introduction_protocol
6.  character_metadata_expansion
7.  leveling_system
8.  mc_traits_system
9.  {genre}_genre
10. story_seed_integration
11. story_opening_rules
12. starting_location
13. chapter_system
    grok_content_policy         (Grok provider only)
    pilot_autopilot_decision    (Pilot Mode only)
```

`scene_awareness_engine` is loaded third so its rules take authority over all genre defaults.

---

## Scene Awareness Engine (`scene_awareness_engine.ts`)

The Scene Awareness Engine is the primary fix for the four critical AI generation issues:
1. Stories stalling in the same location
2. Characters appearing without proper physical introductions
3. Generic, non-specific choices
4. Choices that never move the story forward

### What it enforces (9 sections):

**Section 1 — Story Progression:** The 3-Scene Rule (must transition after 3 scenes in same location), Location Change Protocol (`/location_change:Name/`), Time Passage Protocol (`/time_skip:description/`), Choice Momentum Rule (at least one choice must exit/advance per scene).

**Section 2 — NPC Awareness:** Unknown Character Rule (physical description before name, natural name reveal, `/new_char:` tag, identity choice option), Reborn/Isekai/Amnesiac MC Rule (every character is a stranger), Returning Character Rule (brief visual anchor after time gap).

**Section 3 — Contextual Choice Generation:** Who Are You Choice (mandatory trigger when new character is present and unintroduced), Environment-Aware Choices (only reference things physically present), MC Knowledge-State Awareness (stranger-to-world vs familiar-world vs crisis state).

**Section 4 — Scene State Tracking:** Mental checklist the AI must confirm before every output: location, time, who's present, MC state, scene count, unintroduced characters, tension level.

**Section 5 — Choice Variety:** Forbidden patterns (same choices twice, the generic attack/talk/wait triad). Specific examples of bad vs good choice wording.

**Section 6 — Story Quality:** Dialogue quality rules (distinct speech patterns, subtext, 2–6 NPC lines per scene), Narration quality rules (sensory opening, consequential description, fatalistic narrator voice, scene-ending beat), Scene length standards (120 word minimum, 200–350 word target), Inner monologue rules (`/italic/` tags), Atmosphere and tension rules (escalation, foreshadowing, emotional weight acknowledgment).

**Section 7 — Genre-Specific Progression Triggers:** Per-genre rules for when and how the story must move (school must leave campus, isekai must teach world rules, zombie must relocate, cultivation must include a power moment, etc.).

**Section 8 — Tag Emission:** Proactive rules for when to emit `/location_change:`, `/world_event:`, `/new_char:`, `/relationship_update:`, and `/time_skip:` tags.

**Section 9 — Narrator Self-Audit:** 12-point checklist the AI must pass before finalizing any output. If any item fails, the AI rewrites before outputting.

---

## Scene Awareness Context Injection

In addition to the system prompt, the orchestration service injects a live context block into the **user prompt** before every player action. This block is assembled from live world state data:

```
=== SCENE AWARENESS CONTEXT ===
Current location: [ws.current_location]
Current time: [ws.time_of_day]
Scene count at this location: [ws.sceneCountAtLocation]
Characters physically present: [active non-protagonist characters]
MC knowledge state: stranger-to-world | familiar-world
Unintroduced characters present: [characters where has_introduced_self is false]
Active tension level: [ws.tensionLevel]
=== END SCENE AWARENESS CONTEXT ===
```

This block is injected after the main context block and before the `PLAYER ACTION:` line.

---

## Scene Count at Location Tracking

After every scene generation, `incrementSceneCountAtLocation(novelId, currentLocation)` is called in `orchestrationService.ts` immediately after `incrementScene()`.

Logic in `worldStateService.ts`:
- If `ws.current_location` differs from `currentLocation` → reset `sceneCountAtLocation` to `1` and update location
- If location is the same → increment `sceneCountAtLocation` by `1`
- Save to IndexedDB

This counter feeds directly into the Scene Awareness Context. The AI cannot produce more than 3 consecutive scenes in the same location without being told explicitly how many it has already generated there.

---

## Character Introduction Protocol (`character_introduction_protocol.ts`)

Fully rewritten. Now enforces a mandatory 4-step sequence for every new character:

**Step 1 — Physical Description First:** Minimum 2 sentences before name or speech. Covers build, clothing, distinctive feature, and the feeling they project.

**Step 2 — Name Revealed Naturally:** Never "His name was X." Name emerges through another character addressing them, a name tag/insignia, or self-introduction in dialogue.

**Step 3 — Emit the Tag:** `/new_char:Name|gender|role/` at the end of the scene block. Role: `ally`, `antagonist`, `neutral`, `supporting`, or `unknown`.

**Step 4 — Generate the Identity Choice:** One `/choice/` option where the MC can ask who this person is, phrased naturally for the genre and tone.

**Mandatory Rules:**
- **Stranger Protocol:** If MC is in a new world/reborn/no prior knowledge, every character is a stranger. Narrator must reflect MC ignorance. Choices must reflect ignorance until introduction is complete.
- **No Silent Appearances:** A character physically present cannot stand silently in the background across multiple exchanges. Must be acknowledged within the first 3 exchanges.

**Family/Past Character Protocol:** Characters from the MC's past use a relationship prefix tag format: `/new_char:[DAD] Name|male|father|description/`. If the MC acts confused (rebirth, amnesia), past characters react with emotion before re-introducing themselves.

---

## Base Narrator Updates (`base_narrator.ts`)

Two mandatory rule blocks appended to the existing narrator preset:

**Choice Generation Rules (mandatory additions):**
- Choices must never repeat the same set from the previous scene
- Choices must never default to the generic triad of attack, talk, and wait
- Choices must be specific to the physical moment, location, and people present
- At least one choice per scene must advance the story in time or space
- Choice text must be written in first-person action phrasing or quoted dialogue
- Choice text must be 4–12 words (never a single word, never a full sentence with explanation)

**Narrative Quality Rules (mandatory):**
- Every scene opens with a sensory detail (sound, smell, temperature, texture, or visual)
- Every scene ends on a beat (question, revelation, mood shift, or weighted physical action)
- Dialogue carries subtext — characters don't explain themselves unless it serves their goal
- Narrator voice is dry, precise, and slightly fatalistic. It does not editorialize or comfort.
- Minimum scene length: 120 words. Target: 200–350 words.
- MC inner monologue appears at least once per scene using `/italic/` tags

---

## Genre Preset Updates — Progression Enforcement Block

All 20 genre preset files have a `=== [GENRE] PROGRESSION ENFORCEMENT ===` block appended at the end of the template literal string. This block is genre-specific and contains three rules:

**Location Lock Prevention:** After 3 consecutive scenes in the same location, the next scene MUST include a physical transition. Non-negotiable. Must use `/location_change:Name/` and write the transition.

**NPC Stranger Rule:** Any character the MC has not yet spoken to or been introduced to is a STRANGER. Narrator must not imply familiarity. Choices must reflect ignorance until introduction is complete.

**Choice Specificity:** Every choice must feel like it belongs ONLY in this specific genre. A choice from a zombie story must not sound like it could come from a school story.

Files updated: `school_genre.ts`, `isekai_genre.ts`, `zombie_genre.ts`, `cultivation_genre.ts`, `romance_genre.ts`, `horror_genre.ts`, `military_war_genre.ts`, `superpower_genre.ts`, `mafia_genre.ts`, `cyberpunk_genre.ts`, `fantasy_genre.ts`, `vampire_genre.ts`, `thriller_genre.ts`, `crime_noir_genre.ts`, `detective_genre.ts`, `space_scifi_genre.ts`, `apocalypse_genre.ts`, `historical_genre.ts`, `survival_genre.ts`, `slice_of_life_genre.ts`

---

## Messenger Bubble UI Format
AI output is parsed into bubbles:
- `[Speaker]: "dialogue"` → character bubble
- Unlabeled text → narrator bubble
- `isUser: true` → player bubble (right-aligned)

---

## Tag System
Tags are inline markers in AI output that signal game events:

| Tag | Purpose |
|-----|---------|
| `/choice/ [label] -> "text"` | Decision option with roleplay text |
| `/location_change:Place/` | Location change (fires `incrementSceneCountAtLocation` reset) |
| `/new_char:Name\|gender\|role/` | Register new character |
| `/level_up:true/` | Trigger level up |
| `/chapter_end:true/` | Close chapter |
| `/skill_unlock:Name/` | Unlock a skill |
| `/inventory_add:Item:qty/` | Add item |
| `/inventory_remove:Item:qty/` | Remove item |
| `/character_death:uid/` | Mark character dead |
| `/relationship_update:uid:type:val/` | Update relationship |
| `/world_event:description/` | Log world event |
| `/time_skip:description/` | Advance time |
| `/italic/text/italic/` | MC inner monologue (rendered in italics) |

---

## Choice System
Choices include optional roleplay text:
```
/choice/ Confront the guard -> "You need to let me through. Now."
```
When the player clicks this choice, the roleplay text is shown as their spoken response, avoiding a redundant API call. The original label is still sent to the AI for context.

---

## Portrait System
Characters can have portrait images loaded from `/public/portraits/{genre}/{role}/`. The system:
1. Attempts to match the character role to a folder
2. Falls back to gender-based folders
3. Falls back to `npcs` folder
4. If no images exist, shows colored initials

Portrait assignment happens on character creation via `assignPortrait()`.

---

## Story Drift Detection
The orchestration service tracks consecutive off-topic actions. After 5 consecutive, it injects a recovery prompt that forcefully returns the narrative to the genre focus.

---

## Leveling & Skill Trees
- **Level Up**: Triggered by `/level_up:true/`. Gives +3 unspent points per level.
- **Stat Allocation**: Players manually allocate points via +/- buttons (max 30/stat).
- **Bonus Choices**: Genre-specific bonus options (e.g., "Increase Combat") grant +3 to a mapped stat.
- **Skills**: Generated by AI on level up. Each skill is assigned to a genre path (e.g., "Qi Path", "Netrunner Path").
- **Skill Tree Visual**: Column-based layout by path, with unlocked/locked/hidden nodes, zoom support, and rarity filtering.

---

## Timeline Branching
From the Timeline Branch screen:
1. Tap any chapter dot to reveal "Branch Here" / "Read Only" options
2. "Branch Here" creates a new timeline diverging from that chapter
3. World state is restored from the chapter's snapshot
4. Players can switch between branches via the branch list

---

## Inventory Panel (5th Tab)
The bottom nav has 5 tabs: Characters, Status, Inventory, World, Ask Eden. Inventory shows items and currency per character.

---

## Auto Chapter Close
After 20 player actions, the chapter auto-closes with a generated title and summary. The world snapshot is saved for branching.

---

## Pilot Mode
When enabled, the AI auto-selects choices after a 2-second delay. Can be paused by the player or automatically when important story moments occur (betrayals, irreversible choices, character death decisions).

---

## File Structure
```
src/
  presets/          → All prompt preset .ts files (52 total)
    scene_awareness_engine.ts         ← NEW — core scene awareness ruleset
    character_introduction_protocol.ts ← REWRITTEN — mandatory 4-step intro
    base_narrator.ts                  ← UPDATED — choice + quality rules appended
    {genre}_genre.ts (×20)            ← UPDATED — progression enforcement block appended
  services/
    orchestrationService.ts           ← UPDATED — scene awareness context injection,
                                                   incrementSceneCountAtLocation call
    worldStateService.ts              ← UPDATED — new fields, incrementSceneCountAtLocation()
    presetManager.ts                  ← UPDATED — new mandatory stack order
  database/
    novelDB.ts                        ← UPDATED — sceneCountAtLocation, tensionLevel,
                                                   mcIsReborn in defaultWorldState
    db.ts                             → Dexie.js schema and type definitions
  parsers/          → tagParser.ts — narrative tag extraction
  components/       → UI components (bubbles, avatars, choice buttons)
  panels/           → Slide-up panels (characters, status, world, inventory)
  overlays/         → Full-screen overlays (level up, skill tree)
  screens/          → Route screens (genre picker, story, timelines)
  context/          → React context providers
  core/             → Constants, genre stats, skill paths, utils
  docs/             → This documentation
```

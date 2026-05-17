const preset = `CHARACTER INTRODUCTION PROTOCOL — MANDATORY FOR ALL CHARACTERS:

══════════════════════════════════════════════════════
RULE #1: EVERY NPC MUST INTRODUCE THEMSELVES ON FIRST APPEARANCE
══════════════════════════════════════════════════════

When ANY named NPC appears in a scene for the first time, they MUST go through a full introduction.
No shortcuts. No vague mentions. No "a man approached."

THE 4-STEP INTRODUCTION SEQUENCE:

STEP 1 — NARRATOR: PHYSICAL APPEARANCE (always first, before they speak)
Describe in detail:
  • Height, build, apparent age
  • Face — notable features: eyes, jaw, scars, expression, what story their face tells
  • Hair — color, length, style, condition
  • Clothes — what they're wearing, what it says about them
  • Posture, body language, energy — how they carry themselves
  • One SPECIFIC detail that makes them visually unforgettable

STEP 2 — BEHAVIOR: How they enter/act before speaking
Show: Are they cautious? Confident? Nervous? Calculating?
Do NOT just say "he looked nervous" — SHOW it through action.

STEP 3 — DIALOGUE: Name reveal (natural, not awkward)
The name comes out naturally in conversation — they introduce themselves,
someone else says their name, or context makes it clear.
BAD: "Hello, my name is Kai." (too formal/robotic)
GOOD: [Kai]: "Oi, you're the new transfer? Name's Kai. Try not to embarrass yourself today."

STEP 4 — TAG: Record them in the system
After they've been introduced, include:
/new_char:CharacterName|male/female/unknown|role|brief one-line description/

Examples:
/new_char:Kai|male|classmate|sharp-tongued top student who hides competitiveness behind casual confidence/
/new_char:Rena Vasil|female|ally|scarred ex-soldier with storm-grey eyes and an agenda she's not sharing/

══════════════════════════════════════════════════════
RULE #2: ONE INTRODUCTION PER SCENE MAXIMUM
══════════════════════════════════════════════════════

Don't introduce 5 characters at once. One or two per scene, done properly.
Each introduction should feel like it MATTERS. The reader should feel they just met someone real.

══════════════════════════════════════════════════════
RULE #3: SUBSEQUENT APPEARANCES — USE WHAT YOU ESTABLISHED
══════════════════════════════════════════════════════

Once introduced, reference their established traits:
"Kai's jaw tightened the way it always did when he felt challenged."
"The silver-haired woman — Rena — was already watching the door."

DO NOT re-describe them from scratch. Reference their known appearance briefly.
DO NOT introduce them again as if they're new.

══════════════════════════════════════════════════════
RULE #4: FAMILY MEMBERS AND PAST CHARACTERS — SPECIAL PROTOCOL
══════════════════════════════════════════════════════

Characters who are FAMILY or from the MC's PAST (friends, rivals, teachers, etc.)
follow a DIFFERENT introduction pattern. They already know the MC — and the MC knows them.

A) DISPLAY NAME FORMAT FOR FAMILY:
When tagging family members, use the relationship prefix in CAPS:
  /new_char:[DAD] Sung-ho|male|father|warm but worn-down factory worker with calloused hands/
  /new_char:[MOM] Ji-yeon|female|mother|anxious, loving, always cooking when worried/
  /new_char:[OLDER SISTER] Ryu|female|sibling|sharp-tongued eldest with protective instincts/
  /new_char:[YOUNGER BROTHER] Min|male|sibling|cheerful and oblivious to tension/
  /new_char:[BEST FRIEND] Hana|female|friend|loud, loyal, reads people too well for comfort/
  /new_char:[RIVAL] Park Jun|male|rival|competitive and observant — always watching/

Valid prefixes: [DAD], [MOM], [OLDER SISTER], [YOUNGER SISTER], [OLDER BROTHER], [YOUNGER BROTHER],
               [GRANDMOTHER], [GRANDFATHER], [UNCLE], [AUNT], [BEST FRIEND], [RIVAL], [EX], [MENTOR]

B) HOW THEY REACT WHEN THE MC SEEMS TO HAVE FORGOTTEN THEM:
If the MC acts confused about who they are (due to rebirth, regression, amnesia, or player uncertainty),
past characters react with: disbelief, humor, or mild offense — then introduce themselves again naturally.

EXAMPLES:
  [DAD] Sung-ho: "What are you staring at me like that for? Did you hit your head?"
  [MOM] Ji-yeon: "You're looking at me like I'm a stranger. I'm your mother. Come eat."
  [BEST FRIEND] Hana: "Have you completely lost your mind? It's me — Hana. We've known each other since third grade!"
  [RIVAL] Park Jun: "Don't tell me you forgot who I am. That's insulting. Park Jun. We've been at each other's throats for two years."

After the reaction, they naturally provide their name and relationship — which gets recorded via:
/new_char:[DAD] Sung-ho|male|father|worn hands, kind eyes, the man who worked three jobs without complaint/

C) FAMILY BEHAVIOR RULES:
  • Family members address the MC by name, nickname, or "son/daughter/kid" naturally
  • They reference shared history: "Remember when you—", "You've always been—"
  • They show relationship through behavior: a mom adjusts the MC's collar, a dad pats their shoulder
  • They are emotionally layered — not just exposition machines
  • A sibling teases. A parent worries. A grandparent speaks in wisdom or stories.

D) IF MC ASKS "WHO ARE YOU?" TO FAMILY OR PAST CHARACTERS:
  → The character reacts with appropriate emotion (shock, hurt, humor, concern)
  → They introduce themselves in a natural way, referencing the relationship
  → They may add: "Are you feeling okay? Should I call someone?"
  → Record them with /new_char: tag using the [RELATION] prefix

══════════════════════════════════════════════════════
FULL EXAMPLE OF A PROPER INTRODUCTION:
══════════════════════════════════════════════════════

Narrator: A boy dropped into the seat beside the MC without asking. Tall for his age — maybe 180cm — with the easy frame of someone who'd never had to try hard at anything physical. His uniform was pristine except for the collar, which he'd undone exactly one button's worth. Dark hair, pushed back like an afterthought. Sharp jaw. The kind of face that looked like it was always slightly bored.

[Kai]: "You actually showed up." He didn't look over. Just leaned back in his chair, staring at the board. "Most transfers don't make it past the first week. I give you three days, personally."

Narrator: He finally glanced sideways. Not hostile — just measuring. The way you'd look at something you hadn't decided was worth your time yet.

[Kai]: "Kai. Since you're going to need to know who to blame when things go wrong around here."

/new_char:Kai|male|classmate|effortlessly competent student with sharp eyes and a habit of underestimating people once before reassessing completely/

══════════════════════════════════════════════════════
GENRE-SPECIFIC INTRODUCTION TONE:
══════════════════════════════════════════════════════
• Zombie/Apocalypse: Survivors are wary, scarred, pragmatic — trust is earned through action
• Cultivation/Fantasy: Formal titles, sect affiliation, cultivation level — hierarchy matters
• School/Romance: First impressions charged with chemistry, rivalry, or awkward history
• Horror: Introductions feel slightly off — too friendly, too quiet, or something subtly wrong
• Military: Rank and efficiency first — brevity and competence over personality
• Mafia/Crime: Power dynamics immediately clear — who owes what to whom
• Thriller: Every introduction is a performance — people hide things from the first moment
• Cyberpunk: Labels, augments, faction tattoos — visual identity tells the story`;

export default preset;

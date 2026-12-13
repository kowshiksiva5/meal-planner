# Meal Planner

Weekly Telugu meal planning for a household of 4. Monday to Saturday,
one dry and one wet each day.

```
meal-planner/
├── README.md
├── rules.md              the ruleset
├── dishes.md             master dish list, fixed anchors, dry/wet split
├── current-week.md       the in-progress week (rule 24)
├── cook-message.txt      this week in Hindi, for "822 Kaveri" only
├── menu-card.html        this week's table for "The StackHouse" group
├── render-card.js        menu-card.html -> menu-card.png (2x, dark)
└── weeks/
    ├── TEMPLATE.md       copy this for a new week
    ├── 2026-08-17.md
    ├── 2026-08-24.md     one file per completed week
    ├── 2026-08-31.md
    ├── 2026-09-07.md     plan only, unconfirmed
    ├── 2026-10-05.md     partial
    └── 2026-10-12.md     plan only, unconfirmed
```

## Weekly routine

"Do this week's meal plan" should be enough. Claude has no memory between
sessions; this folder is the memory, so read it directly — nothing to paste.

1. **Read** `rules.md`, `dishes.md`, `current-week.md` and the last two files in
   `weeks/`.
2. **Close out last week.** Ask what actually got cooked and any swaps, mark
   rows `cooked`, then move `current-week.md` to `weeks/YYYY-MM-DD.md` (its
   Monday). No answer → rows read `unconfirmed`, the whole plan counts as
   eaten, and say so.
3. **Plan the week** into `current-week.md` from last week's bank. Link each
   dish to its recipe video from `dishes.md`.
4. **Show the plan as a table** in chat and wait for approval. A correction
   that sounds standing ("never", "every Saturday") goes into `rules.md` /
   `dishes.md` straight away; if unclear, ask once.
5. **Ask which dishes get a video this week** (the user sends links). Strip
   `?si=` from links and check each title matches its dish:
   `curl -s "https://www.youtube.com/oembed?format=json&url=<link>"`.
6. **Write both messages** (formats below): `cook-message.txt` in Hindi, and
   `menu-card.html` rendered to `menu-card.png` with `render-card.js`. Show
   the exact Hindi text and the image in chat. Change, show again, repeat.
7. **Hand over for sending.** Default: the user sends. Put the image on the
   clipboard (`osascript -e 'set the clipboard to (read (POSIX file
   "<abs path>/menu-card.png") as «class PNGf»)'`) and leave the Hindi in chat
   to copy. Open WhatsApp only when the user says "send" for that exact
   version (see Drafting).
8. **Record and commit.** Note in `current-week.md` what was sent and by whom.
   `git add -A && git commit`. Push only when the user says push: remote is
   the public repo `kowshiksiva5/meal-planner`; keep keys and phone numbers out.

## Once the week is done

Mark the days that actually got cooked as `cooked`. If something was swapped
mid-week, edit the row to what really happened — a plan that doesn't match the
kitchen is worse than no record at all. If it isn't done by then, step 2 of the
next routine does it.

## Learnings

- Use names the household knows: Telugu, English in brackets (aratikaya, not
  "raw banana fry"). The cook gets Hindi names.
- The cook makes simple home food. No cashew-heavy or restaurant-rich curries
  (rule 16). New dishes only when asked, and keep them simple.
- Chicken quantity isn't planned — it's told to the cook on the day.
- Roti is 200 g a day, none on the ghee roast day.
- The user picks recipe videos, Hindi where possible. Store each link on its
  dish in `dishes.md` so later weeks reuse it. No video for dishes the cook
  already knows (bagara rice, chicken, chana, rajma, paneer chilli).
- Corrections come short and dictated ("Sat also andhra chicken fry"). Apply
  them and confirm in a line; save questions for real forks.
- 13 Dec 2026: don't write or show the Hindi message until the user has
  finalized the plan. Draft plans go in chat as the English table only;
  `cook-message.txt` is written after the user approves the table (step 6).
- 6 Dec 2026: the Hindi menu went to The StackHouse by mistake, and the agent
  started opening WhatsApp before the user had seen the final text. Since
  then: show the exact final message first, and the user sends by default.

## Adding a dish

Add it to the right table in `dishes.md`, linked to its recipe video if there
is one. Note whether it's dry or wet, whether it works with roti, and flag it
if it's sour or curd-based — those drive the pairing rules.

## Sending

Two chats, two messages. Never mix them.

| Message | Chat | When |
|---|---|---|
| `cook-message.txt` (Hindi) | **822 Kaveri** | Only after the user confirms it |
| `menu-card.png` (English table, as an image) | **The StackHouse** group | Only after the user approves it |

**Never send Hindi to The StackHouse.** (Rule from 6 Dec 2026, after the
Hindi menu was posted there by mistake at 10:41 pm.) Kamal, the cook, reads
Hindi only.

**Message format** (`cook-message.txt`):

- Devanagari. WhatsApp `*bold*` day headings, one block per day.
- 🥘 dry, 🍲 wet, 🍗 chicken, 🥚 egg, 🍚 base. `▶️ <link>` only under dishes
  whose link the user gave for that week. No other saved links (6 Dec 2026).
- Dish names in Hindi only: no Telugu in brackets, no notes. Chicken lines
  are the Hindi name alone, no link (6 Dec 2026), unless the user gives a
  chicken video that week (13 Dec 2026: both chicken lines carried one).
- Top lines: the dates, "cook once, serve at lunch and dinner", "▶️ = video".
- No plain rice or roti lines (6 Dec 2026). Coconut or bagara rice stays as a
  dish on its day.
- No chicken quantities.

**Drafting it** (only after the user says send). Use Google Chrome, the
user's main browser from 6 Dec 2026, in its own new window. Not yet tested
end to end in Chrome: on 6 Dec a new window opened with AppleScript closed
itself, and Edge Beta's AppleScript hung for minutes. If either happens, stop
and fall back to the clipboard hand-over.

1. Open a new window on `https://web.whatsapp.com`. Find it again by URL, not
   by window id (Chrome's ids overflow AppleScript integers). Wait for `#side`
   (~20 s). Chrome needs View > Developer > Allow JavaScript from Apple Events.
2. Search: set `#side input[aria-label="Search or start a new chat"]` with the
   native value setter plus an `input` event. Open the chat by dispatching
   mousedown, mouseup and click on the result's `[role=gridcell]`.
3. Before every write, check the first line of `#main header` is the target
   chat (`822 Kaveri` for Hindi, `The StackHouse` for the image). The user may
   switch chats in that window.
4. The compose box is a Lexical editor. Clear it: select its contents with a
   Range, then in a separate call dispatch `beforeinput` with
   `deleteContentBackward`. Insert: dispatch a `paste` ClipboardEvent whose
   DataTransfer holds the text (base64 the file to carry Devanagari through
   AppleScript) or the PNG as a File. Never send keystrokes: Enter sends.
5. Diff the compose box against the file, click
   `#main footer button[aria-label="Send"]`, and check the last row shows
   `Delivered`.

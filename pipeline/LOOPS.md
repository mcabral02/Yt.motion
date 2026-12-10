# Open loops: the retention rule for every script (user, 2026-12-10)

Source: an seo.bros reel ("How do you make a video go viral? Open and close loops"), watched 2026-12-10. We borrow the TECHNIQUE only.

## The technique
- An **open loop** is a line that makes the viewer go "wait, what?": it raises a question the video hasn't answered yet.
- A **close** answers it. Every close must open the NEXT question in the same breath, so there is never a moment with nothing
  left to find out. Chain: open -> close+open -> close+open -> ... -> final close. People "physically can't leave".
- The reel proves it with a 6-line story: "My brother went missing for two days." (why?) -> "We found his car at the airport." (why the
  airport?) -> "He bought a one-way ticket to Vegas." (why Vegas?) -> "He flew there to marry a girl that week." (who IS she?) ...
  Each line answers the last question and is itself stranger than the answer the viewer expected.
- It also has a second voice who says the viewer's confusion out loud ("You went missing?", "Why the airport?"). That keeps the loop
  visible and lets the next line land as the answer.

## Rules for our scripts (all formats)
1. **Line 1 opens the BIGGEST loop** (the hook). It closes only in the final beat, just before the viewer question.
2. **Every line is O (opens), CO (closes one + opens one) or C (closes).** Never two lines in a row without an open (no "C C"),
   except the last 2 lines of the video.
3. **Gap rule:** at most ~6 s (about 15 words) between two opens. Lists of events ("We tried pepper. We tried feathers.") are dead air:
   merge them into one line, or turn the list into a question ("We tried everything. Except the one thing that actually worked.").
4. **Connectors:** write "but" / "so" / "until" / "which meant", never "and then". Every answer must be stranger, bigger or more
   personal than the viewer's guess.
5. **Say the confusion out loud** once or twice per video: a character, the narrator ("wait... what?") or Curio in long-form asks the
   viewer's question just before the answer.
6. **Payoff:** close the big loop, then open ONE last small loop (the viewer question in the comments, or a sequel tease). The last
   image still loops into the first frame.
7. Captions: the word that OPENS a loop (the strange word) gets the red `*word*` mark; the answer word gets cyan `~word~`.

## Checker (the nightly run must pass it before voicing)
Write `loops.txt` next to `script.txt`: one line per script line, starting with its tag and a tab:
```
O	In this town, if you sneeze, you swap bodies with the closest person.
CO	And on Monday morning, I sneezed right next to my principal.
...
```
Run `python3 pipeline/loopcheck.py shorts/<ep>/loops.txt`. It checks that the first line is O, there are no two non-opening lines in a row
before the last two, the gap between opens is <= ~6 s (2.6 words/s), and at least 70% of lines open something.
Fix the script until it prints PASS. Tags must be honest: if a line only reports an event, it is C.

## Where it fits
- **In This Town (Roblox style):** fits perfectly; it already has a hook loop. Apply rules 1-7 to every episode from Dec 10 on.
- **Zack D. 3D (how it works):** question chain: "Why does X?" -> part of the answer + "but that should be impossible, because..." ->
  ... -> the real mechanism. Each scene answers one "why" and reveals a stranger "why".
- **3d counter (what if):** the counter is a built-in open loop ("what happens when it hits 0?"). Every milestone line closes one stage
  and names the next threshold ("at 50 %, something worse happens").
- **Long-form with Curio:** each chapter ends on an open loop answered at the start of the next chapter; inside chapters, Curio voices the
  viewer's "wait, what?" (rule 5). Apply to the next long-form script; the approved planets script is not changed without the user's yes.
- **Style samples:** not applicable (no script).

## Example: the sneeze episode (ep. 53) middle, before -> after
Before (3 dead lines: C C C): "We tried pepper. We tried feathers. Nothing worked. / So he had to go to my class. And I had to run the whole school."
After: "We tried pepper, feathers, everything. Nothing worked (C)... which meant HE had to go to my class (CO: how will HE survive it?).
And I had to run the whole school (CO: what will a kid do with a school?). My first announcement? (O)"

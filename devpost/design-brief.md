---
status: approved
---

# Design brief: Medicine Box Helper (default)

<!-- Filled in by plan-lens from the learner's interview. Use the learner's words. Mark any value they didn't choose as (default). -->

## The one spatial moment
You stand by your table with your medicine box holding 5 regular medicines taken 3 times a day. You open the box and take a medicine into your hand; right beside it, a clear prescription card shows the medicine's name, dosage, and when to take it, then clears out of the way when you put the medicine down or finish taking it—and shows again when it is time for the next dose.

## Why it belongs on glasses
- Uses: draws in the world, leaves your body free
- Why it's better than the phone or laptop version: When your hands are busy opening a medicine box and holding medicine, you don't have to pick up or unlock a phone—the medicine name, dosage, and schedule appear right beside the medicine in your hand and on the box.

## Product or overlay
- Type: product (acting as a preview stand-in for an overlay on a real medicine box and prescription)
- What the real version would sense: A real medicine box, 5 real medicine packs/bottles, a paper prescription, and real clock time.
- Stand-in for the preview: A virtual table with a virtual medicine box containing 5 sample medicines and built-in sample prescription data for 3 daily doses (Morning, Noon, Night) `(default)`, plus a 3-dose time selector button `(default)` to simulate when it is time for the next dose.

## Where things live
- Where the user is looking during the main task: Slightly below eye level toward the medicine box on the table in front of them.
- Virtual table and medicine box: Anchored in front of the user at start, ~70 cm away and ~25 cm below eye level `(default)`, with a box roughly 30 x 20 x 10 cm `(default)` holding 5 distinct sample medicines `(default)`.
- Dose time selector (3 times a day — Morning, Noon, Night): Anchored along the back edge of the medicine box (~75 cm away, slightly below eye level) `(default)` so it stays in view while looking at the box.
- Prescription card (medicine name, dosage, and when to take it): Appears ~15 cm above or beside the held/selected medicine, sized ~28 x 18 cm `(default)` with bright, high-contrast text on a subtle dark backing `(default)` so it reads clearly on the additive display.

## Hands and input
- Open/close the medicine box: Pinch or tap on the box lid `(default)`.
- Take a medicine in hand / inspect it: Grab or pinch/tap any of the 5 medicines inside the box to hold/select it and view its name, dosage, and when to take it.
- Finish / put medicine back: Release the medicine back into the box or pinch a big "Taken" button `(default)` to hide the card and mark it done for that dose.
- Trigger the next dose time: Pinch one of the 3 large time-of-day buttons (Morning, Noon, Night) `(default)` to simulate when it is time again.
- Targets are big and highlight when aimed at.
- Voice (if any) and the button that does the same job: None; all actions use pinch, grab, and tap targets.

## When things show
- Virtual table, medicine box, and 5 medicines: Visible at start.
- Active-dose highlight on due medicines: Shows inside the open box for the currently active dose time `(default)`, and clears once taken.
- Prescription card (name, dosage, when to take it): Shows when you open the box and take/select a medicine in hand; hides when you put the medicine down or mark it taken; shows again when the next dose time arrives.
- If something needs attention out of view: Soft chime when switching to a due dose `(default)`, with all panels kept near the box in the user's forward view.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. At start in Interactive Preview, you see the virtual table and medicine box in front of you with 5 distinct medicines and controls for the 3 daily doses (Morning, Noon, Night).
2. Pinching the box opens it, and grabbing or pinching a medicine displays its name, dosage, and when to take it clearly beside the medicine.
3. Putting the medicine back down (or pinching "Taken") hides the prescription card so the view stays clean.
4. Switching to another of the 3 dose times brings back the due-medicine highlight and lets you inspect the name and dosage for that time again.

## Out of scope
- Real camera vision / OCR to read real pill strips, medicine boxes, or paper prescriptions.
- Persistent history or real-time clock background notifications across sessions.
- Live external medical APIs or pharmacy data.

## Risks and open questions
- Feel unproven: whether holding real medicine while reading a card next to your hand feels comfortable and uncluttered in everyday use, and how accurately real-world pill packs would be recognized outside the preview stand-in.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources

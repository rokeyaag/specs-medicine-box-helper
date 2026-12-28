# Devpost Submission Draft & Demo Recording Guide

Everything below is tailored for submitting **Medicine Box Helper** to the SPECS hackathon ([https://learn-specs.devpost.com/resources](https://learn-specs.devpost.com/resources)).

---

## 1. Ready-to-Use Devpost Write-Up

### Project Name
**Medicine Box Helper**

### Tagline (Short Pitch)
Hands-free AR prescription guidance beside your medicine box—open the lid, lift a due medicine, read dosage right in space, and put it down to clear your view.

### Inspiration
Managing multiple daily medications (Morning, Noon, Night) with different dosages is error-prone—especially when your hands are already busy opening a pill box and holding bottles or blister packs. Checking a phone or squinting at tiny bottle labels interrupts the routine. We wanted AR glasses to quietly surface **which medicine is due now** and **how much to take** right beside the box, then get out of the way as soon as you're done.

### What It Does
- **At-a-glance box status:** Anchors a spatial `Morning / Noon / Night` dose selector behind a 5-slot medicine box on a table stand-in (`Lisinopril 10mg`, `Metformin 500mg`, `Vitamin D3 1000IU`, `Albuterol Inhaler`, `Melatonin 3mg`).
- **Due highlights inside the box:** Pinching/tapping the box lid slides it open and lights up glowing halo rings over only the medicines due for the selected dose.
- **Contextual prescription card:** Lifting or pinching any medicine brings up a high-contrast UIKit `System3` prescription card beside it showing the medicine name, dosage, and schedule.
- **Clean exit (`Taken` or `Put Back`):** Pinching **Taken** marks that medicine completed for the current dose, clears its due ring, returns it to its compartment, and hides the card. Dragging and releasing the medicine back inside the box (or pinching **Put Back**) also returns it and clears the view.
- **Dose simulation:** Switching to **Noon** or **Night** plays a subtle chime and updates the due highlights and card details immediately.

### How We Built It
- Built for **SPECS** in **Lens Studio 5.26.0** using **InteractionKit 4.0.0**, **UIKit 4.0.0** (`System3` additive-friendly dark translucent backing with bright legible text), and **LEAF 4.0.0** for automated scenario testing.
- Authored modular TypeScript components (`MedicineBoxMain`, `MedicineBoxController`, `MedicineBoxState`, `MedicineBoxDoseSelectorUI`, `MedicineBoxPrescriptionCardUI`, `MedicineBoxAudioController`, `MedicineBoxSceneContracts`) with procedural PBR `.glb` meshes and offline-synthesized `.wav` audio feedback.

### Logic Proven vs. Feel Unproven
- **Logic proven (verified in Lens Studio Preview + 6/6 LEAF scenarios):**
  - Initial closed state, visible dose selector, hidden card (`criterion1_initial_scene_and_controls`)
  - Lid toggle, due-medicine highlighting, and inspecting medicine details (`criterion2_open_box_and_inspect_medicine`)
  - `Taken` / `Put Back` state transitions and highlight clearing (`criterion3_taken_or_put_back_hides_card`)
  - Physical grab-lift and drag-release back into the box drop zone (`criterion3b_drag_medicine_and_release_back`)
  - Switching between `Morning`, `Noon`, and `Night` schedules (`criterion4_switch_dose_restores_highlights`)
  - Gaze & arm-reach validation with `IKBodyInteractor` (`criterion_reachability_ik_body`)
- **Feel unproven (requires physical SPECS hardware):**
  - Real-world camera/OCR recognition of physical medicine boxes, bottles, and paper prescriptions
  - Real tracked-hand comfort, occlusion, and waveguide legibility over multi-day real-world use

### What's Next
- Replace the preview stand-in box/medicines with real-world Spatial Anchors or Custom Locations + on-device vision/QR/OCR medicine recognition, and add persistent daily adherence tracking.

---

## 2. Under-3-Minute Demo Video Script (One-Take Recording Plan)

Record the **Preview** panel (or Lens Studio window focused on **Preview 1** in `Interactive` SPECS mode) at 1080p. Aim for **~90–120 seconds** total (well under the 3-minute limit):

- **`0:00 – 0:15` | Intro & Initial Scene:**
  - Show the closed medicine box on the virtual table with `DoseSelectorUI` showing **MORNING DOSE • 2 of 2 due** and **Box Closed • Pinch lid**. Note that the prescription card is hidden so the view stays uncluttered.
- **`0:15 – 0:35` | Open Box & Due Highlights:**
  - Click/pinch `MedicineBoxLid` so it slides open. Point out the 2 glowing due rings above `Lisinopril 10mg` (blue bottle) and `Metformin 500mg` (amber vial).
- **`0:35 – 1:00` | Pick Up & Inspect Prescription:**
  - Click or drag out `MedicineBottleBlue`. Show `PrescriptionCardUI` appearing beside it clearly displaying **Lisinopril 10mg**, **1 tablet with water**, and **Take: Morning**.
- **`1:00 – 1:25` | Mark Taken & Physical Put-Back:**
  - Pinch **Taken** on the card -> bottle returns, highlight clears, counter drops to **1 of 2 due**, and card hides cleanly.
  - Lift `MedicineVialAmber` (`Metformin 500mg`), inspect it, then drag it back over the open box (or click **Put Back**) to show the card automatically clearing out of the way.
- **`1:25 – 1:55` | Switch Dose Time (`Noon` & `Night`):**
  - Click **Noon** on `DoseSelectorUI` -> chime plays, status updates to **NOON DOSE**, and the due highlights shift to `Vitamin D3 1000IU` and `Albuterol Inhaler`. Inspect `Vitamin D3 1000IU` briefly to show updated dosage (`1 softgel daily`).
- **`1:55 – 2:10` | Closing:**
  - Mention the **6/6 automated LEAF tests** covering all Done Criteria and link the public GitHub repo.

---

## 3. Final Devpost Submission Checklist

- [ ] Upload the <3-minute preview demo video to **YouTube** as **Public**.
- [ ] Verify the public GitHub repo is live and accessible: `https://github.com/rokeyaag/specs-medicine-box-helper`.
- [ ] Double-check current submission rules and deadline on `https://learn-specs.devpost.com/resources`.
- [ ] Submit the Devpost entry with the YouTube URL, GitHub URL, and write-up above.

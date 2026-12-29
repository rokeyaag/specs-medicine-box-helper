# Medicine Box Helper (SPECS)

An interactive spatial medicine companion built for **SPECS** in Lens Studio (`5.26.0`), designed around a single everyday spatial moment: standing at your table with a 5-compartment medicine box, opening the lid, lifting or pinching a due medicine to read its name, dosage, and schedule right beside your hand, and clearing the card when you put the medicine down or mark it **Taken**.

See the full design specification in [`devpost/design-brief.md`](devpost/design-brief.md) and a ready-to-use Devpost write-up & demo recording guide in [`devpost/submission-draft.md`](devpost/submission-draft.md).  
📖 **বাংলায় সম্পূর্ণ ডকুমেন্টেশন পড়ুন:** [`README.bn.md`](README.bn.md) | [`devpost/bangla-guide.md`](devpost/bangla-guide.md)

---

## Why It Belongs on Glasses

When both hands are busy opening a medicine box and holding bottles or blister packs, picking up and unlocking a phone is awkward. On SPECS, the active-dose highlights sit directly inside the box compartments and the prescription card appears beside the held medicine—leaving your hands free and keeping your eyes up.

---

## Implemented Experience & Sample Data

This build acts as a self-contained Interactive Preview stand-in with a virtual table, an openable medicine box (`30 × 20 × 10 cm` class scale), 5 procedural PBR medicine models, 3 synthesized WAV sound effects, and UIKit `System3` spatial panels:

| Medicine Slot | Sample Medicine | Dosage | Schedule |
| --- | --- | --- | --- |
| `MedicineBottleBlue` | **Lisinopril 10mg** | 1 tablet with water | Morning |
| `MedicineVialAmber` | **Metformin 500mg** | 1 tablet after meal | Morning & Night |
| `MedicineBlisterPack` | **Vitamin D3 1000IU** | 1 softgel daily | Noon |
| `MedicineInhalerTeal` | **Albuterol Inhaler** | 2 puffs as needed | Noon & Night |
| `MedicineCartonCoral` | **Melatonin 3mg** | 1 tablet before sleep | Night |

### Core Flow

1. **Initial View:** Virtual table and closed medicine box in front of the user with `DoseSelectorUI` (`Morning` / `Noon` / `Night`) anchored behind the box and `PrescriptionCardHost` hidden.
2. **Open Box:** Pinch/tap `MedicineBoxLid` to slide the lid open and reveal glowing due-ring highlights over medicines due for the selected dose.
3. **Inspect Medicine:** Grab/drag out or pinch/tap any of the 5 medicines to lift it and open `PrescriptionCardHost` beside it with its name, dosage, and schedule (`Due now` / `Taken for <Dose>` / `Not due in <Dose>`).
4. **Taken or Put Back:** Pinch **Taken** (marks the medicine done for the active dose, clears its due ring, returns the medicine, and hides the card) or **Put Back** / physically drag & release the medicine back inside the box drop zone to hide the card.
5. **Switch Dose Time:** Pinch `Morning`, `Noon`, or `Night` to switch schedules (playing a soft chime and bringing back due highlights when switched while open).

---

## Tech Stack

- **Target:** Spectacles / SPECS (`Lens Studio 5.26.0.26121504`)
- **Packages:** `InteractionKit@4.0.0`, `UIKit@4.0.0`, `Leaf@4.0.0`
- **Scripts (`Assets/Scripts/`):**
  - `MedicineBoxMain.ts` — top-level orchestrator (`OnStartEvent`)
  - `MedicineBoxController.ts` — lid slide animation, `Interactable` + `InteractableManipulation` handling, due-ring halos, drag/drop snap-back
  - `MedicineBoxState.ts` — pure TypeScript prescription & dose state
  - `MedicineBoxDoseSelectorUI.ts` & `MedicineBoxPrescriptionCardUI.ts` — UIKit `System3` spatial panels
  - `MedicineBoxAudioController.ts` — `LowLatency` SFX playback (`BoxToggleSfx.wav`, `DoseSwitchSfx.wav`, `MedicineTakenSfx.wav`)
  - `MedicineBoxSceneContracts.ts` — shared contracts, asset paths, and world-space slot metrics

---

## Running in Lens Studio Interactive Preview

1. Open `LearnARSpecs.esproj` in **Lens Studio 5.26.0+**.
2. In the **Preview** panel, select **Interactive** mode with **SPECS** stereo simulation.
3. Preview controls:
   - `WASD`: move around the table
   - `Q` / `E`: move down / up
   - `Right-drag` (or hold `Shift`): look around
   - `Click` / `Drag`: pinch UI buttons, toggle the box lid, or grab and drop medicines

---

## Automated Verification (LEAF)

All 6 registered LEAF scenarios in `Assets/Scripts/MedicineBoxLeafIndex.ts` were executed serially in Lens Studio Preview and passed (`6/6 succeeded`):

| Scenario ID | Coverage | Status |
| --- | --- | --- |
| `criterion1_initial_scene_and_controls` | Closed box, table & 5 medicines, visible dose controls, hidden card | ✅ succeeded |
| `criterion2_open_box_and_inspect_medicine` | Open box lid, glowing due rings, inspect due medicine & card text | ✅ succeeded |
| `criterion3_taken_or_put_back_hides_card` | `Taken` / `Put Back` clears due highlight, returns medicine, hides card | ✅ succeeded |
| `criterion3b_drag_medicine_and_release_back` | Direct drag lift >7 cm out of drop zone & physical drop back into box | ✅ succeeded |
| `criterion4_switch_dose_restores_highlights` | Switching to `Noon` updates due highlights and card details | ✅ succeeded |
| `criterion_reachability_ik_body` | `IKBodyInteractor` arm/gaze reachability on `MedicineBoxLid` & `NoonButton` | ✅ succeeded |

---

## Logic Proven vs. Feel Unproven

- **Logic proven (Interactive Preview & LEAF):** Closed start state, lid toggle interaction, dose-specific highlighting across `Morning`/`Noon`/`Night`, prescription card visibility & high-contrast UIKit `System3` readability, `Taken` state transitions, physical drag-and-release put-back detection, and reachability within arm/gaze comfort bounds.
- **Feel unproven (requires physical SPECS hardware):** Real-world camera/OCR detection on physical pill packs and paper prescriptions, true hand-occlusion comfort while holding small bottles over time, and lighting contrast on physical optical waveguides.

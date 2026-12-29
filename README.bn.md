# Medicine Box Helper (SPECS) — সম্পূর্ণ প্রজেক্ট গাইড (বাংলা)

**Medicine Box Helper** হলো Snap **SPECS** AR চশমার জন্য Lens Studio (`5.26.0`)-তে তৈরি একটি ইন্টারেক্টিভ **স্পেশিয়াল (Spatial) ওষুধ সহায়ক অভিজ্ঞতা**।

মূল আইডিয়া: আপনি টেবিলের পাশে দাঁড়িয়ে আপনার ৫-খোপের ওষুধের বক্সের ঢাকনা খুললেন; যে ডোজের সময় হয়েছে সেই ওষুধের ওপর বক্সের ভেতরেই উজ্জ্বল রিং জ্বলে উঠবে। কোনো ওষুধ হাতে তুললে বা পিঞ্চ করলে ঠিক তার পাশেই একটি স্পষ্ট প্রেসক্রিপশন কার্ড ভেসে উঠে ওষুধের নাম, মাত্রা (dosage) ও খাওয়ার সময় দেখাবে — আর ওষুধটি বক্সে ফেরত রাখলে বা **Taken** চাপলেই কার্ডটি পরিষ্কারভাবে সরে যাবে।

> ইংরেজি মূল নথি: [README.md](README.md) | ডিজাইন ব্রিফ: [devpost/design-brief.md](devpost/design-brief.md) | বাংলা হ্যাকাথন গাইড: [devpost/bangla-guide.md](devpost/bangla-guide.md)

---

## ১. কেন এটি মোবাইল বা ল্যাপটপের বদলে AR চশমার জন্য উপযোগী?

ওষুধের বক্স খোলা এবং হাতে বোতল বা ওষুধের পাতা ধরার সময় মানুষের দুই হাতই ব্যস্ত থাকে। তখন ফোন তুলে আনলক করে অ্যাপ খোঁজা বা ছোট লেখা পড়া ঝামেলার। SPECS AR চশমায়:
- **হাত মুক্ত থাকে (Body Freedom):** স্ক্রিন বা ফোনের প্রয়োজন ছাড়াই চোখের সামনে তথ্য আসে।
- **বাস্তব জগতে স্থাপন (Drawing in the World):** কোনো ফ্ল্যাট ওয়েবসাইট বা মুখে আটকানো HUD নয় — টেবিল, বক্স, ডোজ সিলেক্টর এবং প্রেসক্রিপশন কার্ড সবই রিয়েল-ওয়ার্ল্ড সেন্টিমিটার স্কেলে জায়গামতো বসে।
- **অ্যাডিটিভ ডিসপ্লে উপযোগী UI:** SPECS ডিসপ্লেতে কালো রঙ স্বচ্ছ (transparent) দেখায়; তাই `UIKit System3` ডার্ক ট্রান্সলুসেন্ট ব্যাকিংয়ের ওপর উজ্জ্বল ও স্পষ্ট লেখা রাখা হয়েছে।

---

## ২. প্রজেক্টের স্যাম্পল ডেটা ও ব্যবহারকারীর ফ্লো

ফিজিক্যাল গ্লাস বা বাস্তব ক্যামেরা OCR ছাড়াও Lens Studio-র **Interactive Preview**-তে পুরো ফ্লো চালিয়ে দেখানোর জন্য প্রজেক্টটিতে একটি ভার্চুয়াল টেবিল, ৩০ × ২০ × ১০ সেমি শ্রেণির খোলা যায় এমন বক্স, ৫টি ৩D প্রসিডিউরাল PBR ওষুধের মডেল এবং ৩ বেলার শিডিউল রয়েছে:

| ওষুধের স্লট (`MedicineId`) | ওষুধের নাম | ডোজ / নির্দেশনা | নির্ধারিত সময় (`DoseTime`) |
| --- | --- | --- | --- |
| `MedicineBottleBlue` (নীল বোতল) | **Lisinopril 10mg** | 1 tablet with water | Morning |
| `MedicineVialAmber` (অ্যাম্বার ভায়াল) | **Metformin 500mg** | 1 tablet after meal | Morning & Night |
| `MedicineBlisterPack` (ব্লিস্টার প্যাক) | **Vitamin D3 1000IU** | 1 softgel daily | Noon |
| `MedicineInhalerTeal` (টিল ইনহেলার) | **Albuterol Inhaler** | 2 puffs as needed | Noon & Night |
| `MedicineCartonCoral` (কোরাল কার্টন) | **Melatonin 3mg** | 1 tablet before sleep | Night |

### ধাপে ধাপে কাজের ধরন
1. **শুরুর অবস্থা (Initial View):** টেবিল ও বন্ধ বক্স সামনে থাকে। বক্সের পেছনে `DoseSelectorUI` (`Morning` / `Noon` / `Night`) দেখায় `MORNING DOSE • 2 of 2 due` এবং `Box Closed • Pinch lid`। প্রেসক্রিপশন কার্ড শুরুতে লুকানো থাকে।
2. **বক্স খোলা ও Due Highlight:** `MedicineBoxLid`-এ পিঞ্চ বা ক্লিক করলে ঢাকনা স্লাইড করে খুলে যায় (`BoxToggleSfx.wav` বাজে) এবং বর্তমান ডোজে যে ওষুধগুলো নেওয়ার সময় হয়েছে শুধু সেগুলোর ওপর উজ্জ্বল রিং (`DueRing`) জ্বলে ওঠে।
3. **ওষুধ তোলা ও প্রেসক্রিপশন দেখা:** যেকোনো ওষুধ ধরে তুললে বা পিঞ্চ করলে ঠিক ওপরে `PrescriptionCardHost` ভেসে ওঠে — যেখানে ওষুধের নাম, মাত্রা, সময়সূচি ও স্ট্যাটাস (`Due now • <Dose>` / `Taken` / `Not due in <Dose>`) দেখা যায়।
4. **Taken বা বক্সে ফেরত রাখা (`Put Back` / ড্র্যাগ):**
   - **Taken** বাটনে পিঞ্চ করলে ওষুধটি ওই বেলার জন্য সম্পন্ন হিসেবে চিহ্নিত হয়, `MedicineTakenSfx.wav` বাজে, due-ring নিভে যায়, ওষুধ স্লটে ফিরে আসে এবং কার্ড লুকিয়ে যায়।
   - হাতে টেনে তোলা ওষুধটি বক্সের drop-zone-এ এনে ছেড়ে দিলে (`onManipulationEnd`) অথবা **Put Back** বাটনে চাপলে সেটি স্লটে ফিরে যায় ও কার্ড লুকিয়ে যায় (due-ring অক্ষত থাকে)।
5. **বেলা পরিবর্তন (`Morning` / `Noon` / `Night`):** যেকোনো ডোজ বাটনে পিঞ্চ করলে `DoseSwitchSfx.wav` বাজে এবং নতুন বেলার due ওষুধগুলোতে highlight চলে আসে।

---

## ৩. প্রজেক্ট আর্কিটেকচার ও ফাইল তালিকা

### টেক স্ট্যাক
- **প্ল্যাটফর্ম:** Snap Spectacles / SPECS (`Lens Studio 5.26.0.26121504`)
- **প্যাকেজ:** `InteractionKit@4.0.0`, `UIKit@4.0.0`, `Leaf@4.0.0`

### মূল TypeScript স্ক্রিপ্টসমূহ (`Assets/Scripts/`)
| ফাইল | দায়িত্ব |
| --- | --- |
| `MedicineBoxMain.ts` | মূল এন্ট্রি অর্কেস্ট্রেটর (`OnStartEvent`); UI, Controller এবং Audio যুক্ত করে ও কার্ডের অবস্থান ক্ল্যাম্প করে |
| `MedicineBoxController.ts` | ঢাকনা অ্যানিমেশন, ৫টি ওষুধে `Interactable` + `InteractableManipulation`, `DueRing` রিং জেনারেটর এবং ড্র্যাগ-ড্রপ রিসেট |
| `MedicineBoxState.ts` | Pure TypeScript ডোমেইন লজিক: ৫টি ওষুধের প্রেসক্রিপশন ডেটা ও `Morning / Noon / Night` স্টেট |
| `MedicineBoxDoseSelectorUI.ts` | `UIKit System3` ডোজ সিলেক্টর প্যানেল (`MorningButton`, `NoonButton`, `NightButton`, `DoseStatusText`, `BoxStatusText`) |
| `MedicineBoxPrescriptionCardUI.ts` | `UIKit System3` প্রেসক্রিপশন কার্ড (`PrescriptionCardHost`, `TakenButton`, `PutBackButton` ও সারি তথ্য) |
| `MedicineBoxAudioController.ts` | `LowLatency` সাউন্ড ইফেক্ট প্লেব্যাক কন্ট্রোলার |
| `MedicineBoxSceneContracts.ts` | সিন অবজেক্টের নাম, অ্যাসেইট পাথ, স্লট পজিশন ও কোলাইডার সাইজ কনট্র্যাক্ট |

### ৩D অ্যাসেইট, অডিও ও আইকন (`Assets/`)
- **৩D মেস (`Assets/GeneratedMeshes/`):** `VirtualTable.glb`, `MedicineBoxBase.glb`, `MedicineBoxLid.glb`, `MedicineBottleBlue.glb`, `MedicineVialAmber.glb`, `MedicineBlisterPack.glb`, `MedicineInhalerTeal.glb`, `MedicineCartonCoral.glb`
- **সাউন্ড ইফেক্ট (`Assets/GeneratedSFX/`):** `BoxToggleSfx.wav`, `DoseSwitchSfx.wav`, `MedicineTakenSfx.wav`
- **আইকন (`Assets/Icons/`):** `wb_sunny.png`, `light_mode.png`, `bedtime.png`, `check_circle.png`, `medication.png`, `cancel.png`

---

## ৪. কীভাবে Lens Studio-তে চালাবেন

1. **Lens Studio 5.26.0+** দিয়ে প্রজেক্টের মূল ফাইল `LearnARSpecs.esproj` ওপেন করুন।
2. **Preview** প্যানেল থেকে **Interactive** মোড ও **SPECS** সিমুলেশন চালু করুন।
3. প্রিভিউ কন্ট্রোল:
   - `WASD` — সামনে/পিছনে ও ডানে/বাঁয়ে হাঁটা
   - `Q` / `E` — নিচে/উপরে নামা-ওঠা
   - `Right-drag` বা `Shift` — চারদিকে তাকানো
   - `Click` / `Drag` — ঢাকনা খোলা, বাটন চাপা এবং ওষুধ তোলা বা বক্সে ফেরত রাখা

---

## ৫. স্বয়ংক্রিয় LEAF টেস্ট ফলাফল (৬/৬ পাস)

`Assets/Scripts/MedicineBoxLeafIndex.ts`-এ নিবন্ধিত ৬টি LEAF সিনারিওই Lens Studio Preview-তে সিরিয়ালি চালিয়ে পাস করা হয়েছে:

| সিনারিও ID | যা যাচাই করে | ফলাফল |
| --- | --- | --- |
| `criterion1_initial_scene_and_controls` | বন্ধ বক্স, টেবিল ও ৫টি ওষুধ দৃশ্যমান, ডোজ বাটন দৃশ্যমান, কার্ড লুকানো | ✅ succeeded |
| `criterion2_open_box_and_inspect_medicine` | ঢাকনা খোলা, due highlight জ্বলা, ওষুধ তুলে নাম/ডোজ/সময় দেখা | ✅ succeeded |
| `criterion3_taken_or_put_back_hides_card` | `Put Back` ও `Taken` বাটনে highlight ও কার্ডের সঠিক আচরণ | ✅ succeeded |
| `criterion3b_drag_medicine_and_release_back` | ফিজিক্যালি ওষুধ >৭ সেমি বাইরে টেনে তুলে আবার বক্সে ছেড়ে দিয়ে ফেরত পাঠানো ও কার্ড লুকানো | ✅ succeeded |
| `criterion4_switch_dose_restores_highlights` | `Noon` ও `Night` ডোজে সুইচ করলে নতুন due highlight ও কার্ড আপডেট হওয়া | ✅ succeeded |
| `criterion_reachability_ik_body` | `IKBodyInteractor` দিয়ে `MedicineBoxLid` ও `NoonButton` হাতের নাগালের ভেতর কাজ করা | ✅ succeeded |

---

## ৬. ডেমো ভিডিও ও মিডিয়া ফাইল (`devpost/`)

- **হ্যাকাথন ডিজাইন ব্রিফ:** [`devpost/design-brief.md`](devpost/design-brief.md)
- **Devpost ফর্মের খসড়া:** [`devpost/submission-draft.md`](devpost/submission-draft.md)
- **1080p ডেমো ভিডিও (`1m 43s`, ভয়েসওভার + Lens SFX সহ):** [`devpost/demo/medicine-box-helper-demo.mp4`](devpost/demo/medicine-box-helper-demo.mp4)
- **ন্যারেশন অডিও ও স্ক্রিপ্ট:** [`devpost/demo/narration.mp3`](devpost/demo/narration.mp3) ও [`devpost/demo/narration-script.md`](devpost/demo/narration-script.md)
- **YouTube থাম্বনেইল ও গ্যালারি স্ক্রিনশট:** [`devpost/media/thumbnail-youtube.jpg`](devpost/media/thumbnail-youtube.jpg) এবং [`devpost/media/screenshots/`](devpost/media/screenshots/)

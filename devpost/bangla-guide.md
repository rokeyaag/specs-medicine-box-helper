# Medicine Box Helper — বাংলা হ্যাকাথন ও সাবমিশন গাইড

এই ফাইলে পুরো **Learn AR with SPECS** হ্যাকাথন প্রজেক্টের বাংলা সারসংক্ষেপ, ডেমো ভিডিওর বাংলা রূপরেখা এবং সাবমিশন চেকলিস্ট একসাথে রাখা হয়েছে।

---

## ১. মূল কনসেপ্ট ও ডিজাইন সামারি (বাংলায়)

- **সমস্যা:** দিনে একাধিক বেলায় ভিন্ন ভিন্ন ডোজের ওষুধ খাওয়ার সময় মানুষের দুই হাতই বক্স খোলা বা বোতল/পাতা ধরতে ব্যস্ত থাকে। তখন ফোন বের করে আনলক করা বা ছোট লেখা পড়া বেশ ঝামেলার।
- **সমাধান (Medicine Box Helper):** SPECS চশমা পরা অবস্থায় টেবিলের ওপর থাকা ৫-খোপের ওষুধের বক্সটির পাশে একটি `Morning / Noon / Night` কন্ট্রোল প্যানেল থাকে। ঢাকনা খুললেই কেবল ওই বেলার due ওষুধগুলোর ওপর উজ্জ্বল রিং জ্বলে ওঠে। কোনো ওষুধ হাতে তুললে বা পিঞ্চ করলেই তার ঠিক পাশেই বড় ও স্পষ্ট অক্ষরে নাম, ডোজ ও শিডিউল ভেসে ওঠে — আর `Taken` চাপলে বা ওষুধটি বক্সে ফেরত রাখলেই কার্ড সরে গিয়ে দৃষ্টিপথ পরিষ্কার রাখে।

---

## ২. প্রমাণিত অংশ বনাম বাস্তব চশমায় যাচাই বাকি (`Logic Proven vs. Feel Unproven`)

- **যা ল্যাপটপ Preview ও LEAF-এ প্রমাণিত (`Logic Proven`):**
  - বন্ধ বক্সের পরিচ্ছন্ন শুরু (`criterion1_initial_scene_and_controls`)
  - ঢাকনা খোলা, স্লট-ভিত্তিক glowing due highlight, এবং ওষুধের নাম-ডোজ প্রদর্শন (`criterion2_open_box_and_inspect_medicine`)
  - `Taken` ও `Put Back` বাটনের মাধ্যমে ডোজ সম্পন্ন/কার্ড হাইড (`criterion3_taken_or_put_back_hides_card`)
  - সরাসরি ড্র্যাগ করে বাইরে তোলা এবং বক্সের ভেতরে ছেড়ে দিয়ে রিসেট করা (`criterion3b_drag_medicine_and_release_back`)
  - `Morning / Noon / Night` ডোজ পরিবর্তনে নতুন highlight ফেরা (`criterion4_switch_dose_restores_highlights`)
  - `IKBodyInteractor` দিয়ে হাত ও দৃষ্টির আরামদায়ক নাগাল যাচাই (`criterion_reachability_ik_body`)
- **যা ফিজিক্যাল SPECS চশমায় পরীক্ষা করা বাকি (`Feel Unproven`):**
  - আসল ক্যামেরা/OCR দিয়ে বাস্তব ওষুধের প্যাকেট ও কাগজের প্রেসক্রিপশন চেনা
  - বাস্তব হাতের ট্র্যাকিং ও দীর্ঘক্ষণ চশমা পরে ব্যবহারের আরামদায়ক অভিজ্ঞতা

---

## ৩. ডেমো ভিডিও ও মিডিয়া ব্যবহার নির্দেশিকা

1. **ভিডিও ফাইল:** [`devpost/demo/medicine-box-helper-demo.mp4`](demo/medicine-box-helper-demo.mp4) (`1920×1080`, `103 সেকেন্ড`) — এটি সরাসরি **YouTube**-এ **Public** হিসেবে আপলোড করুন।
2. **YouTube থাম্বনেইল:** [`devpost/media/thumbnail-youtube.jpg`](media/thumbnail-youtube.jpg) (`1280×720`) আপলোড করুন।
3. **Devpost গ্যালারি:** [`devpost/media/screenshots/`](media/screenshots/) ফোল্ডারের ৬টি স্ক্রিনশট ব্যবহার করুন।
4. **Devpost-এ ইংরেজি ও বাংলা নথির ভূমিকা:** ইংরেজি [`design-brief.md`](design-brief.md) এবং [`submission-draft.md`](submission-draft.md) আন্তর্জাতিক বিচারকদের জন্য এবং এই বাংলা গাইড ও [`../README.bn.md`](../README.bn.md) বাংলায় সম্পূর্ণ ডকুমেন্টেশনের জন্য রাখা হয়েছে।

# Questions for Tsega

Open items from the first build (Oct 28, 2026). Move each to "Answered" once you decide.

## Open

1. ~~**Amharic review.**~~ Done, see Answered. All 128 question translations and 63 screen texts are Claude's drafts. Please review at `/review`. Things I was least sure about:
   - Which word for U.S. "state": I used ክፍለ ግዛት. Would your learners say ስቴት?
   - "Governor": ክፍለ ግዛት አስተዳዳሪ, with (governor) in English next to it.
   - "Colonists": ቅኝ ሰፋሪዎች (Q73).
   - "Bill of Rights": የመብቶች ሰነድ (Q6). Is there a better-known term?
   - Gregorian dates use ጁላይ / ሴፕቴምበር (Q79, Q115, Q116), not Ethiopian months. Is that right?
   - Q48 "Secretary of State" is explained as "(የውጭ ጉዳይ)". Check that it reads naturally.
2. ~~**The name.**~~ Done, see Answered.
3. **Officials list.** `content/officials.json` uses the April 13, 2026 USCIS update (via a library's copy, since uscis.gov was blocked for me). Please confirm on uscis.gov/citizenship/testupdates.
4. ~~**Refund promise.**~~ Done, see Answered.
5. **Free tier.** Free users get Amharic for Q1–15 and one practice test. Is that the right teaser?
   - Partly decided Nov 21, 2026: the new public page for each question (learnzega.com/questions/1 to /128) shows the Amharic explanation for all 128, for Google. Inside the app (flashcards, All questions list, tests) Amharic past Q15 still needs the unlock. If sales drop, revisit.
6. **Amharic audio.** Want to record Amharic explanations later, like the studio in your Amharic app?
7. **Two new Amharic lines for Google (Nov 21, 2026).** Approve or fix them at `/review` → "Screen texts" (run `npm run dev` first). Until you approve them, the live site doesn't show them.
   - `questions.intro`, under the title of the All questions page: "በ2025 የአሜሪካ የዜግነት ፈተና ላይ ያሉ ሁሉም የሲቪክስ ጥያቄዎችና ይፋዊ መልሶቻቸው፣ ከአማርኛ ማብራሪያ ጋር።"
   - `seo.title`, added to the home page's title in Google results and browser tabs: "የአሜሪካ የዜግነት ፈተና ዝግጅት በአማርኛ" (U.S. citizenship test preparation in Amharic).
   - `nav.home` (added Dec 2, 2026 with the redesign), under "Home" in the phone menu bar at the bottom: "መነሻ". Until you approve it, the live site shows "Home" in English only.
   - The most useful thing to check: are these the words people would type into Google? For example, would they search "የዜግነት ፈተና" or "የሲቲዝንሺፕ ፈተና"? If people use another phrase, put that one in.

## Answered

- **Operator, state, email, name (Oct 28, 2026):** Zega is run by Tsega Dinka as an individual in Los Angeles, California (same as Plainfax). Terms are governed by California law. Support email is zega.support@gmail.com. The name stays Zega (ዜጋ). Tsega will buy the domain on Cloudflare.

- **Amharic review (Oct 28, 2026):** all 191 lines approved. Tsega approved 30 herself, including Q16, Q66, Q68 and the officer wording (ኦፊሰር). The other 161 passed two independent AI reviews (24 fixed along the way) plus her spot check. Each item records `approvedBy`.

- **Refund promise (Nov 15, 2026):** keep the 30-day full refund as it is, wording unchanged. A browser that's already unlocked stays unlocked after a refund (no accounts, no re-check); Tsega accepts that.

## Notes on sources

- Question text: USCIS Form M-1778 (09/25), read from a public copy of the official PDF. All 128 questions and the section ranges come from it. The 20 starred questions were cross-checked against a second site. A third site (citizennow.com) had a wrong starred list (it included Q57 and was missing Q94 and Q113), so I ignored it.

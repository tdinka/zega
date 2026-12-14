# Zega — notes for Claude Code

U.S. citizenship (2025 civics test) prep for Amharic speakers. Study, practice tests with the real stop rules, spoken mock interview, Amharic help. Built from the "Copyable app ideas" research (idea #2, citizenship-test prep in underserved languages).

## Decisions already made
- Web first (mobile-friendly, installable). No native app yet.
- 2025 test only (N-400 filed on or after Oct 20, 2025), plus the 65/20 version. The 2008 test and reading/writing tests are not built.
- $19.99 one-time unlock via Stripe Checkout; unlock code shown after payment and printed on the Stripe receipt. No accounts. Progress lives in localStorage.
- Free: all questions, flashcards, Amharic for Q1–15 in the app, one practice test. The public per-question pages (/questions/1–128) show approved Amharic for all 128 (Tsega, Nov 21, 2026).
- **The official question and answer text in `content/civics-2025.json` is never reworded.** It matches USCIS Form M-1778 (09/25). Only update it to match a newer USCIS version, then run `npm run check:content`.
- Current officeholders live only in `content/officials.json` (with an `asOf` date). Senators, representative and governor are never stored by us; learners type their own.
- Name "Zega" (ዜጋ), confirmed Oct 28, 2026, set in `src/lib/config.ts`.

## Amharic rules (important)
- **Tsega is the Amharic reviewer.** Every Amharic item has `"reviewed": false` until he approves it at `/review` (dev only).
- Unreviewed Amharic is never shown on the live site (`showDrafts()` is false in production). In dev it shows with a DRAFT label.
- Tsega can also review online (no setup) at https://claude.ai/artifact/CWhK3XwH4xMkPTuqdkJjyw. Its database (collection "items", ids "q-<n>" and "ui-<key>") holds his edits and approvals; when he says "sync the review", copy q/help/am text and reviewed flags from there into content/amharic-questions.json and content/ui.json, then run npm run check:content.
- Never mark Amharic as reviewed yourself. When unsure about Amharic, add the question to `docs/questions-for-tsega.md` instead of guessing.
- Tsega writes "የአሜሪካ ዜግነት ፈተና" (no የ before ዜግነት) for "U.S. citizenship test"; use that in new drafts (Dec 2, 2026). Lines approved earlier with other wording stay as he approved them.
- When only a few lines need review, show them to him in chat (English, Amharic, where it appears) and record his answer with `"approvedBy": "tsega"`. He found the `/review` page confusing for this (Dec 2, 2026).
- Dates in Amharic use Gregorian month names (ጁላይ, ሴፕቴምበር), not Ethiopian months, because the dates are Gregorian.
- The test is in English: Amharic explains; the learner always practices the English answer.

## Stack (same as Recipe Box and Plainfax)
- Next.js 14 (App Router, TypeScript) + Tailwind. Fonts are self-hosted @fontsource packages (Plus Jakarta Sans for headings, Public Sans, Noto Sans Ethiopic).
- Postgres + Prisma 5, only for the `Purchase` table. Use `prisma db push`, never `prisma migrate dev`.
- Tailwind color for right answers is `good` (not `right`: `text-right` is the alignment utility).

## Where things are
- `src/lib/match.ts`: forgiving answer checker (optional parentheses, number words, small typos, "vice president" is never "president"). Extra accepted phrasings go in its `ALSO` list (never in the official content); look-alike names that must not match ("Theodore Roosevelt", "West Virginia") go in `IGNORE`; words that make an answer wrong ("honor soldiers who died" for Veterans Day, "Kuwait out of Iraq") go in `NOT_WITH`. Add a line to `scripts/phrasings.ts` (4,588 everyday phrasings for all questions, including two rounds with the ESL persona in `docs/esl-persona.md`, checked by `npm run check:content`) for every fix. Accent sound-alikes ("boat" for vote, "civil were") are in `ACCENT`; simple-word synonyms in `SAME` (written as roots: "sam" for same, "tak" for take). Spellings by sound ("Ruzvelt", "Jorjia") match through `soundKey`, but never between two words that are both in right answers ("support" isn't "separate"). Each of the learner's words counts for one key word only.
- `src/lib/quiz.ts`: builds tests, applies stop rules (`verdict`), makes multiple-choice options without second correct answers. Choose mode never shows a true fact as a wrong option; list those per question in `ALSO_TRUE`. `grade()` also handles self-corrections ("27… no, 26" is 26), the learner's state named instead of "their state", officeholders' names by sound (`spellNames`), and `ECHO`: words from a question that don't answer it ("Veterans Day" for "What is Veterans Day?").
- `src/lib/speech.ts`: spoken answers arrive in pieces; `joinPieces` turns the recognizer's guesses into whole-answer alternatives.
- `src/lib/store.ts`: localStorage store (settings, flashcard boxes, test history, unlock).
- `src/components/TestRunner.tsx`: practice test and mock interview.
- `src/app/review` + `src/app/api/review`: Amharic review screen; writes to /content only when NODE_ENV=development.

## Design (redesigned Dec 2, 2026)
- Navy on warm cream with bright marigold (colours and heading font changed Dec 2, 2026; logo and share picture match). Civics question text uses `q-text` (lighter than page titles). Shared looks are component classes in `src/app/globals.css`: `.btn-primary`, `.btn-accent`, `.btn-quiet`, `.field`, `.card`, `.well`, `.page`, `.page-title`, `.icon-btn`, `.chip`, `.bar`, `.rise`. Use these instead of new one-off styles.
- Amharic is always navy (`text-navy`) so it stands apart from English; under a paragraph it also gets a gap and a marigold line on the left (`PARA` in `Amharic.tsx`). Tsega found same-colour Amharic "lost" in the English (Dec 2, 2026).
- Amharic under headings is bold (`!font-bold` in `amClass`, Noto Sans Ethiopic 700); Amharic under questions and in explanations stays regular (Tsega, Dec 2, 2026).
- Icons are inline SVGs in `src/components/Icons.tsx` (`<Icon.Cards />`), no icon package. `src/components/Ring.tsx` is the progress ring.
- `src/components/Shell.tsx`: header, desktop nav, and the phone tab bar (Home, Study, Practice, Questions, Progress). Pinned buttons on phones sit above the tab bar (see the sticky block in `study/page.tsx`).
- Home (`src/app/page.tsx`) shows `Welcome` to new visitors and `Today` to learners who finished setup. `Welcome` is always in the HTML (for Google) and hidden by `.landing-only` once `data-onboarded` is set by the inline script in `layout.tsx`.
- Daily goal and streak: `activity` (answers per day) in the store, with `DAILY_GOAL`, `logAnswer`, `answeredToday`, `streakOf`, `knownCount` in `src/lib/store.ts`. Flashcards run in rounds of 10 (`ROUND` in `study/page.tsx`); missed cards come first.
- Screenshots of the hidden browser pane can catch `.rise` mid-animation; run `document.getAnimations().forEach(a=>a.finish())` first.

## Tests
- `npm test` runs the suite (see `docs/testing.md`). Run it before saying a change is done, and add a test for any change to payments, unlocking, grading or stop rules. Never let a change make tests pass by weakening them.

## Working with Tsega
- He's an experienced builder: explain in plain words only commands that are new to him or risky (deleting data, production, DNS, money); skip routine ones.
- Git: he commits and pushes through GitHub Desktop. Don't run `git commit`/`git push` unless he asks; tell him what to look for in the diff.
- Mention open items in `docs/questions-for-tsega.md` at the start of a session, and move items to "Answered" when he decides.
- Back up `.env` before any file reorganizing.
- Next.js 14.2 trap: `useSearchParams` + `Suspense` + `force-dynamic` in a Server Component can stack-overflow; read `window.location.search` instead (as `/unlock/success` does).
- `export const dynamic = "force-dynamic"` does nothing in Client Components.

## Getting customers (started Dec 12, 2026)
- State on Dec 12, 2026: no real sales (only Tsega's own Nov 7 test, refunded); nobody else had opened Stripe Checkout; Google showed the site 134 times in 3 weeks with 0 clicks (average position 29). The missing piece is visitors, so the work is direct outreach, not more site changes.
- Outreach kit is in `docs/outreach/`: `README.md` (plan, tracked links, messages to copy), `places.md` (churches, organisations, YouTube channels; researched from public pages, Facebook/Telegram groups could not be searched without login), `flyer.html` (printable; Amharic copied from approved lines only).
- Link labels: `?ref=<label>` on any link is remembered in the browser (`zega.ref`, first one wins, set in `Shell.tsx`) and sent to Stripe as `metadata.ref` on the Checkout Session and payment. `learnzega.com/go` forwards to `/?ref=flyer` (`next.config.js`). `ShareButton.tsx` shares `/?ref=share`.
- `/amharic` (Dec 12, 2026): all 128 questions in Amharic on one public page, for people searching Google in Amharic (Search Console showed Amharic searches like "የአሜሪካ ዋና ከተማ" reaching question pages). It uses approved Amharic only; no new Amharic is written there. Linked from the footer and `/questions`. Each question page also has "More questions on <section>" links and FAQ data for search engines (not on the state-answer questions).
- To see sales: Stripe connector, account "Zega" (not "Fax Just Once"), live mode, read-only.
- The GitHub repo tdinka/zega is **public** (found Dec 12, 2026; earlier notes said private). No secrets are in it or its history. Whether to make it private is Tsega's call.
- Tsega sends outreach himself. Ask before sending anything in his name, naming the exact messages (on Dec 12, 2026 he approved sending six organisation emails from his personal Gmail; that approval covered only those six). The log is at the bottom of `docs/outreach/README.md`.
- The Gmail connector rewrites every link in an email or draft it writes into `https://www.google.com/url?q=...`, which shows a Google "Redirect Notice" page before the site (found Dec 13, 2026; all nine outreach emails have it). For any email with a link, write the draft and have Tsega retype the link and send it himself in Gmail.

## Hosting (Railway, set up Oct 28, 2026)
- Railway project "zega": service `zega` (auto-deploys from GitHub tdinka/zega on every push) + `Postgres`.
- Site: https://learnzega.com (custom domain, DNS on Cloudflare, added Oct 28, 2026). Railway address https://zega-production.up.railway.app still works (port 8080).
- Custom start command (set in Railway, not in the repo): `npx prisma db push --skip-generate && npm start`, so the Purchase table is created/updated on each deploy.
- Variables: DATABASE_URL=${{Postgres.DATABASE_URL}}, APP_URL, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET. ALLOW_SIMULATED_PAYMENTS was removed (Oct 28).
- Stripe: its own account "Zega" (separate from Fax Just Once), **live since Nov 7, 2026**. Activated as an individual, category "Other educational services", statement descriptor LEARNZEGA.COM, Radar Lite, Stripe Tax and Climate off. Live webhook "zega-live" -> https://learnzega.com/api/webhooks/stripe for checkout.session.completed + charge.refunded. Railway STRIPE_SECRET_KEY is a restricted key "railway-zega" ("Full access except sensitive operations"; the app only creates and retrieves Checkout Sessions). A real $19.99 purchase and refund worked end to end Nov 7, 2026 (both webhooks 200).
- The old test-mode webhook "zega-test-site" is still in the Zega account's test mode; harmless.
- A refund marks the code "refunded" so it can't unlock new devices; a browser that's already unlocked stays unlocked (no accounts, no re-check).

## Where we left off (handoff from Claude chat, Oct 28, 2026)
Done: app built; all 191 Amharic lines approved; on GitHub (tdinka/zega; public as of Dec 12, 2026, see "Getting customers"); live on Railway; Stripe connected in test mode (a 4242 test purchase worked end to end); officials re-checked; Terms/Privacy rewritten in plain language.

Next, in order:
1. Domain: decisions are made and in config.ts (Tsega Dinka, Los Angeles; California law; zega.support@gmail.com; name stays Zega). Domain learnzega.com bought on Cloudflare Oct 28, 2026 (registrar and DNS both at Cloudflare). Connected Oct 28: Railway custom domain + Cloudflare DNS (one-click), APP_URL=https://learnzega.com, Stripe test webhook updated. When going live, the live-mode webhook uses the same learnzega.com URL.
2. Phone test: the mock interview on iPhone Safari and Android Chrome (microphone permissions, speech recognition).
3. Stripe go-live: done Nov 7, 2026. Still check Settings → Business → Public details shows support email zega.support@gmail.com and website https://learnzega.com.
4. Get 5–10 real Amharic speakers preparing for the interview to try it; then a launch plan (Facebook/Telegram groups, churches, community organizations).
5. Early January 2027: re-check content/officials.json (new Congress, so the Speaker may change).
6. Google search (planned Nov 20, 2026): step 1 done in code (sitemap.ts, robots.ts, per-page titles via `pageMeta` in src/lib/seo.ts, share image). Tsega still has to add the site to Google Search Console (docs/google-search-console.md). Step 2 done in code Nov 21: /questions was already server-rendered; the fix was that approved Amharic now renders before the store loads (Amharic.tsx uses default settings until `ready`; the unlock prompt waits for `ready`), and titles add Amharic only via `approvedAmharic()` in src/lib/seo.ts. `questions.intro`, `seo.title` and `nav.home` in content/ui.json were approved by Tsega Dec 2, 2026. Step 3 done in code Nov 21: src/app/questions/[n]/page.tsx (128 static pages, approved Amharic for all 128 by Tsega's decision; the app itself still locks Amharic past Q15). Search Console set up Nov 21, 2026: Domain property learnzega.com, owned by Tsega's personal Gmail (verified through Cloudflare DNS; don't delete the google-site-verification TXT record). Sitemap submitted; indexing requested for / and /questions (both already "on Google"). Next: outreach for links; check Search Console Performance after ~4 weeks (late Dec 2026).

Note: node_modules isn't installed on this Mac yet. Run `npm install` before `npm run dev`. Local dev needs a .env (copy .env.example). DATABASE_URL can be the Railway Postgres public URL, or leave Stripe empty for simulated unlocks.

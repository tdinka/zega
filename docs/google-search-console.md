# Getting learnzega.com onto Google (step 1)

**Done Nov 21, 2026:** learnzega.com is in Search Console under your personal Gmail, verified through Cloudflare.
The sitemap is submitted, and Google was asked to re-read the home and All questions pages.
Keep the `google-site-verification` TXT record in Cloudflare DNS; deleting it removes your access.
The steps below are kept for reference.

Google doesn't list learnzega.com yet. The site now has what Google needs (a sitemap, a title and
description for each page, a share picture). What's left is telling Google the site exists, which
needs your Google account, so only you can do it. About 15 minutes.

## Before you start
1. Push the changes in GitHub Desktop (see "What changed" below) and wait about 3 minutes for Railway.
2. Check these two addresses open in your browser:
   - https://learnzega.com/sitemap.xml (a list of 8 addresses)
   - https://learnzega.com/robots.txt (Cloudflare's notes at the top, then `Sitemap: https://learnzega.com/sitemap.xml` near the bottom)

## Google Search Console
1. Go to https://search.google.com/search-console and sign in with the Google account you want to own the site
   (zega.support@gmail.com is a good choice, so it stays with the business).
2. Choose **Domain** (the left box), type `learnzega.com`, and click **Continue**.
3. Google shows a "Verify domain ownership" box. It usually offers **Start verification** for Cloudflare:
   click it, sign in to Cloudflare, and approve. That adds one TXT record to your DNS for you.
   - If it only shows a TXT record (text starting with `google-site-verification=`): copy it, open Cloudflare →
     learnzega.com → **DNS** → **Records** → **Add record**, Type **TXT**, Name `@`, Content = the copied text, Save.
     Back in Google, click **Verify**. If it says not found, wait 10 minutes and try again.
   - This record only proves you own the domain. It doesn't change how the site works.
4. Once verified, click **Sitemaps** in the left menu, type `sitemap.xml` in the box, and click **Submit**.
   Status should say "Success" (it can say "Couldn't fetch" for the first hour; check again later).
5. Click **URL inspection** at the top, paste `https://learnzega.com`, then **Request indexing**.
   Do the same for `https://learnzega.com/questions` and `https://learnzega.com/practice`.

That's it. Google usually lists a new site within a few days to two weeks. Search `site:learnzega.com`
on Google to see which pages are in.

## Bing (optional, 5 minutes)
Bing also feeds DuckDuckGo and ChatGPT search. Go to https://www.bing.com/webmasters, sign in, and choose
**Import from Google Search Console**. It copies everything over.

## What to look at later (in about 4 weeks)
In Search Console → **Performance**: which searches show Zega, how many people clicked, and which pages.
Tell Claude what you see; that decides what step 2 and 3 should focus on.

## What changed in the code (for the GitHub Desktop diff)
- `src/app/sitemap.ts`: the list of pages for Google (learnzega.com/sitemap.xml). Progress and payment pages are left out.
- `src/app/robots.ts`: tells search engines where the sitemap is and to skip private pages (progress, payment success, the review screen).
- `src/lib/seo.ts` and new `layout.tsx` files in study, questions, start, unlock, progress, unlock/success: each page now has
  its own title and description, for example "Free practice test: 2025 U.S. citizenship civics test | Zega".
  Before, every page had the same title.
- Each page also names learnzega.com as its address, so the Railway address doesn't count as a second copy of the site.
- `src/app/opengraph-image.tsx`: the picture shown when a learnzega.com link is shared on Facebook, Telegram or WhatsApp
  (English only).
- `src/lib/config.ts`: `SITE_URL = "https://learnzega.com"`.
- Nothing about the questions, answers, Amharic, prices or payments changed.

## Step 2 (Nov 21, 2026)
Correction: the 128 questions and answers were already in the page Google reads (my first check was wrong).
What was missing was the Amharic: it only appeared after the page finished loading in the browser, so Google
saw none of it. Now approved Amharic is in the page from the start:
- Home page: the Amharic headline and text.
- All questions page: the Amharic title, plus the Amharic questions and explanations for Q1–15 (the free ones).
  Q16–128 stay for paying learners, as before.
- The All questions page title in Google now includes "ሁሉም 128 የሲቪክስ ጥያቄዎች" (approved Oct 28).
- Two new Amharic lines wait for your review (questions-for-tsega.md, item 7). They go live once you approve them.

## Step 3 (Nov 21, 2026)
Every question now has its own page: learnzega.com/questions/1 to learnzega.com/questions/128.
- Each page shows the official question and answers (unchanged), the Amharic question and explanation
  (all 128, your decision), links to flashcards and the practice test, and links to the previous and next question.
- Google sees a title like "What is the supreme law of the land? · የአገሪቱ የበላይ ሕግ ምንድን ነው? | Zega", so someone
  searching the question in English or Amharic can land right on it.
- The All questions list links to each page ("Open question 2 on its own page"), and the sitemap now lists 136 addresses.
- New file: `src/app/questions/[n]/page.tsx`. Changed: `src/app/questions/page.tsx` (the link), `src/app/sitemap.ts`.
- Inside the app nothing changed: flashcards and the All questions list still show Amharic past Q15 only after unlocking.

Learners won't notice anything different. Someone who turned Amharic off might see it for a split second while the page loads.

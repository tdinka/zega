# Tests

Run `npm test` (about 2 seconds). GitHub runs the same tests on every push and pull request
(`.github/workflows/tests.yml`); a red X next to a commit means something broke.

The tests never touch the real database or Stripe. `tests/fakes.ts` stands in for both.

## What's covered (35 tests, Dec 14, 2026)

| Area | File | What it guarantees |
|---|---|---|
| Unlock codes | `tests/unlock-codes.test.ts` | Format, no look-alike letters, no repeats, forgiving typing |
| Checkout | `tests/checkout.test.ts` | Exactly $19.99 once; live site never gives free codes when Stripe keys are missing; the code on the receipt matches the database; ref labels are cleaned; Stripe or database outages show an error and never send a buyer to a checkout we can't honor |
| Webhook | `tests/verify-and-webhook.test.ts` | Bad signatures rejected; paid checkouts unlock; unpaid ones don't; duplicate events are harmless; refunds turn codes off; a late payment event never revives a refunded code |
| Verify | same file | Instant unlock after checkout; "still confirming" state; paid codes accepted however typed; pending, refunded and unknown codes rejected |
| Test rules | `tests/test-rules.test.ts` | 20 asked / 12 to pass / stop at 9 wrong; 65/20 rules; no repeated questions; grading of parentheses, echoes, self-corrections and speech alternatives |

Checked by breaking the code on purpose: removing the "only pending purchases" guard in
`markPaid`, or changing the pass mark, makes tests fail.

## Decisions for Tsega (not bugs, but worth choosing on purpose)

1. **Partial refunds.** Stripe sends `charge.refunded` for partial refunds too, and today any refund
   turns the code off. Fine if you only ever refund in full.
2. **Unlock lives in the browser.** A refunded code stops working on new devices, but a browser that's
   already unlocked stays unlocked, and someone who edits their browser storage could unlock without
   paying. At $19.99 with no accounts this is a reasonable trade-off; just know it's there.

## Next tests to add

- Fax Just Once: the fax lifecycle (`src/lib/lifecycle.ts`): paid → sending → delivered, failed → refunded
  exactly once, retry once on busy/no-answer, duplicate webhooks harmless, documents deleted after
  delivery or final failure.
- Zega: `checkAnswer` edge cases from real learner answers (add each surprising answer as a test).
- Each new bug: write the failing test first, then fix it.

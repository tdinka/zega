import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { db, post, reset, stripeState, type Row } from "./fakes";
import { POST as verify } from "@/app/api/unlock/verify/route";
import { POST as webhook } from "@/app/api/webhooks/stripe/route";

const pending = (over: Partial<Row> = {}): Row => ({
  id: "1", code: "ZEGA-AB23-CD45", status: "pending", email: null, stripeSessionId: "cs_1",
  paymentIntent: null, amountCents: 1999, paidAt: null, ...over,
});
const completed = (payment_status = "paid") => ({
  type: "checkout.session.completed",
  data: { object: { id: "cs_1", payment_status, payment_intent: "pi_1", customer_details: { email: "a@b.com" } } },
});
const refunded = { type: "charge.refunded", data: { object: { payment_intent: "pi_1" } } };
const signed = (event: unknown) => { stripeState.constructEvent.mockReturnValue(event); return post("raw", { "stripe-signature": "sig" }); };

beforeEach(() => { reset(); vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_fake"); vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_fake"); });
afterEach(() => vi.unstubAllEnvs());

describe("Stripe webhook", () => {
  it("refuses to run without a webhook secret", async () => {
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "");
    expect((await webhook(post("raw"))).status).toBe(500);
  });

  it("rejects events with a bad signature and changes nothing", async () => {
    db.rows.push(pending());
    stripeState.constructEvent.mockImplementation(() => { throw new Error("bad sig"); });
    expect((await webhook(post("raw"))).status).toBe(400);
    expect(db.rows[0].status).toBe("pending");
  });

  it("marks a purchase paid and keeps the buyer's email and payment", async () => {
    db.rows.push(pending());
    expect((await webhook(signed(completed()))).status).toBe(200);
    expect(db.rows[0]).toMatchObject({ status: "paid", paymentIntent: "pi_1", email: "a@b.com" });
    expect(db.rows[0].paidAt).toBeInstanceOf(Date);
  });

  it("does not unlock a checkout that finished without payment", async () => {
    db.rows.push(pending());
    await webhook(signed(completed("unpaid")));
    expect(db.rows[0].status).toBe("pending");
  });

  it("is safe when Stripe sends the same event twice", async () => {
    db.rows.push(pending());
    await webhook(signed(completed()));
    const firstPaidAt = db.rows[0].paidAt;
    await new Promise((r) => setTimeout(r, 5));
    await webhook(signed(completed()));
    expect(db.rows[0].paidAt).toBe(firstPaidAt);
  });

  it("turns off a code when its payment is refunded", async () => {
    db.rows.push(pending({ status: "paid", paymentIntent: "pi_1" }));
    await webhook(signed(refunded));
    expect(db.rows[0].status).toBe("refunded");
  });

  it("never re-activates a refunded code if a late payment event arrives", async () => {
    db.rows.push(pending({ status: "refunded", paymentIntent: "pi_1" }));
    await webhook(signed(completed()));
    expect(db.rows[0].status).toBe("refunded");
  });
});

describe("unlock verify", () => {
  it("unlocks right after Stripe checkout, without waiting for the webhook", async () => {
    db.rows.push(pending());
    stripeState.retrieveSession.mockResolvedValue({ id: "cs_1", payment_status: "paid", payment_intent: "pi_1", customer_details: { email: "a@b.com" } });
    const res = await verify(post({ sessionId: "cs_1" }));
    expect(await res.json()).toEqual({ ok: true, code: "ZEGA-AB23-CD45" });
    expect(db.rows[0].status).toBe("paid");
  });

  it("asks the buyer to wait while payment is still confirming", async () => {
    db.rows.push(pending());
    stripeState.retrieveSession.mockResolvedValue({ id: "cs_1", payment_status: "unpaid", payment_intent: null });
    expect((await verify(post({ sessionId: "cs_1" }))).status).toBe(202);
  });

  it("handles an unknown checkout", async () => {
    stripeState.retrieveSession.mockRejectedValue(new Error("No such checkout session"));
    expect((await verify(post({ sessionId: "cs_nope" }))).status).toBe(400);
  });

  it("accepts a paid code however it's typed", async () => {
    db.rows.push(pending({ status: "paid" }));
    expect(await (await verify(post({ code: "zega ab23 cd45" }))).json()).toEqual({ ok: true, code: "ZEGA-AB23-CD45" });
  });

  it.each(["pending", "refunded"])("rejects a %s code", async (status) => {
    db.rows.push(pending({ status }));
    expect((await verify(post({ code: "ZEGA-AB23-CD45" }))).status).toBe(404);
  });

  it("rejects a code that was never sold, and malformed input", async () => {
    expect((await verify(post({ code: "ZEGA-ZZZZ-ZZZZ" }))).status).toBe(404);
    expect((await verify(post({ code: "hello" }))).status).toBe(400);
  });
});

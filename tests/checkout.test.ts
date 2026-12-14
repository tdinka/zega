import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { db, post, reset, stripeState } from "./fakes";
import { POST as checkout } from "@/app/api/unlock/checkout/route";

beforeEach(() => { reset(); vi.stubEnv("APP_URL", "https://learnzega.com"); });
afterEach(() => vi.unstubAllEnvs());

describe("checkout without Stripe keys", () => {
  it("refuses on the live site instead of handing out free codes", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    const res = await checkout(post({}));
    expect(res.status).toBe(503);
    expect(db.rows).toHaveLength(0);
  });

  it("simulates a paid purchase on a developer's computer", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    const res = await checkout(post({}));
    const body = await res.json();
    expect(body.url).toContain("simulated=1");
    expect(db.rows[0]).toMatchObject({ status: "paid", amountCents: 0 });
  });
});

describe("checkout with Stripe", () => {
  beforeEach(() => vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_fake"));

  it("charges $19.99 once and records a pending purchase", async () => {
    stripeState.createSession.mockResolvedValue({ id: "cs_1", url: "https://checkout.stripe.com/cs_1" });
    const res = await checkout(post({ ref: "telegram" }));
    expect((await res.json()).url).toBe("https://checkout.stripe.com/cs_1");

    const args = stripeState.createSession.mock.calls[0][0];
    expect(args.mode).toBe("payment");
    expect(args.line_items).toHaveLength(1);
    expect(args.line_items[0].price_data.unit_amount).toBe(1999);
    expect(args.line_items[0].quantity).toBe(1);

    expect(db.rows).toHaveLength(1);
    expect(db.rows[0]).toMatchObject({ status: "pending", stripeSessionId: "cs_1", amountCents: 1999 });
    // The code on the Stripe receipt is the code saved in the database.
    expect(args.metadata.code).toBe(db.rows[0].code);
    expect(args.payment_intent_data.description).toContain(db.rows[0].code);
  });

  it("cleans the ref label before sending it to Stripe", async () => {
    stripeState.createSession.mockResolvedValue({ id: "cs_2", url: "u" });
    await checkout(post({ ref: "Church<script>!! Flyer_2" }));
    expect(stripeState.createSession.mock.calls[0][0].metadata.ref).toBe("churchscriptflyer_2");
  });

  it("leaves out the ref when there isn't one", async () => {
    stripeState.createSession.mockResolvedValue({ id: "cs_3", url: "u" });
    await checkout(post("not json"));
    expect(stripeState.createSession.mock.calls[0][0].metadata).not.toHaveProperty("ref");
  });

  it("returns a friendly error and saves nothing when Stripe is down", async () => {
    stripeState.createSession.mockRejectedValue(new Error("stripe down"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await checkout(post({}));
    expect(res.status).toBe(500);
    expect(db.rows).toHaveLength(0);
  });

  it("never sends a buyer to Stripe when their purchase couldn't be saved", async () => {
    stripeState.createSession.mockResolvedValue({ id: "cs_4", url: "https://checkout.stripe.com/cs_4" });
    db.failNextCreate = true;
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await checkout(post({}));
    expect(res.status).toBe(500);
    expect((await res.json()).url).toBeUndefined();
  });
});

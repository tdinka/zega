// In-memory stand-ins for the database and Stripe, so payment code can be tested
// without a real database, real Stripe keys or the internet.
import { vi } from "vitest";

export type Row = {
  id: string; code: string; status: string; email: string | null; stripeSessionId: string | null;
  paymentIntent: string | null; amountCents: number; paidAt: Date | null;
};

export const db = { rows: [] as Row[], failNextCreate: false };

const matches = (r: Row, where: Record<string, unknown>) =>
  Object.entries(where).every(([k, v]) => (r as Record<string, unknown>)[k] === v);

export const fakePrisma = {
  purchase: {
    create: vi.fn(async ({ data }: { data: Partial<Row> }) => {
      if (db.failNextCreate) { db.failNextCreate = false; throw new Error("database unavailable"); }
      const row: Row = { id: String(db.rows.length + 1), status: "pending", email: null, stripeSessionId: null,
        paymentIntent: null, paidAt: null, amountCents: 0, code: "", ...data } as Row;
      db.rows.push(row);
      return row;
    }),
    findUnique: vi.fn(async ({ where }: { where: Record<string, unknown> }) => db.rows.find((r) => matches(r, where)) ?? null),
    updateMany: vi.fn(async ({ where, data }: { where: Record<string, unknown>; data: Partial<Row> }) => {
      const hit = db.rows.filter((r) => matches(r, where));
      hit.forEach((r) => Object.assign(r, data));
      return { count: hit.length };
    }),
  },
};

export const stripeState = {
  createSession: vi.fn(),
  retrieveSession: vi.fn(),
  // Returns the event, or throws like Stripe does when the signature is wrong.
  constructEvent: vi.fn(),
};

export class FakeStripe {
  checkout = { sessions: { create: stripeState.createSession, retrieve: stripeState.retrieveSession } };
  webhooks = { constructEvent: stripeState.constructEvent };
}

export function reset() {
  db.rows = [];
  db.failNextCreate = false;
  Object.values(stripeState).forEach((f) => f.mockReset());
  Object.values(fakePrisma.purchase).forEach((f) => f.mockClear());
}

export const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("http://test.local/api", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body), headers });

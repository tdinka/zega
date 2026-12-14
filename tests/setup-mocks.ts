import { vi } from "vitest";
vi.mock("@prisma/client", async () => {
  const { fakePrisma } = await import("./fakes");
  return { PrismaClient: class { constructor() { return fakePrisma; } } };
});
vi.mock("stripe", async () => {
  const { FakeStripe } = await import("./fakes");
  return { default: FakeStripe };
});


import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

const { rpcMock } = vi.hoisted(() => ({
  rpcMock: vi.fn(),
}));

vi.mock("@/lib/supabase-admin", () => ({
  supabaseAdmin: {
    rpc: rpcMock,
  },
}));

import { checkRateLimit } from "./rate-limit";

describe("checkRateLimit", () => {
  beforeEach(() => {
    rpcMock.mockReset();
  });

  it("allows the first five requests", async () => {
    let count = 0;

    rpcMock.mockImplementation(async () => {
      count++;

      return {
        data: [
          {
            allowed: true,
            remaining: 5 - count,
          },
        ],
        error: null,
      };
    });

    const id = "test-user-1";

    for (let i = 0; i < 5; i++) {
      const result = await checkRateLimit(id);
      expect(result.allowed).toBe(true);
    }
  });

  it("blocks the sixth request", async () => {
    let count = 0;

    rpcMock.mockImplementation(async () => {
      count++;

      return {
        data: [
          {
            allowed: count <= 5,
            remaining: Math.max(5 - count, 0),
          },
        ],
        error: null,
      };
    });

    const id = "test-user-2";

    for (let i = 0; i < 5; i++) {
      await checkRateLimit(id);
    }

    const result = await checkRateLimit(id);

    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it("tracks different users separately", async () => {
    const counts = new Map<string, number>();

    rpcMock.mockImplementation(
      async (_functionName, args) => {
        const id = args.p_identifier;
        const count = (counts.get(id) ?? 0) + 1;

        counts.set(id, count);

        return {
          data: [
            {
              allowed: count <= 5,
              remaining: Math.max(5 - count, 0),
            },
          ],
          error: null,
        };
      }
    );

    const userA = "test-user-3";
    const userB = "test-user-4";

    for (let i = 0; i < 5; i++) {
      await checkRateLimit(userA);
    }

    const resultA = await checkRateLimit(userA);
    const resultB = await checkRateLimit(userB);

    expect(resultA.allowed).toBe(false);
    expect(resultB.allowed).toBe(true);
  });

  it("rejects missing identifiers", async () => {
    await expect(checkRateLimit("")).rejects.toThrow(
      "A valid rate-limit identifier is required."
    );
  });

  it("fails closed when Supabase returns an error", async () => {
    rpcMock.mockResolvedValue({
      data: null,
      error: { message: "Database unavailable" },
    });

    await expect(
      checkRateLimit("test-user-5")
    ).rejects.toThrow("Unable to verify rate limit.");
  });
});

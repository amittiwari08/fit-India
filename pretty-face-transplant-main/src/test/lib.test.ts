import { afterEach, describe, expect, it, vi } from "vitest";
import { api, SESSION_ENDED } from "@/lib/api";
import { localDayKey } from "@/lib/date";
import { recommendTargets } from "@/lib/targets";
import { formatClock, poseSeconds } from "@/lib/yoga";
import { yogaSessions } from "@/data/wellness";

afterEach(() => vi.unstubAllGlobals());

describe("recommendTargets", () => {
  it("adjusts for goal and gender", () => {
    expect(recommendTargets(28, "maintain", "male").intake).toBe(2350);
    expect(recommendTargets(28, "lose", "female").intake).toBe(1750);
    expect(recommendTargets(28, "gain").intake).toBe(2650);
  });
  it("has a default when age is missing", () => {
    expect(recommendTargets(undefined, "lose")).toEqual({ intake: 2000, burn: 400 });
  });
});

describe("yoga timer", () => {
  it("adds up to the length shown for every session", () => {
    for (const session of yogaSessions) {
      const seconds = session.poses.reduce((sum, pose) => sum + poseSeconds(pose), 0);
      expect(seconds, session.title).toBe(session.totalMin * 60);
    }
  });
  it("formats the clock", () => expect(formatClock(65)).toBe("1:05"));
});

it("uses the local day, not the UTC day", () => {
  expect(localDayKey(new Date(2026, 0, 5, 0, 30))).toBe("2026-01-05");
});

describe("api", () => {
  it("shows the server's message and reports an ended session", async () => {
    const ended = vi.fn();
    window.addEventListener(SESSION_ENDED, ended, { once: true });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: "Please sign in" }), { status: 401 })),
    );
    await expect(api.foods.list()).rejects.toThrow("Please sign in");
    expect(ended).toHaveBeenCalledOnce();
  });
  it("explains when the server is unreachable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(api.me.get()).rejects.toThrow("Can't reach the server");
  });
});

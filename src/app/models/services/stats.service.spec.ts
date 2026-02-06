import { SAMPLE_CHAR_ALEX } from "../data/sample-characters";
import { applyStatDelta } from "./stats.service";

describe("stats service", () => {
  it("clamps stats between 0 and 100", () => {
    const c = JSON.parse(JSON.stringify(SAMPLE_CHAR_ALEX));
    applyStatDelta(c, "health", 50);
    expect(c.stats.health).toBeLessThanOrEqual(100);
    applyStatDelta(c, "health", -200);
    expect(c.stats.health).toBeGreaterThanOrEqual(0);
  });

  it("finances allow large numbers but not negative", () => {
    const c = JSON.parse(JSON.stringify(SAMPLE_CHAR_ALEX));
    applyStatDelta(c, "finances", -2000);
    expect(c.stats.finances).toBeGreaterThanOrEqual(0);
  });
});

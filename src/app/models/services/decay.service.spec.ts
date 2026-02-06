import { SAMPLE_CHAR_ALEX } from "../data/sample-characters";
import { applySkillDecay } from "./decay.service";

describe("decay service", () => {
  it("reduces xp after inactivity", () => {
    const c = JSON.parse(JSON.stringify(SAMPLE_CHAR_ALEX));
    c.skills.programming = {
      key: "programming",
      xp: 500,
      level: 6,
      lastPracticed: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
    };
    const changes = applySkillDecay(c, new Date());
    // should have some xp lost
    const after = c.skills.programming.xp;
    expect(after).toBeLessThan(500);
    expect(changes.length).toBeGreaterThan(0);
  });
});

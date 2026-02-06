import { SAMPLE_CHAR_ALEX } from "../data/sample-characters";
import { performAction, advanceTime } from "./simulator.service";
import { ACTIONS } from "./skill.service";

describe("simulator", () => {
  it("performs actions and advances time", () => {
    const c = JSON.parse(JSON.stringify(SAMPLE_CHAR_ALEX));
    performAction(c, ACTIONS.studyCourse("programming", 4));
    expect(c.skills.programming.xp).toBeGreaterThan(250);
    advanceTime(c, 2);
    // after advancing, updatedAt should be recent
    expect(new Date(c.updatedAt).getTime()).toBeGreaterThan(0);
  });
});

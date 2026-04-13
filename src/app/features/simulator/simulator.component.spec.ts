import { SAMPLE_CHAR_ALEX } from '../../models/data/sample-characters';

describe('SimulatorComponent (smoke)', () => {
  it('sample character exists', () => {
    expect(SAMPLE_CHAR_ALEX).toBeDefined();
    expect(SAMPLE_CHAR_ALEX.stats).toBeDefined();
  });
});

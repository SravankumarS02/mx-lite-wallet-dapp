import { useDrwaTokenCheck } from '../useDrwaTokenCheck';

describe('useDrwaTokenCheck', () => {
  it('should detect a regulated token and paused state', () => {
    const result = useDrwaTokenCheck({
      drwa: {
        regulated: true,
        policyId: 'policy-1',
        globalPause: true
      }
    });

    expect(result.isDrwaToken).toBe(true);
    expect(result.isGloballyPaused).toBe(true);
    expect(result.drwaPolicy?.policyId).toBe('policy-1');
  });

  it('should return false flags for a non-regulated token', () => {
    const result = useDrwaTokenCheck(undefined);

    expect(result.isDrwaToken).toBe(false);
    expect(result.isGloballyPaused).toBe(false);
    expect(result.drwaPolicy).toBeUndefined();
  });
});

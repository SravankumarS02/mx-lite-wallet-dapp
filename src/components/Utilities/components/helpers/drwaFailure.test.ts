import { createCustomToast } from 'lib/sdkDapp';
import { showDrwaFailureToast } from './drwaFailure';

jest.mock('lib/sdkDapp', () => ({
  createCustomToast: jest.fn()
}));

describe('showDrwaFailureToast', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a DRWA-specific toast when a denial code is present', () => {
    const created = showDrwaFailureToast(
      'session-1',
      'execution failed: DRWA_KYC_REQUIRED'
    );

    expect(created).toBe(true);
    expect(createCustomToast).toHaveBeenCalledWith(
      expect.objectContaining({
        toastId: 'drwaFailure-session-1',
        title: 'DRWA transfer denied',
        message: 'DRWA_KYC_REQUIRED'
      })
    );
  });

  it('ignores non-DRWA failures', () => {
    const created = showDrwaFailureToast('session-1', 'insufficient funds');

    expect(created).toBe(false);
    expect(createCustomToast).not.toHaveBeenCalled();
  });
});

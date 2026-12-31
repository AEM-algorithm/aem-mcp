import { createToolRegistry } from '../../src/tools/registry';

const PROFILE = {
  name: 'Alex',
  lastName: 'Johnson',
  email: 'alex@example.com',
  defaultCurrency: 'AUD',
  timezone: 'Australia/Sydney',
  country: 'AU',
  appNotification: false,
  taxDetails: { rate: 0, financialYearStartMonth: 7, financialYearStartDay: 1 },
  costTrackingMethod: 'FIFO',
  needs2fa: false,
};

const NOT_FOR_AGENTS = {
  id: 1,
  phone: '+61 400 000 000',
  countryCode: '+61',
  address: '1 Example St',
  publicAddress: '0xabc',
  xversePublicAddress: 'bc1abc',
  nonce: 'login-nonce',
  signature: 'signature',
  personalData: { iv: 'iv', content: 'encrypted' },
  countLoginFailed: 2,
  lastLoginFailedAt: '2026-12-01T00:00:00.000Z',
  masterPassword: false,
  hasPassword: true,
};

function callGetUserProfile(response: unknown): Promise<unknown> {
  const tools = createToolRegistry({ request: jest.fn().mockResolvedValue(response) });
  const tool = tools.find(({ name }) => name === 'get_user_profile');
  return tool!.handler({ session: { userId: 1 }, token: 'test-token' }, {});
}

describe('get_user_profile response fields', () => {
  it('returns the profile and preference fields only, keeping false and zero values', async () => {
    await expect(callGetUserProfile({ ...NOT_FOR_AGENTS, ...PROFILE })).resolves.toEqual(PROFILE);
  });

  it('drops a field the backend adds later', async () => {
    await expect(callGetUserProfile({ ...PROFILE, addedLater: 'x' })).resolves.toEqual(PROFILE);
  });

  it('omits fields the backend did not send', async () => {
    await expect(callGetUserProfile({ email: 'alex@example.com' })).resolves.toEqual({
      email: 'alex@example.com',
    });
  });

  it.each([null, 'unexpected', ['unexpected']])('returns no data for %p', async (response) => {
    await expect(callGetUserProfile(response)).resolves.toEqual({});
  });

  it('leaves the response of other tools unchanged', async () => {
    const response = { items: [{ id: 1 }], total: 1 };
    const tools = createToolRegistry({ request: jest.fn().mockResolvedValue(response) });
    const listWallets = tools.find(({ name }) => name === 'list_wallets');

    await expect(
      listWallets!.handler({ session: { userId: 1 }, token: 'test-token' }, {}),
    ).resolves.toEqual(response);
  });
});

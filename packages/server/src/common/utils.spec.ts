// jest has no `@scspace-depot` alias; utils.ts only needs the enum at call time, not for isHourAligned.
jest.mock('@scspace-depot/enums/organization.enum', () => ({ OrganizationStatusEnum: {} }), { virtual: true });

import { isHourAligned } from './utils';

describe('isHourAligned', () => {
  it('accepts values on the hour', () => {
    expect(isHourAligned(0)).toBe(true);
    expect(isHourAligned(60)).toBe(true);
    expect(isHourAligned(1120770720)).toBe(true);
  });

  it('rejects values with minutes', () => {
    expect(isHourAligned(30)).toBe(false);
    expect(isHourAligned(1120770750)).toBe(false);
    expect(isHourAligned(1120771919)).toBe(false);
  });

  it('rejects non-integer and invalid values', () => {
    expect(isHourAligned(60.5)).toBe(false);
    expect(isHourAligned(NaN)).toBe(false);
    expect(isHourAligned(Infinity)).toBe(false);
  });
});

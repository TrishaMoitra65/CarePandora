import * as v from '../src/lib/validation';

describe('validation rules', () => {
  test('phone needs 10 digits', () => {
    expect(v.phone('9876543210')).toBe('');
    expect(v.phone('123')).not.toBe('');
  });
  test('pincode needs 6 digits', () => {
    expect(v.pincode('700001')).toBe('');
    expect(v.pincode('7000')).not.toBe('');
  });
  test('confirmPassword compares', () => {
    expect(v.confirmPassword('abc123')('abc123')).toBe('');
    expect(v.confirmPassword('abc123')('nope')).not.toBe('');
  });
});

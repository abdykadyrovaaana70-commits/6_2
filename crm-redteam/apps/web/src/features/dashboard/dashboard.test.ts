import { describe, expect, it } from 'vitest';
import { money } from '@/lib/utils';

describe('money', () => {
  it('formats KGS values', () => {
    expect(money(40000)).toContain('40');
  });
});

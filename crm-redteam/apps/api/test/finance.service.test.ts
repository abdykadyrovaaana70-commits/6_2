import { describe, expect, it } from 'vitest';
import { FinanceService } from '../src/finance/finance.service';

describe('FinanceService', () => {
  it('calculates 50/50 split with employee commission safely', () => {
    const service = new FinanceService({} as any, {} as any);
    expect(service.calculate(40000, 50, 5)).toEqual({ ourShare: 20000, partnerShare: 20000, employeeFee: 2000, netProfit: 18000 });
  });
});

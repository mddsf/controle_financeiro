import { Decimal } from 'decimal.js';

// Configure Decimal.js for financial calculations
Decimal.set({
  precision: 20,
  rounding: Decimal.ROUND_HALF_UP,
});

export function toDecimal(value: number | string | Decimal): Decimal {
  return new Decimal(value);
}

export function formatCurrency(value: number | string | Decimal, locale = 'pt-BR', currency = 'BRL'): string {
  const numValue = new Decimal(value).toNumber();
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(numValue);
}

export function add(a: number | string | Decimal, b: number | string | Decimal): Decimal {
  return new Decimal(a).plus(new Decimal(b));
}

export function subtract(a: number | string | Decimal, b: number | string | Decimal): Decimal {
  return new Decimal(a).minus(new Decimal(b));
}

export function multiply(a: number | string | Decimal, b: number | string | Decimal): Decimal {
  return new Decimal(a).times(new Decimal(b));
}

export function divide(a: number | string | Decimal, b: number | string | Decimal): Decimal {
  return new Decimal(a).dividedBy(new Decimal(b));
}

export function round(value: number | string | Decimal, decimalPlaces = 2): Decimal {
  return new Decimal(value).toDecimalPlaces(decimalPlaces);
}

export function isNegative(value: number | string | Decimal): boolean {
  return new Decimal(value).isNegative();
}

export function isPositive(value: number | string | Decimal): boolean {
  return new Decimal(value).isPositive();
}

export function isZero(value: number | string | Decimal): boolean {
  return new Decimal(value).isZero();
}

export function calculateInstallmentInterest(
  totalAmount: number | string | Decimal,
  installmentAmount: number | string | Decimal,
  totalInstallments: number
): { hasInterest: boolean; interestAmount: Decimal; totalWithInterest: Decimal } {
  const total = new Decimal(totalAmount);
  const installment = new Decimal(installmentAmount);
  const expectedInstallment = total.dividedBy(totalInstallments).toDecimalPlaces(2);
  const totalWithInterest = installment.times(totalInstallments);
  const interestAmount = totalWithInterest.minus(total);

  return {
    hasInterest: installment.greaterThan(expectedInstallment),
    interestAmount: interestAmount.isNegative() ? new Decimal(0) : interestAmount.toDecimalPlaces(2),
    totalWithInterest: totalWithInterest.toDecimalPlaces(2),
  };
}

export function calculateInstallmentValue(
  totalAmount: number | string | Decimal,
  totalInstallments: number
): Decimal {
  return new Decimal(totalAmount).dividedBy(totalInstallments).toDecimalPlaces(2);
}

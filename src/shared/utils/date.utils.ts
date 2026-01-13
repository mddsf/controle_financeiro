export function getMonthStartEnd(date: Date): { start: Date; end: Date } {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
  return { start, end };
}

export function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

export function addWeeks(date: Date, weeks: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + weeks * 7);
  return result;
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function getInvoiceReferenceDate(closingDay: number, purchaseDate: Date): Date {
  const purchaseDay = purchaseDate.getDate();
  const purchaseMonth = purchaseDate.getMonth();
  const purchaseYear = purchaseDate.getFullYear();

  // If purchase is made before or on closing day, it goes to current month's invoice
  // If purchase is made after closing day, it goes to next month's invoice
  if (purchaseDay <= closingDay) {
    return new Date(purchaseYear, purchaseMonth, 1);
  } else {
    return new Date(purchaseYear, purchaseMonth + 1, 1);
  }
}

export function getInvoiceClosingDate(referenceDate: Date, closingDay: number): Date {
  return new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    closingDay
  );
}

export function getInvoiceDueDate(referenceDate: Date, dueDay: number): Date {
  // Due date is typically in the month after the reference month
  // For example, if reference is January and closing is on 15th,
  // the due date would be February 5th (if dueDay is 5)
  let dueMonth = referenceDate.getMonth() + 1;
  let dueYear = referenceDate.getFullYear();

  if (dueMonth > 11) {
    dueMonth = 0;
    dueYear += 1;
  }

  return new Date(dueYear, dueMonth, dueDay);
}

export function formatDateBR(date: Date): string {
  return date.toLocaleDateString('pt-BR');
}

export function isToday(date: Date): boolean {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

export function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getDate() === date2.getDate() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getFullYear() === date2.getFullYear()
  );
}

export function getDayOfMonth(): number {
  return new Date().getDate();
}

export function startOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

export function endOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(23, 59, 59, 999);
  return result;
}

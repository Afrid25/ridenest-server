const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// Server UTC te cholte pare, tai Dhaka r aajker date alada kore ber kori ('YYYY-MM-DD').
export function todayInDhaka() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
}

// Shob hishab UTC midnight e kori, tai server er local time zone e din soray na.
function toUtcDate(dateString) {
  return new Date(`${dateString}T00:00:00Z`);
}

// "2026-02-30" er moto fake date ke dhorte: Date baniye abar string kore mile kina dekhi.
export function isRealDate(dateString) {
  const date = toUtcDate(dateString);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === dateString;
}

export function addDays(dateString, count) {
  return new Date(toUtcDate(dateString).getTime() + count * ONE_DAY_MS).toISOString().slice(0, 10);
}

// Dui din-i gone: 24 theke 26 Dec = 3 din.
export function countDays(startDate, endDate) {
  return Math.round((toUtcDate(endDate) - toUtcDate(startDate)) / ONE_DAY_MS) + 1;
}

// ['2026-12-24', '2026-12-25', ...]. Prottek din er jonno ekta bookedDay record hoy.
export function listDays(startDate, endDate) {
  return Array.from({ length: countDays(startDate, endDate) }, (_, i) => addDays(startDate, i));
}

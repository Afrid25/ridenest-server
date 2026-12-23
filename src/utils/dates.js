// Server UTC te cholte pare, tai Dhaka r aajker date alada kore ber kori ('YYYY-MM-DD').
export function todayInDhaka() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
}

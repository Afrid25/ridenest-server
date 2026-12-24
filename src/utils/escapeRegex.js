// Search e "(" ba ".*" thakle regex bhenge jay, tai special character gulo escape kori.
export function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

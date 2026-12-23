# Search, Filter, Sort, Pagination

Example: `GET /api/vehicles?search=toyota&category=car&minPrice=1000&maxPrice=5000&sort=price_asc&page=2`

"Server-side" means MongoDB does the work and the browser receives one page. Downloading everything and filtering in React does not meet the brief.

## Server

```js
const sorts = {
  latest: { createdAt: -1, _id: -1 },
  price_asc: { pricePerDay: 1, _id: 1 },
  price_desc: { pricePerDay: -1, _id: -1 },
};

const filter = { status: 'published' };
if (category) filter.category = category;
if (minPrice !== undefined) filter.pricePerDay = { ...filter.pricePerDay, $gte: minPrice };
if (maxPrice !== undefined) filter.pricePerDay = { ...filter.pricePerDay, $lte: maxPrice };
if (search) {
  const safe = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = { $regex: safe, $options: 'i' };
  filter.$or = [{ title: match }, { brand: match }, { location: match }];
}

const [items, total] = await Promise.all([
  Vehicle.find(filter).sort(sorts[sort]).skip((page - 1) * limit).limit(limit).lean(),
  Vehicle.countDocuments(filter),
]);
```

## Why each detail

| Detail | Reason |
|---|---|
| Zod validates the query first | Query values are strings; Zod converts numbers and refuses objects |
| Search text is escaped | `.*` or `(` has meaning in regex and could break or slow the query |
| Sort comes from a fixed list | Users cannot sort by any field they like |
| `_id` as second sort | Equal prices keep a stable order, so no item repeats on the next page |
| `limit` is at most 24 | Nobody can request a million records |
| `Promise.all` | The two queries run together |

Default: `sort=latest`, `page=1`, `limit=12`. If `minPrice > maxPrice`, answer 400.

## Client

- The **URL** holds the filters (`useSearchParams`). Reload, back button and shared links then work.
- Wait about 400 ms after typing before searching (debounce).
- Any filter change resets `page` to 1.
- `useSearchParams` needs a `<Suspense>` boundary in the page, or the production build fails.
- Empty result: "No vehicles match" with a "Clear filters" button.

## বুঝে নিন

লাইব্রেরিতে সব বই বাসায় এনে খোঁজার বদলে লাইব্রেরিয়ানকে বলা: "এই বিষয়ের বই, দামের ক্রমে, ১২টা দিন।"

- `skip` কীভাবে হিসাব হয়? Page 3, limit 12 হলে কত?
- `countDocuments` কেন লাগে?
- Filter state React-এ না রেখে URL-এ কেন?

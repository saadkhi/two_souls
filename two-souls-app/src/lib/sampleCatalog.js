import { SAMPLE_PRODUCTS, SAMPLE_REVIEWS } from '@/lib/defaults';

// When the store API is unreachable (no database yet, or an outage) the shop
// still shows the bundled starter catalogue instead of an empty or stuck page.
// A database that answers with no rows is respected: this is for failures only.

export const isServiceFailure = (error) => !error?.status || error.status >= 500;

const matches = (value, expected) => {
  if (expected && typeof expected === 'object' && '$regex' in expected) {
    return new RegExp(expected.$regex, expected.$options || '').test(String(value ?? ''));
  }
  return value === expected;
};

export function sampleProducts(query = {}, { limit = 200 } = {}) {
  return SAMPLE_PRODUCTS
    .filter((product) => Object.entries(query).every(([key, expected]) => matches(product[key], expected)))
    .slice(0, limit);
}

export function sampleReviews(product) {
  if (!product) return [];
  return SAMPLE_REVIEWS.filter((review) => review.status === 'approved'
    && (review.productId === product.id || review.productName === product.name));
}

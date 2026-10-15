import { useCallback, useEffect, useState } from "react";

// Reviews are saved in the browser (localStorage) for now.
// When you add a backend, only this file needs to change.
const STORAGE_KEY = "infinityline_reviews";

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function writeAll(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // storage unavailable: review stays only for this page view
  }
}

// Combines the starting numbers in products.js (ratingBreakdown)
// with the reviews users have written, and works out the average.
export function computeStats(product, reviews) {
  const base = product?.ratingBreakdown || {};
  const breakdown = {};
  let total = 0;
  let sum = 0;

  for (const star of [1, 2, 3, 4, 5]) {
    const count =
      (Number(base[star]) || 0) +
      reviews.filter((review) => review.stars === star).length;

    breakdown[star] = count;
    total += count;
    sum += count * star;
  }

  return {
    rating: total ? sum / total : 0,
    reviewCount: total,
    breakdown,
  };
}
// For product cards (no hook needed): rating of one product.
// Uses the same numbers as the product page.
export function getProductStats(product) {
  const reviews = readAll()[product?.id] || [];
  return computeStats(product, reviews);
}
export function useProductReviews(product) {
  const productId = product?.id;

  const [reviews, setReviews] = useState(() =>
    productId == null ? [] : readAll()[productId] || [],
  );

  // Reload when the user opens a different product
  useEffect(() => {
    setReviews(productId == null ? [] : readAll()[productId] || []);
  }, [productId]);

  // One review per user per product: saving again replaces the old one
  const saveReview = useCallback(
    (review) => {
      if (productId == null) return;

      const all = readAll();
      const others = (all[productId] || []).filter(
        (item) => item.userKey !== review.userKey,
      );

      const next = [
        { ...review, id: Date.now(), date: new Date().toISOString() },
        ...others,
      ];

      all[productId] = next;
      writeAll(all);
      setReviews(next);
    },
    [productId],
  );

  return { reviews, saveReview, stats: computeStats(product, reviews) };
}
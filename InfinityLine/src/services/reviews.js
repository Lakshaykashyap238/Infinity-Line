
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { getAuthToken } from "../utils/auth";
import { useAuth } from "../context/AuthContext";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const EMPTY_STATS = {
  rating: 0,
  reviewCount: 0,
  breakdown: {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  },
};

// =====================================
// SHARED PRODUCT RATINGS CACHE
// =====================================

let statsCache = {};
let statsLoaded = false;
let statsPromise = null;

const statsListeners = new Set();

function notifyStatsListeners() {
  statsListeners.forEach((listener) => listener());
}

function subscribeToStats(listener) {
  statsListeners.add(listener);

  return () => {
    statsListeners.delete(listener);
  };
}

// =====================================
// COMMON API RESPONSE HANDLER
// =====================================

async function readResponse(response) {
  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Invalid response from server.");
  }

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Rating request failed.");
  }

  return data;
}

// =====================================
// FETCH ALL PRODUCT RATINGS
// =====================================

export async function refreshProductStats() {
  if (statsPromise) {
    return statsPromise;
  }

  statsPromise = (async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/ratings/stats`
      );

      const data = await readResponse(response);

      statsCache = data.statsByProduct || {};
      statsLoaded = true;

      notifyStatsListeners();

      return statsCache;
    } catch (error) {
      console.error(
        "Loading product rating statistics failed:",
        error
      );

      throw error;
    } finally {
      statsPromise = null;
    }
  })();

  return statsPromise;
}

// =====================================
// GET CACHED PRODUCT STATS
// =====================================

export function getProductStats(product) {
  const productId = product?.id;

  if (productId == null) {
    return EMPTY_STATS;
  }

  return statsCache[String(productId)] || EMPTY_STATS;
}

// =====================================
// SHARED PRODUCT RATING HOOK
// =====================================

export function useProductStats(product) {
  const productId = product?.id;

  const [stats, setStats] = useState(() =>
    getProductStats(product)
  );

  useEffect(() => {
    const updateStats = () => {
      setStats(getProductStats(product));
    };

    const unsubscribe = subscribeToStats(updateStats);

    updateStats();

    if (!statsLoaded) {
      refreshProductStats().catch(() => {
        // Keep default zero-rating state if API fails.
      });
    }

    return unsubscribe;
  }, [productId]);

  return stats;
}

// =====================================
// FETCH PUBLIC PRODUCT REVIEWS
// =====================================

export async function fetchProductReviews(productId) {
  const response = await fetch(
    `${API_BASE_URL}/ratings/${productId}`
  );

  return readResponse(response);
}

// =====================================
// FETCH LOGGED-IN USER'S REVIEW
// =====================================

async function fetchMyReview(productId) {
  const token = getAuthToken();

  if (!token) return null;

  const response = await fetch(
    `${API_BASE_URL}/ratings/${productId}/mine`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await readResponse(response);

  return data.review;
}

// =====================================
// SUBMIT OR UPDATE PRODUCT REVIEW
// =====================================

async function submitProductReview(productId, review) {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please login to submit a review.");
  }

  const response = await fetch(
    `${API_BASE_URL}/ratings/${productId}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        stars: review.stars,
        title: review.title || "",
        text: review.text || "",
      }),
    }
  );

  return readResponse(response);
}

// =====================================
// DELETE LOGGED-IN USER'S REVIEW
// =====================================

async function deleteProductReview(productId) {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please login to delete your review.");
  }

  const response = await fetch(
    `${API_BASE_URL}/ratings/${productId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return readResponse(response);
}

// =====================================
// PRODUCT DETAILS RATING HOOK
// =====================================

export function useProductReviews(product) {
  const productId = product?.id;

  const { user } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(true);

  const loadReviews = useCallback(async () => {
    if (productId == null) {
      setReviews([]);
      setStats(EMPTY_STATS);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const [publicData, myReview] = await Promise.all([
        fetchProductReviews(productId),
        fetchMyReview(productId).catch(() => null),
      ]);

      const userKey = user?.email || user?.name || "";

      const formattedReviews = publicData.reviews.map((review) => ({
        ...review,
        userKey:
          myReview && review.id === myReview.id
            ? userKey
            : "",
      }));

      setReviews(formattedReviews);
      setStats(publicData.stats);
    } catch (error) {
      console.error(
        "Loading product reviews failed:",
        error
      );

      setReviews([]);
      setStats(EMPTY_STATS);
    } finally {
      setLoading(false);
    }
  }, [productId, user]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  // =====================================
  // SAVE REVIEW
  // =====================================

  const saveReview = useCallback(
    async (review) => {
      if (productId == null) return;

      await submitProductReview(productId, review);

      await loadReviews();

      // Update ratings across all product cards.
      await refreshProductStats();
    },
    [productId, loadReviews]
  );

  // =====================================
  // DELETE REVIEW
  // =====================================

  const deleteReview = useCallback(async () => {
    if (productId == null) return;

    await deleteProductReview(productId);

    // Refresh product reviews and summary.
    await loadReviews();

    // Update ratings across all product cards.
    await refreshProductStats();
  }, [productId, loadReviews]);

  return {
    reviews,
    saveReview,
    deleteReview,
    stats,
    loading,
    refreshReviews: loadReviews,
  };
}

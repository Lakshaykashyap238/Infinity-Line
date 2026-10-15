/**
 * searchProduct.js
 * ---------------------------------------------------------------------------
 * Client-side product search + autosuggest engine (Amazon-style relevance
 * ranking, typo tolerance, weighted field scoring).
 *
 * The kids section has been removed from the site, so kids products are
 * filtered out of every search/suggestion, and queries that mention kids
 * terms ("kids", "boys", "girls", ...) return nothing.
 *
 * Public API:
 *   - searchProducts(products, query, limit)
 *   - getSearchSuggestions(products, query, limit)
 *   - getNewArrivalProducts(products, limit)
 *   - createSearchIndex(products)
 *   - clearSearchIndexCache(products)
 * ---------------------------------------------------------------------------
 */

// =============================================================================
// CONFIGURATION
// =============================================================================

/** Relative importance of each searchable field. Higher = more influence. */
const FIELD_WEIGHTS = Object.freeze({
  name: 10,
  colors: 8,
  category: 7,
  productType: 7,
  gender: 6,
  brand: 5,
  material: 4,
  fabric: 4,
  pattern: 3,
  fit: 3,
  sleeve: 2,
  collar: 2,
  neck: 2,
  occasion: 2,
  about: 1,
});

/** Score multipliers per match quality tier. */
const MATCH_SCORE = Object.freeze({
  EXACT: 10,
  PREFIX: 7,
  SUBSTRING: 5,
  FUZZY_DISTANCE_1: 4,
  FUZZY_DISTANCE_2: 2,
});

/** Bonus for the whole-name match (on top of per-token scoring). */
const NAME_MATCH_BONUS = Object.freeze({
  EXACT: 100,
  SUBSTRING: 50,
});

/**
 * Words that carry no search meaning on their own ("t-shirt for men" - "for"
 * should never disqualify a product just because it isn't literally present
 * as a token in a field). Filtered out of query tokens before AND-matching.
 */
const STOP_WORDS = new Set([
  "for", "the", "and", "with", "of", "in", "a", "an", "to", "on",
]);

/**
 * A token must be at least this long before prefix/substring scoring kicks in.
 * Single letters (like the "t" in "t shirts") must match a whole word
 * exactly. With a minimum of 1, "t" prefix-matched "tops", "tunic",
 * "trousers" and was substring-matched inside almost every word, so
 * "t shirts" behaved like a plain "shirts" search and showed ladies tops.
 */
const MIN_TOKEN_LENGTH_FOR_SUBSTRING_MATCH = 3;

/** A query must be at least this long before we bother suggesting anything. */
const MIN_QUERY_LENGTH_FOR_SUGGESTIONS = 1;

/** Hard cap so a single pathological query can't blow up search time. */
const MAX_QUERY_TOKENS = 12;

/**
 * "New arrivals" / "latest collection" is a browse intent, not a keyword
 * search. We detect this intent separately and route it to
 * getNewArrivalProducts() instead.
 *
 * This config is intentionally exported (not frozen) so callers can adapt
 * it to their actual product schema without editing this file.
 */
export const NEW_ARRIVAL_CONFIG = {
  /** Query is treated as a "new arrivals" request if, after removing stop
   *  words, every remaining token is one of these signal words AND at
   *  least one NEW word is present. This keeps "new red shirt" (a normal
   *  product search) from being hijacked. */
  newSignalWords: ["new", "newest", "latest", "recent", "recently", "fresh"],
  arrivalSignalWords: [
    "arrival", "arrivals", "collection", "collections",
    "launch", "launched", "drop", "drops", "in", "stock", "stocks",
  ],

  /** Whole phrases matched as-is (after normalization). */
  explicitPhrases: ["whats new", "new in", "just in", "just dropped", "just landed"],

  /** Boolean flags on the product object that mark it as a new arrival. */
  flagFields: ["isNewArrival", "isNew", "newArrival"],

  /** Tag values (inside product.tags[]) that mark a new arrival. */
  flagTags: ["new arrival", "new arrivals", "new", "latest", "latest collection"],

  /** Category values that mark a new-arrivals category. */
  flagCategories: ["new arrivals", "new arrival", "latest collection", "latest collections", "new collection"],

  /** Date fields (first one found is used) for recency sorting/windowing. */
  dateFields: ["createdAt", "dateAdded", "addedOn", "releaseDate", "launchDate", "publishedAt"],

  /** When falling back to date-based detection, only products added within
   *  this many days count as "new". Set to Infinity to disable the window. */
  windowDays: 30,
};

// =============================================================================
// TEXT NORMALIZATION
// =============================================================================

/**
 * Lowercases, strips accents/diacritics, strips punctuation, collapses
 * whitespace. Safe against null/undefined/number input.
 * @param {unknown} value
 * @returns {string}
 */
const normalize = (value) => {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    // Strip apostrophes (straight + curly) so "men's" -> "mens" stays a
    // single token instead of splitting into "men" + "s".
    .replace(/['\u2019]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    // "T-Shirt" / "t shirt" / "tee" all become ONE word, "tshirt", so a
    // T-shirt is never mistaken for a plain "shirt" (and vice versa).
    .replace(/\bt shirt(s?)\b/g, "tshirt$1")
    .replace(/\btee(s?)\b/g, "tshirt$1")
    .trim();
};

/**
 * Collapses 3+ repeated letters down to one, so casual typing like
 * "shirtssss" or "ladiessss" still matches "shirts" / "ladies".
 * @param {unknown} value
 * @returns {string}
 */
const normalizeSearchQuery = (value) => {
  return normalize(value).replace(/(.)\1{2,}/g, "$1");
};

/**
 * Splits a normalized string into words, dropping empties.
 * @param {string} value
 * @returns {string[]}
 */
const tokenize = (value) => {
  return value ? value.split(" ").filter(Boolean) : [];
};

/**
 * Tokenizes a raw (possibly un-normalized) query and removes stop words.
 * If removing stop words would leave nothing, the original tokens are kept.
 * @param {string} rawQuery
 * @returns {string[]}
 */
const getQueryTokens = (rawQuery) => {
  const allTokens = tokenize(normalizeSearchQuery(rawQuery)).slice(
    0,
    MAX_QUERY_TOKENS,
  );
  const meaningful = allTokens.filter((token) => !STOP_WORDS.has(token));
  return meaningful.length > 0 ? meaningful : allTokens;
};

// =============================================================================
// REMOVED SECTIONS (kids)
// =============================================================================

/** Words that belong to the removed kids section. */
const REMOVED_SECTION_TERMS = new Set([
  "kid", "kids", "child", "children",
  "toddler", "toddlers", "infant", "infants",
]);

/** True if the product belongs to the removed kids section. */
const isKidsProduct = (product) => {
  // Gender / audience field, e.g. "Kids", "Boys", "Girls"
  const genderWords = tokenize(normalize(product?.gender));
  if (genderWords.some((word) => REMOVED_SECTION_TERMS.has(word))) return true;

  // Category field (string or array), e.g. "Kids Wear", ["Kids", "T-Shirts"]
  const categories = Array.isArray(product?.category)
    ? product.category
    : [product?.category];

  return categories.some((category) =>
    tokenize(normalize(category)).some((word) =>
      REMOVED_SECTION_TERMS.has(word),
    ),
  );
};

/** True if the query mentions a removed-section word. */
const isRemovedSectionQuery = (query) =>
  tokenize(normalizeSearchQuery(query)).some((token) =>
    REMOVED_SECTION_TERMS.has(token),
  );

/**
 * Returns the product list without kids items. Memoized per input array so
 * the downstream index cache (keyed by array identity) keeps working and
 * we don't rebuild the index on every keystroke.
 */
const activeProductsCache = new WeakMap();

const getActiveProducts = (products) => {
  if (!Array.isArray(products)) return [];

  let active = activeProductsCache.get(products);
  if (!active) {
    active = products.filter((product) => !isKidsProduct(product));
    activeProductsCache.set(products, active);
  }
  return active;
};

// =============================================================================
// LEVENSHTEIN DISTANCE (bounded, with cheap early rejection)
// =============================================================================

/**
 * Computes edit distance between two strings, exiting early whenever the
 * length gap alone already exceeds maxDistance.
 * @param {string} a
 * @param {string} b
 * @param {number} maxDistance
 * @returns {number} actual distance, or maxDistance + 1 if it exceeds the bound
 */
const levenshteinDistance = (a, b, maxDistance = Infinity) => {
  if (a === b) return 0;

  const lengthGap = Math.abs(a.length - b.length);
  if (lengthGap > maxDistance) return maxDistance + 1;

  const matrix = Array.from({ length: b.length + 1 }, () =>
    new Array(a.length + 1).fill(0),
  );

  for (let i = 0; i <= b.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      matrix[i][j] =
        b[i - 1] === a[j - 1]
          ? matrix[i - 1][j - 1]
          : 1 +
            Math.min(matrix[i - 1][j], matrix[i][j - 1], matrix[i - 1][j - 1]);
    }
  }

  return matrix[b.length][a.length];
};

/**
 * The maximum edit distance we tolerate for a token of a given length.
 * Short tokens get zero fuzzy tolerance.
 * @param {number} tokenLength
 * @returns {number}
 */
const getMaxFuzzyDistance = (tokenLength) => {
  if (tokenLength >= 8) return 2;
  if (tokenLength >= 4) return 1;
  return 0;
};

// =============================================================================
// PRODUCT FIELD EXTRACTION (computed once per product, then cached)
// =============================================================================

/**
 * @typedef {Object} ProductFields
 * @property {Record<string,string>} raw   normalized text per field
 * @property {Record<string,string[]>} words  tokenized words per field
 */

/**
 * Extracts and normalizes every searchable field from a product, and
 * pre-tokenizes them so scoring never has to re-split strings.
 * @param {any} product
 * @returns {ProductFields}
 */
const buildProductFields = (product) => {
  const colorNames = Array.isArray(product?.colors)
    ? product.colors.map((color) => color?.name).join(" ")
    : "";

  const raw = {
    name: normalize(product?.name),
    category: normalize(
      Array.isArray(product?.category)
        ? product.category.join(" ")
        : product?.category,
    ),
    gender: normalize(product?.gender),
    colors: normalize(colorNames),
    productType: normalize(product?.specifications?.productType),
    brand: normalize(product?.specifications?.brand),
    fabric: normalize(product?.specifications?.fabric),
    material: normalize(product?.details?.material),
    pattern: normalize(product?.details?.pattern),
    fit: normalize(product?.details?.fit),
    sleeve: normalize(product?.details?.sleeve),
    collar: normalize(product?.details?.collar),
    neck: normalize(product?.details?.neck),
    occasion: normalize(product?.details?.occasion),
    about: normalize(
      Array.isArray(product?.about)
        ? product.about.join(" ")
        : product?.about,
    ),
  };

  const words = {};
  for (const field of Object.keys(raw)) {
    words[field] = tokenize(raw[field]);
  }

  return { raw, words };
};

// =============================================================================
// TOKEN <-> FIELD SCORING
// =============================================================================

/**
 * Singular/plural variants of a token, treated as exact matches
 * ("shirts" <-> "shirt") so we don't need fuzzy matching for plurals.
 * @param {string} token
 * @returns {Set<string>}
 */
const getWordVariants = (token) => {
  const variants = new Set([token]);
  if (token.length > 3 && token.endsWith("s")) variants.add(token.slice(0, -1));
  else variants.add(`${token}s`);
  return variants;
};

/**
 * Scores a single query token against one field's pre-tokenized words,
 * returning the best match quality found, weighted by field importance.
 * @param {string} token
 * @param {string[]} fieldWords
 * @param {number} weight
 * @returns {number}
 */
const getTokenFieldScore = (token, fieldWords, weight, allowFuzzy = true) => {
  if (!fieldWords || fieldWords.length === 0) return 0;

  let bestScore = 0;
  const allowSubstring = token.length >= MIN_TOKEN_LENGTH_FOR_SUBSTRING_MATCH;
  const maxFuzzyDistance = getMaxFuzzyDistance(token.length);
  const variants = getWordVariants(token);

  for (const word of fieldWords) {
    if (variants.has(word)) {
      return weight * MATCH_SCORE.EXACT;
    }

    if (allowSubstring && word.startsWith(token)) {
      bestScore = Math.max(bestScore, weight * MATCH_SCORE.PREFIX);
      continue;
    }

    // Note: there is intentionally NO "word contains token" matching here.
    // It made "shirt" match "tshirt" (and "top" match "desktop"), which is
    // exactly how other product types leaked into results.

    // Typo tolerance: the first letter must match (people rarely mistype
    // it) and the edit distance must stay within the allowed bound.
    if (allowFuzzy && maxFuzzyDistance > 0 && word[0] === token[0]) {
      const distance = levenshteinDistance(token, word, maxFuzzyDistance);
      if (distance === 1) {
        bestScore = Math.max(bestScore, weight * MATCH_SCORE.FUZZY_DISTANCE_1);
      } else if (distance === 2 && maxFuzzyDistance >= 2) {
        bestScore = Math.max(bestScore, weight * MATCH_SCORE.FUZZY_DISTANCE_2);
      }
    }
  }

  return bestScore;
};

/**
 * Scores one query token against every field of one product's index entry,
 * returning the single best (field-weighted) score across all fields.
 * @param {string} token
 * @param {ProductFields} fields
 * @returns {number}
 */
const getTokenBestScore = (token, fields, allowFuzzy = true, includeAbout = true) => {
  let best = 0;
  for (const field of Object.keys(fields.words)) {
    // The free-text "about" field is noisy ("pairs well with a shirt"), so
    // it only counts when includeAbout is true.
    if (field === "about" && !includeAbout) continue;
    const weight = FIELD_WEIGHTS[field] || 1;
    const score = getTokenFieldScore(token, fields.words[field], weight, allowFuzzy);
    if (score > best) best = score;
  }
  return best;
};

// =============================================================================
// GENDER INTENT (hard filter, not just a scored field)
// =============================================================================

/**
 * Recognized gender/audience labels and the words people actually type for
 * them. "boys" maps to the Men section and "girls" to the Women section.
 */
const GENDER_LABELS = Object.freeze({
  Men: ["men", "man", "gents", "gent", "male", "boys", "boy"],
  Women: ["women", "woman", "ladies", "lady", "female", "girls", "girl"],
});

/**
 * Reverse lookup: normalized alias word -> label. Built once at module load.
 * @type {Map<string, string>}
 */
const GENDER_ALIAS_TO_LABEL = new Map();
for (const [label, aliases] of Object.entries(GENDER_LABELS)) {
  for (const alias of aliases) {
    GENDER_ALIAS_TO_LABEL.set(normalize(alias), label);
  }
  GENDER_ALIAS_TO_LABEL.set(normalize(label), label);
}

/**
 * Resolves a product's own gender/audience field to one of our labels.
 * @param {unknown} gender
 * @returns {string} "Men" | "Women" | "" (unspecified/unisex)
 */
const getGenderLabel = (gender) => {
  return GENDER_ALIAS_TO_LABEL.get(normalize(gender)) || "";
};

/**
 * Detects whether the query explicitly asks for a gender/audience section.
 * Returns null when the query doesn't mention one.
 * @param {string[]} queryTokens
 * @returns {string | null}
 */
const getQueryGenderIntent = (queryTokens) => {
  for (const token of queryTokens) {
    const label = GENDER_ALIAS_TO_LABEL.get(token);
    if (label) return label;
  }
  return null;
};

/**
 * Whether a product may appear when the query names a specific gender.
 * Products with no gender info are kept; products explicitly labeled as the
 * OTHER gender are excluded outright.
 * @param {any} product
 * @param {string} targetGenderLabel
 * @returns {boolean}
 */
const isGenderCompatible = (product, targetGenderLabel) => {
  const productLabel = getGenderLabel(product?.gender);
  return productLabel === "" || productLabel === targetGenderLabel;
};

// =============================================================================
// SEARCH INDEX (cache) - built once per products array, reused across queries
// =============================================================================

/** @type {WeakMap<object[], { fieldsList: ProductFields[], suggestionMap: Map }>} */
const indexCache = new WeakMap();

/**
 * Builds (or returns the cached) search index for a products array.
 * @param {any[]} products
 * @returns {{ fieldsList: ProductFields[], suggestionMap: Map }}
 */
const getOrBuildIndex = (products) => {
  if (!Array.isArray(products)) {
    return { fieldsList: [], suggestionMap: new Map(), vocabulary: new Set() };
  }

  const cached = indexCache.get(products);
  if (cached) return cached;

  const fieldsList = products.map(buildProductFields);
  const suggestionMap = buildSuggestionIndex(products, fieldsList);

  // Every word that appears in the catalog (excluding free-text "about").
  // Used so typo tolerance only applies to words the catalog doesn't have.
  const vocabulary = new Set();
  fieldsList.forEach((fields) => {
    for (const [field, words] of Object.entries(fields.words)) {
      if (field === "about") continue;
      words.forEach((word) => vocabulary.add(word));
    }
  });

  const built = { fieldsList, suggestionMap, vocabulary };
  indexCache.set(products, built);
  return built;
};

/**
 * Publicly buildable/inspectable index, for warming the cache ahead of time.
 * Kids products are excluded.
 * @param {any[]} products
 */
export const createSearchIndex = (products) =>
  getOrBuildIndex(getActiveProducts(products));

/**
 * Drops the cached index for a given products array reference.
 * @param {any[]} products
 */
export const clearSearchIndexCache = (products) => {
  if (!Array.isArray(products)) return;
  const active = activeProductsCache.get(products);
  if (active) indexCache.delete(active);
  activeProductsCache.delete(products);
};

// =============================================================================
// "NEW ARRIVALS" / "LATEST COLLECTION" INTENT
// =============================================================================

/**
 * Detects whether a query is asking to browse new arrivals rather than
 * search for a specific product, e.g. "new arrivals", "latest collections",
 * "what's new" - but NOT "new red shirt".
 * @param {string} rawQuery
 * @returns {boolean}
 */
const isNewArrivalIntent = (rawQuery) => {
  const normalizedQuery = normalize(rawQuery).replace(/\s+/g, " ").trim();
  const { newSignalWords, arrivalSignalWords, explicitPhrases } = NEW_ARRIVAL_CONFIG;

  if (explicitPhrases.some((phrase) => normalize(phrase) === normalizedQuery)) {
    return true;
  }

  const tokens = getQueryTokens(rawQuery);
  if (tokens.length === 0) return false;

  const signalWords = new Set([...newSignalWords, ...arrivalSignalWords]);

  const hasNewWord = tokens.some((t) => newSignalWords.includes(t));
  const allTokensAreSignals = tokens.every((t) => signalWords.has(t));

  return hasNewWord && allTokensAreSignals;
};

/**
 * Reads the first usable date field off a product.
 * @param {any} product
 * @returns {Date | null}
 */
const getProductDate = (product) => {
  for (const field of NEW_ARRIVAL_CONFIG.dateFields) {
    const value = product?.[field];
    if (!value) continue;
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date;
  }
  return null;
};

/**
 * Whether a product is explicitly marked as a new arrival, via a boolean
 * flag, a tag, or a category.
 * @param {any} product
 * @returns {boolean}
 */
const isFlaggedNewArrival = (product) => {
  const { flagFields, flagTags, flagCategories } = NEW_ARRIVAL_CONFIG;

  if (flagFields.some((field) => product?.[field] === true)) return true;

  const tags = Array.isArray(product?.tags) ? product.tags.map(normalize) : [];
  if (tags.some((tag) => flagTags.map(normalize).includes(tag))) return true;

  const categories = Array.isArray(product?.category)
    ? product.category
    : [product?.category];
  const normalizedCategories = categories.map(normalize);
  if (
    normalizedCategories.some((category) =>
      flagCategories.some((flag) => category.includes(normalize(flag))),
    )
  ) {
    return true;
  }

  return false;
};

/**
 * Returns the products that count as "new arrivals" / "latest collection",
 * ranked newest-first. Kids products are excluded.
 *
 * Resolution order:
 *   1. Explicit flag/tag/category - if any product is flagged this way,
 *      ONLY flagged products are returned.
 *   2. Otherwise, date fields: products within the recency window.
 *   3. If neither signal exists, returns an empty array.
 *
 * @param {any[]} products
 * @param {number} [limit=10]
 * @returns {any[]}
 */
export const getNewArrivalProducts = (products, limit = 10) => {
  products = getActiveProducts(products);
  if (products.length === 0) return [];

  const flagged = products.filter(isFlaggedNewArrival);

  if (flagged.length > 0) {
    const withDates = flagged.map((product) => ({
      product,
      date: getProductDate(product),
    }));

    const anyDated = withDates.some((entry) => entry.date !== null);
    if (anyDated) {
      return withDates
        .sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0))
        .slice(0, Math.max(0, limit))
        .map((entry) => entry.product);
    }

    return flagged.slice(0, Math.max(0, limit));
  }

  const dated = products
    .map((product) => ({ product, date: getProductDate(product) }))
    .filter((entry) => entry.date !== null);

  if (dated.length === 0) return [];

  const windowMs =
    NEW_ARRIVAL_CONFIG.windowDays === Infinity
      ? Infinity
      : NEW_ARRIVAL_CONFIG.windowDays * 24 * 60 * 60 * 1000;
  const cutoff = windowMs === Infinity ? -Infinity : Date.now() - windowMs;

  return dated
    .filter((entry) => entry.date.getTime() >= cutoff)
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, Math.max(0, limit))
    .map((entry) => entry.product);
};

// =============================================================================
// SEARCH
// =============================================================================

/**
 * Runs a scored + ranked product search.
 *
 * Matching strategy:
 *   Strict AND match only (Amazon / Flipkart style): EVERY word the user
 *   typed must match a real product field (name, category, type, colour,
 *   brand, fabric, ...). There is no "partial" fallback and the free-text
 *   description is never searched, so only products the user actually asked
 *   for are returned. If nothing matches, the result is an empty list and the
 *   page shows its "product not found" state.
 *
 * Kids products are never returned, and any query containing a kids term
 * returns an empty list.
 *
 * @param {any[]} products
 * @param {string} query
 * @param {number} [limit=10]
 * @returns {any[]} matching products, ranked best-first
 */
export const searchProducts = (products, query, limit = 10) => {
  if (isRemovedSectionQuery(query)) return [];

  products = getActiveProducts(products);
  if (products.length === 0) return [];

  if (isNewArrivalIntent(query)) {
    return getNewArrivalProducts(products, limit);
  }

  const queryTokens = getQueryTokens(query);
  if (queryTokens.length === 0) return [];

  const genderIntent = getQueryGenderIntent(queryTokens);

  const { fieldsList, vocabulary } = getOrBuildIndex(products);
  const searchQuery = normalizeSearchQuery(query);

  // Typo tolerance only applies to words the catalog does NOT contain.
  // Otherwise "shirts" would also fuzzy-match "skirts" and "shorts".
  const fuzzyAllowed = new Map(
    queryTokens.map((token) => [
      token,
      ![...getWordVariants(token)].some((variant) => vocabulary.has(variant)),
    ]),
  );

  const scored = [];

  for (let i = 0; i < products.length; i++) {
    const product = products[i];

    // Hard exclude: a "gents" search must never surface the ladies'
    // collection (or vice versa).
    if (genderIntent && !isGenderCompatible(product, genderIntent)) continue;

    const fields = fieldsList[i];

    let totalScore = 0;
    let matchedTokenCount = 0;

    if (fields.raw.name && fields.raw.name === searchQuery) {
      totalScore += NAME_MATCH_BONUS.EXACT;
    } else if (fields.raw.name && fields.raw.name.includes(searchQuery)) {
      totalScore += NAME_MATCH_BONUS.SUBSTRING;
    }

    for (const token of queryTokens) {
      let tokenScore = getTokenBestScore(
        token,
        fields,
        fuzzyAllowed.get(token),
        false, // never search the free-text "about" description
      );

      // The catalog's "gender" field usually stores a canonical value like
      // "women", while the user typed an alias like "ladies". Credit the
      // gender token explicitly so the right section surfaces reliably.
      if (genderIntent && GENDER_ALIAS_TO_LABEL.get(token) === genderIntent) {
        const productGenderLabel = getGenderLabel(product?.gender);
        const genderTokenScore =
          productGenderLabel === genderIntent
            ? FIELD_WEIGHTS.gender * MATCH_SCORE.EXACT
            : FIELD_WEIGHTS.gender * MATCH_SCORE.SUBSTRING;
        tokenScore = Math.max(tokenScore, genderTokenScore);
      }

      if (tokenScore > 0) {
        matchedTokenCount++;
        totalScore += tokenScore;
      }
    }

    if (matchedTokenCount === 0) continue;

    scored.push({
      product,
      score: totalScore,
      coverage: matchedTokenCount / queryTokens.length,
    });
  }

  // Strict AND: every typed word must have matched.
  return scored
    .filter((entry) => entry.coverage === 1)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(0, limit))
    .map((entry) => entry.product);
};

// =============================================================================
// SUGGESTIONS
// =============================================================================

/**
 * Cosmetic cleanup for display (not used for matching).
 * @param {unknown} value
 * @returns {string}
 */
const getDisplayValue = (value) => {
  return String(value ?? "")
    .trim()
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ");
};

/**
 * Builds the pool of candidate autosuggest phrases from a product list:
 * product names, categories, product types and colors.
 * @param {any[]} products
 * @param {ProductFields[]} fieldsList
 * @returns {Map<string, { text: string, type: string, score: number }>}
 */
function buildSuggestionIndex(products, fieldsList) {
  const index = new Map();

  const addSuggestion = (text, type, score) => {
    const key = normalize(text);
    if (!key) return;

    // Never suggest anything related to the removed kids section.
    if (tokenize(key).some((word) => REMOVED_SECTION_TERMS.has(word))) return;

    const existing = index.get(key);
    if (!existing || score > existing.score) {
      index.set(key, { text: getDisplayValue(text), type, score });
    }
  };

  products.forEach((product, i) => {
    void fieldsList[i];
    const name = getDisplayValue(product?.name);
    const productType = getDisplayValue(product?.specifications?.productType);
    const categories = Array.isArray(product?.category)
      ? product.category
      : [product?.category];
    const colors = Array.isArray(product?.colors) ? product.colors : [];

    if (name) addSuggestion(name, "product", 100);
    if (productType) addSuggestion(productType, "category", 70);

    // Gender/section suggestions: if the catalog has Women products, offer
    // "Women", "Ladies", "Girls", ... (same for Men). Without this, words
    // like "girls" only appear if they happen to be inside a product name.
    const genderLabel = getGenderLabel(product?.gender);
    if (genderLabel) {
      const capitalize = (word) => word.charAt(0).toUpperCase() + word.slice(1);
      addSuggestion(genderLabel, "gender", 65);
      GENDER_LABELS[genderLabel].forEach((alias) =>
        addSuggestion(capitalize(alias), "gender", 65),
      );
    }

    categories.forEach((category) => {
      const categoryName = getDisplayValue(category);
      if (categoryName) addSuggestion(categoryName, "category", 60);
    });

    colors.forEach((color) => {
      const colorName = getDisplayValue(color?.name);
      if (!colorName) return;
      addSuggestion(colorName, "color", 50);
    });
  });

  return index;
}

/**
 * Whether the query tokens match the start of the suggestion's words, in
 * order. Intentionally strict: a bad suggestion is more damaging than a bad
 * search result.
 * @param {string} suggestionText
 * @param {string[]} queryTokens
 * @returns {boolean}
 */
const suggestionMatchesQuery = (suggestionText, queryTokens) => {
  if (queryTokens.length === 0) return false;

  if (matchesSuggestionTokens(suggestionText, queryTokens)) return true;

  // While typing "t shi", the query is still two words, but suggestions
  // like "T-Shirt" are stored as the single word "tshirt". Try the query
  // with a leading "t" glued to the next word ("tshi").
  if (queryTokens[0] === "t" && queryTokens.length > 1) {
    const merged = [`t${queryTokens[1]}`, ...queryTokens.slice(2)];
    return matchesSuggestionTokens(suggestionText, merged);
  }

  return false;
};

const matchesSuggestionTokens = (suggestionText, queryTokens) => {
  const suggestionWords = tokenize(normalize(suggestionText));
  if (suggestionWords.length === 0) return false;

  // First typed word MUST match the first word of the suggestion.
  if (!suggestionWords[0].startsWith(queryTokens[0])) {
    return false;
  }

  // Multiple typed words must match the corresponding suggestion words in order.
  for (let i = 1; i < queryTokens.length; i++) {
    if (!suggestionWords[i]) return false;

    if (!suggestionWords[i].startsWith(queryTokens[i])) {
      return false;
    }
  }

  return true;
};

/**
 * Ranks a matched suggestion: exact/prefix whole-phrase matches score
 * highest, with a mild penalty for longer phrases.
 * @param {string} suggestionText
 * @param {string} normalizedQuery
 * @param {number} baseScore
 * @returns {number}
 */
const getSuggestionRank = (suggestionText, normalizedQuery, baseScore) => {
  const suggestionNormalized = normalize(suggestionText);
  let score = baseScore;

  if (suggestionNormalized === normalizedQuery) {
    score += 1000;
  } else if (suggestionNormalized.startsWith(normalizedQuery)) {
    score += 500;
  }

  const queryWords = tokenize(normalizedQuery);
  const suggestionWords = tokenize(suggestionNormalized);

  queryWords.forEach((word, index) => {
    if (suggestionWords[index] === word) score += 100;
    if (suggestionWords.some((w) => w.startsWith(word))) score += 50;
  });

  score -= Math.max(0, suggestionWords.length - queryWords.length) * 3;
  score -= suggestionNormalized.length * 0.05;

  return score;
};

/**
 * Returns ranked autosuggest phrases for a query. Returns nothing for very
 * short input, for kids-related queries, and never suggests kids items.
 * @param {any[]} products
 * @param {string} query
 * @param {number} [limit=8]
 * @returns {string[]}
 */
export const getSearchSuggestions = (products, query, limit = 8) => {
  if (isRemovedSectionQuery(query)) return [];

  products = getActiveProducts(products);
  if (products.length === 0) return [];

  const normalizedQuery = normalizeSearchQuery(query);
  if (normalizedQuery.length < MIN_QUERY_LENGTH_FOR_SUGGESTIONS) return [];

  const queryTokens = getQueryTokens(query);
  if (queryTokens.length === 0) return [];

  const { suggestionMap } = getOrBuildIndex(products);

  const ranked = [];
  for (const suggestion of suggestionMap.values()) {
    if (!suggestionMatchesQuery(suggestion.text, queryTokens)) continue;

    ranked.push({
      text: suggestion.text,
      rank: getSuggestionRank(suggestion.text, normalizedQuery, suggestion.score),
    });
  }

  return ranked
    .sort((a, b) => {
      if (b.rank !== a.rank) return b.rank - a.rank;
      return a.text.length - b.text.length;
    })
    .slice(0, Math.max(0, limit))
    .map((entry) => entry.text);
};

// =============================================================================
// DEFAULT EXPORT (convenience)
// =============================================================================

export default {
  searchProducts,
  getSearchSuggestions,
  getNewArrivalProducts,
  createSearchIndex,
  clearSearchIndexCache,
  NEW_ARRIVAL_CONFIG,
};
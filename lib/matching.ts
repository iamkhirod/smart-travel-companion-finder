/**
 * =======================================================================
 * SMART TRAVEL COMPANION FINDER - RULE-BASED MATCHING ENGINE
 * =======================================================================
 * Academic Prototype Implementation
 *
 * This module computes an explainable, deterministic compatibility score
 * between two travelers based on multi-criteria decision rules.
 *
 * Scoring Formula:
 * - Destination similarity:    30 pts
 * - Date compatibility:        25 pts
 * - Budget compatibility:      15 pts
 * - Shared interests:          20 pts
 * - Travel style compatibility: 10 pts
 * ---------------------------------------
 * Total Maximum Score:        100 pts
 *
 * All factors produce explicit point values, percentages, and
 * plain-language natural explanation strings for transparent decision support.
 */

import {
  Trip,
  UserProfile,
  TravelStyle,
  FactorScore,
  MatchBreakdown,
  MatchResult,
} from "./types";

// =======================================================================
// CONFIGURABLE WEIGHTS
// =======================================================================
export const MATCHING_WEIGHTS = {
  destination: 30,
  dates: 25,
  budget: 15,
  interests: 20,
  travelStyle: 10,
} as const;

// Compatibility tier thresholds
export const MATCH_TIERS = {
  HIGH_MIN: 75,
  MEDIUM_MIN: 45,
} as const;

// Compatibility map between different travel styles
// Defines partial compatibility (out of 10) for complementary traveling personas
export const TRAVEL_STYLE_COMPATIBILITY_MAP: Record<TravelStyle, Partial<Record<TravelStyle, number>>> = {
  Cultural: {
    Cultural: 10,
    Foodie: 8,
    "Solo-friendly": 8,
    Relaxed: 6,
    Adventure: 5,
  },
  Adventure: {
    Adventure: 10,
    "Nature/Outdoors": 9,
    "Budget/Backpacker": 8,
    "Solo-friendly": 6,
    Cultural: 5,
  },
  Relaxed: {
    Relaxed: 10,
    "Solo-friendly": 8,
    Foodie: 7,
    Luxury: 7,
    Cultural: 6,
  },
  "Budget/Backpacker": {
    "Budget/Backpacker": 10,
    Adventure: 8,
    "Solo-friendly": 8,
    "Nature/Outdoors": 7,
  },
  Luxury: {
    Luxury: 10,
    Relaxed: 8,
    Foodie: 7,
    Cultural: 5,
  },
  Foodie: {
    Foodie: 10,
    Cultural: 8,
    Relaxed: 7,
    "Solo-friendly": 7,
    Luxury: 6,
  },
  "Nature/Outdoors": {
    "Nature/Outdoors": 10,
    Adventure: 9,
    "Budget/Backpacker": 7,
    "Solo-friendly": 6,
  },
  "Solo-friendly": {
    "Solo-friendly": 10,
    Cultural: 8,
    Relaxed: 8,
    Adventure: 7,
    "Budget/Backpacker": 8,
    Foodie: 7,
  },
};

// =======================================================================
// FACTOR 1: DESTINATION SIMILARITY (30 PTS)
// =======================================================================
/**
 * Compares two destination strings.
 * Rules:
 * 1. Exact match (case & punctuation normalized): Full 30 points.
 * 2. City substring or multi-destination match: 22 points (e.g. "Kyoto" in "Osaka & Kyoto").
 * 3. Country / regional match: 14 points (e.g. both in "Japan").
 * 4. Word token overlap: proportional up to 12 points.
 * 5. Otherwise: 0 points.
 */
export function computeDestinationSimilarity(
  dest1: string,
  dest2: string
): FactorScore {
  const max = MATCHING_WEIGHTS.destination;
  const clean1 = (dest1 || "").toLowerCase().trim();
  const clean2 = (dest2 || "").toLowerCase().trim();

  if (!clean1 || !clean2) {
    return {
      score: 0,
      max,
      percentage: 0,
      title: "Destination",
      summary: "Destination not specified",
      details: "One or both travelers have not specified a destination.",
    };
  }

  // 1. Exact normalized match
  if (clean1 === clean2) {
    return {
      score: max,
      max,
      percentage: 100,
      title: "Destination",
      summary: `Exact destination match (${dest1})`,
      details: `Both travelers are heading to exactly the same destination (${dest1}).`,
    };
  }

  // 2. City inclusion / multi-city overlap
  const parts1 = clean1.split(/[,&/]+/).map((s) => s.trim()).filter(Boolean);
  const parts2 = clean2.split(/[,&/]+/).map((s) => s.trim()).filter(Boolean);

  const sharedPart = parts1.find((p1) =>
    parts2.some((p2) => p2.includes(p1) || p1.includes(p2))
  );

  if (sharedPart) {
    const score = 22;
    return {
      score,
      max,
      percentage: Math.round((score / max) * 100),
      title: "Destination",
      summary: `City match within travel area (${sharedPart})`,
      details: `Both itineraries include ${sharedPart} (${dest1} and ${dest2}).`,
    };
  }

  // 3. Country / Regional match (check last token, e.g. "Japan", "Switzerland")
  const country1 = parts1[parts1.length - 1];
  const country2 = parts2[parts2.length - 1];
  if (country1 && country2 && country1 === country2) {
    const score = 14;
    return {
      score,
      max,
      percentage: Math.round((score / max) * 100),
      title: "Destination",
      summary: `Same region/country match (${country1.toUpperCase()})`,
      details: `Traveling within the same country (${dest1} and ${dest2}), allowing potential side-trips or layover meetups.`,
    };
  }

  // 4. Token overlap
  const words1 = new Set(clean1.split(/\s+/));
  const words2 = new Set(clean2.split(/\s+/));
  let tokenOverlap = 0;
  words1.forEach((w) => {
    if (w.length > 2 && words2.has(w)) tokenOverlap++;
  });

  if (tokenOverlap > 0) {
    const score = 10;
    return {
      score,
      max,
      percentage: Math.round((score / max) * 100),
      title: "Destination",
      summary: "Related location terms match",
      details: `Travel plans reference related geographical areas (${dest1} and ${dest2}).`,
    };
  }

  // 5. No match
  return {
    score: 0,
    max,
    percentage: 0,
    title: "Destination",
    summary: "Different travel destinations",
    details: `No geographical overlap found between ${dest1} and ${dest2}.`,
  };
}

// =======================================================================
// FACTOR 2: DATE COMPATIBILITY (25 PTS)
// =======================================================================
/**
 * Calculates date overlap between two trips.
 * Rules:
 * 1. Overlap days >= min(trip1_days, trip2_days): Full 25 points.
 * 2. Partial overlap: proportional points based on overlap ratio.
 * 3. Adjacent dates (within 3 days): 5 points (nearby dates allow overlap).
 * 4. Close dates (within 7 days): 2 points.
 * 5. Otherwise: 0 points.
 */
export function computeDateCompatibility(
  s1Str: string,
  e1Str: string,
  s2Str: string,
  e2Str: string
): FactorScore {
  const max = MATCHING_WEIGHTS.dates;

  const s1 = new Date(s1Str).getTime();
  const e1 = new Date(e1Str).getTime();
  const s2 = new Date(s2Str).getTime();
  const e2 = new Date(e2Str).getTime();

  if (isNaN(s1) || isNaN(e1) || isNaN(s2) || isNaN(e2)) {
    return {
      score: 0,
      max,
      percentage: 0,
      title: "Travel Dates",
      summary: "Invalid travel dates",
      details: "Dates could not be parsed for comparison.",
    };
  }

  const msPerDay = 1000 * 60 * 60 * 24;
  const dur1 = Math.max(1, Math.round((e1 - s1) / msPerDay) + 1);
  const dur2 = Math.max(1, Math.round((e2 - s2) / msPerDay) + 1);

  // Overlap window
  const overlapStart = Math.max(s1, s2);
  const overlapEnd = Math.min(e1, e2);
  const overlapDays = Math.max(0, Math.round((overlapEnd - overlapStart) / msPerDay) + 1);

  if (overlapDays > 0) {
    const minDur = Math.min(dur1, dur2);
    const maxDur = Math.max(dur1, dur2);

    // Full overlap of the shorter trip
    if (overlapDays >= minDur) {
      return {
        score: max,
        max,
        percentage: 100,
        title: "Travel Dates",
        summary: `Full date overlap (${overlapDays} days)`,
        details: `Your trips completely overlap for ${overlapDays} days (${s1Str} to ${e1Str} vs ${s2Str} to ${e2Str}).`,
      };
    }

    // Proportional overlap: ratio relative to max duration, minimum 8 points for active overlap
    const ratio = overlapDays / maxDur;
    const score = Math.max(8, Math.min(max, Math.round(max * ratio * 1.3)));

    return {
      score,
      max,
      percentage: Math.round((score / max) * 100),
      title: "Travel Dates",
      summary: `Partial date overlap (${overlapDays} days)`,
      details: `Your trips overlap by ${overlapDays} day${overlapDays === 1 ? "" : "s"} during your travels.`,
    };
  }

  // No direct overlap - calculate gap between trips
  const gapMs = s2 > e1 ? s2 - e1 : s1 - e2;
  const gapDays = Math.round(gapMs / msPerDay);

  if (gapDays <= 3) {
    const score = 6;
    return {
      score,
      max,
      percentage: Math.round((score / max) * 100),
      title: "Travel Dates",
      summary: `Adjacent dates (${gapDays} day${gapDays === 1 ? "" : "s"} gap)`,
      details: `Your trips are separated by only ${gapDays} day${gapDays === 1 ? "" : "s"}, offering potential overlap if travel dates shift slightly.`,
    };
  }

  if (gapDays <= 7) {
    const score = 2;
    return {
      score,
      max,
      percentage: Math.round((score / max) * 100),
      title: "Travel Dates",
      summary: `Dates within 1 week (${gapDays} days gap)`,
      details: `Your trips are within a week of each other, but do not directly overlap.`,
    };
  }

  return {
    score: 0,
    max,
    percentage: 0,
    title: "Travel Dates",
    summary: "No overlapping dates",
    details: `Trips occur in different time periods (${gapDays} days apart).`,
  };
}

// =======================================================================
// FACTOR 3: BUDGET COMPATIBILITY (15 PTS)
// =======================================================================
/**
 * Compares two budget ranges: [min1, max1] and [min2, max2].
 * Rules:
 * 1. Overlapping range:
 *    - Full 15 points if strong overlap (> 50% union).
 *    - 11 to 14 points if moderate overlap.
 * 2. Non-overlapping but close (within 20% gap): 7 points.
 * 3. Non-overlapping within 40% gap: 3 points.
 * 4. Far apart: 0 points.
 */
export function computeBudgetCompatibility(
  min1: number,
  max1: number,
  min2: number,
  max2: number
): FactorScore {
  const max = MATCHING_WEIGHTS.budget;

  // Ensure valid ranges
  const low1 = Math.min(min1, max1);
  const high1 = Math.max(min1, max1);
  const low2 = Math.min(min2, max2);
  const high2 = Math.max(min2, max2);

  // Overlap interval: [max(low1, low2), min(high1, high2)]
  const overlapLow = Math.max(low1, low2);
  const overlapHigh = Math.min(high1, high2);
  const overlapAmount = overlapHigh - overlapLow;

  if (overlapAmount >= 0) {
    const unionSpread = Math.max(high1, high2) - Math.min(low1, low2);
    const overlapRatio = unionSpread > 0 ? overlapAmount / unionSpread : 1;

    let score: number;
    if (overlapRatio >= 0.5) {
      score = max; // Full 15 points
    } else {
      score = Math.round(11 + 4 * overlapRatio);
    }

    return {
      score,
      max,
      percentage: Math.round((score / max) * 100),
      title: "Budget",
      summary: `Compatible budget ranges ($${overlapLow.toLocaleString()} - $${overlapHigh.toLocaleString()})`,
      details: `Your budgets overlap smoothly ($${low1}-$${high1} vs $${low2}-$${high2}), making shared accommodation and activities easy.`,
    };
  }

  // Non-overlapping gap
  const gap = overlapLow - overlapHigh;
  const avgBudget = (low1 + high1 + low2 + high2) / 4;
  const gapPercentage = avgBudget > 0 ? gap / avgBudget : 1;

  if (gapPercentage <= 0.2) {
    const score = 7;
    return {
      score,
      max,
      percentage: Math.round((score / max) * 100),
      title: "Budget",
      summary: "Close budget ranges (within ~20%)",
      details: `Your budget ranges do not directly intersect but are reasonably close ($${low1}-$${high1} vs $${low2}-$${high2}).`,
    };
  }

  if (gapPercentage <= 0.45) {
    const score = 3;
    return {
      score,
      max,
      percentage: Math.round((score / max) * 100),
      title: "Budget",
      summary: "Moderate budget difference",
      details: `Budget preferences differ noticeably ($${low1}-$${high1} vs $${low2}-$${high2}), requiring flexibility for shared spending.`,
    };
  }

  return {
    score: 0,
    max,
    percentage: 0,
    title: "Budget",
    summary: "Significantly different budgets",
    details: `Budget tiers are widely separated ($${low1}-$${high1} vs $${low2}-$${high2}).`,
  };
}

// =======================================================================
// FACTOR 4: SHARED INTERESTS (20 PTS)
// =======================================================================
/**
 * Uses Jaccard Similarity Index on the interest tags:
 * Jaccard = |Interests1 ∩ Interests2| / |Interests1 ∪ Interests2|
 *
 * Rules:
 * - Empty union: 0 points.
 * - Score combines Jaccard ratio with absolute count of shared interests.
 * - Clamped at 20 points.
 */
export function computeInterestsCompatibility(
  interests1: string[],
  interests2: string[]
): FactorScore {
  const max = MATCHING_WEIGHTS.interests;

  const set1 = new Set((interests1 || []).map((i) => i.trim().toLowerCase()));
  const set2 = new Set((interests2 || []).map((i) => i.trim().toLowerCase()));

  if (set1.size === 0 || set2.size === 0) {
    return {
      score: 0,
      max,
      percentage: 0,
      title: "Shared Interests",
      summary: "No interests listed to compare",
      details: "Add activity interests to discover shared travel passions.",
    };
  }

  const shared: string[] = [];
  set1.forEach((item) => {
    if (set2.has(item)) {
      // Find original casing from interests1
      const original = interests1.find((i) => i.trim().toLowerCase() === item) || item;
      shared.push(original);
    }
  });

  const unionSize = new Set([...set1, ...set2]).size;
  const jaccard = unionSize > 0 ? shared.length / unionSize : 0;

  if (shared.length === 0) {
    return {
      score: 0,
      max,
      percentage: 0,
      title: "Shared Interests",
      summary: "No shared interests in common",
      details: "No overlapping hobbies or activity tags found between travelers.",
    };
  }

  // Formula: weights both high intersection ratio and having multiple shared activities
  // 3+ shared interests gives high satisfaction in solo companion pairing
  const countBonus = Math.min(1, shared.length / 3);
  const blendedRatio = 0.5 * jaccard + 0.5 * countBonus;
  const score = Math.max(4, Math.min(max, Math.round(max * blendedRatio)));

  return {
    score,
    max,
    percentage: Math.round((score / max) * 100),
    title: "Shared Interests",
    summary: `${shared.length} shared interest${shared.length === 1 ? "" : "s"} (${shared.join(", ")})`,
    details: `You share ${shared.length} common interest${shared.length === 1 ? "" : "s"}: ${shared.join(", ")}.`,
  };
}

// =======================================================================
// FACTOR 5: TRAVEL STYLE COMPATIBILITY (10 PTS)
// =======================================================================
/**
 * Evaluates travel style synergy using an explicit compatibility matrix.
 * Rules:
 * - Identical style: 10 points.
 * - Complementary style: 5 to 9 points (e.g. Adventure + Nature/Outdoors = 9).
 * - Mismatched style: 0 to 2 points.
 */
export function computeTravelStyleCompatibility(
  style1: TravelStyle,
  style2: TravelStyle
): FactorScore {
  const max = MATCHING_WEIGHTS.travelStyle;

  if (!style1 || !style2) {
    return {
      score: 0,
      max,
      percentage: 0,
      title: "Travel Style",
      summary: "Travel style unspecified",
      details: "Travel style could not be evaluated.",
    };
  }

  if (style1 === style2) {
    return {
      score: max,
      max,
      percentage: 100,
      title: "Travel Style",
      summary: `Identical travel style (${style1})`,
      details: `Both travelers share the same travel style (${style1}), ensuring aligned trip pace and daily rhythm.`,
    };
  }

  // Check compatibility map
  const matrixScore = TRAVEL_STYLE_COMPATIBILITY_MAP[style1]?.[style2];
  const score = matrixScore !== undefined ? matrixScore : 2;

  if (score >= 7) {
    return {
      score,
      max,
      percentage: Math.round((score / max) * 100),
      title: "Travel Style",
      summary: `Highly complementary styles (${style1} & ${style2})`,
      details: `${style1} and ${style2} travel styles complement each other well for day excursions.`,
    };
  }

  if (score >= 4) {
    return {
      score,
      max,
      percentage: Math.round((score / max) * 100),
      title: "Travel Style",
      summary: `Moderately compatible styles (${style1} & ${style2})`,
      details: `Travelers may have slightly different paces (${style1} vs ${style2}), but can coordinate independent days.`,
    };
  }

  return {
    score,
    max,
    percentage: Math.round((score / max) * 100),
    title: "Travel Style",
    summary: `Distinct travel styles (${style1} vs ${style2})`,
    details: `Travel styles are distinct (${style1} and ${style2}), indicating different travel philosophies.`,
  };
}

// =======================================================================
// MAIN COMPATIBILITY SCORING ENGINE
// =======================================================================
/**
 * Calculates the comprehensive compatibility match between a reference user's trip
 * and a candidate traveler's trip.
 */
export function calculateCompatibility(
  userTrip: Trip,
  candidateUser: UserProfile,
  candidateTrip: Trip
): MatchResult {
  // Combine trip interests with candidate user general profile interests for richer coverage
  const combinedUserInterests = Array.from(new Set(userTrip.interests || []));
  const combinedCandidateInterests = Array.from(
    new Set([...(candidateTrip.interests || []), ...(candidateUser.interests || [])])
  );

  const destination = computeDestinationSimilarity(
    userTrip.destination,
    candidateTrip.destination
  );

  const dates = computeDateCompatibility(
    userTrip.startDate,
    userTrip.endDate,
    candidateTrip.startDate,
    candidateTrip.endDate
  );

  const budget = computeBudgetCompatibility(
    userTrip.budgetMin,
    userTrip.budgetMax,
    candidateTrip.budgetMin,
    candidateTrip.budgetMax
  );

  const interests = computeInterestsCompatibility(
    combinedUserInterests,
    combinedCandidateInterests
  );

  const travelStyle = computeTravelStyleCompatibility(
    userTrip.travelStyle,
    candidateTrip.travelStyle
  );

  const rawTotal =
    destination.score +
    dates.score +
    budget.score +
    interests.score +
    travelStyle.score;

  // Clamp and round to integer
  const totalScore = Math.max(0, Math.min(100, Math.round(rawTotal)));

  // Determine qualitative tier
  let tier: "High" | "Medium" | "Low";
  if (totalScore >= MATCH_TIERS.HIGH_MIN) {
    tier = "High";
  } else if (totalScore >= MATCH_TIERS.MEDIUM_MIN) {
    tier = "Medium";
  } else {
    tier = "Low";
  }

  // Compile plain-language human-friendly explanation points
  const plainLanguageReasons: string[] = [
    destination.summary,
    dates.summary,
    budget.summary,
    interests.summary,
    travelStyle.summary,
  ].filter(Boolean);

  const breakdown: MatchBreakdown = {
    destination,
    dates,
    budget,
    interests,
    travelStyle,
  };

  return {
    candidateUser,
    candidateTrip,
    totalScore,
    tier,
    breakdown,
    plainLanguageReasons,
  };
}

// =======================================================================
// DEMO / PRESENTATION EXAMPLES
// =======================================================================
/**
 * Curated example match pairs for academic defense and demo presentations.
 * Demonstrates High, Medium, and Low scenarios deterministically.
 */
export const DEMO_MATCH_EXAMPLES = {
  highMatch: {
    description: "High Compatibility Example (~90-95%)",
    scenario: "Alex (Kyoto, Oct 10-24, $2k-$3k) vs Priya (Kyoto, Oct 12-22, $2k-$3.2k)",
    expectedTier: "High",
    keyFactors: [
      "Exact destination match (Kyoto, Japan): 30/30",
      "Full date overlap (11 days): 25/25",
      "Overlapping budget: 15/15",
      "3 shared interests (Historic Sites, Local Cuisine, Photography): 16/20",
      "Identical style (Cultural): 10/10",
    ],
  },
  mediumMatch: {
    description: "Medium Compatibility Example (~55-65%)",
    scenario: "Alex (Kyoto, Oct 10-24, $2k-$3k) vs Marco (Osaka & Kyoto, Oct 6-17, $1.5k-$2.3k)",
    expectedTier: "Medium",
    keyFactors: [
      "Regional city overlap (Osaka & Kyoto): 22/30",
      "Partial date overlap (8 days): 14/25",
      "Overlapping lower budget boundary: 12/15",
      "2 shared interests (Hiking, Photography): 12/20",
      "Compatible styles (Cultural & Adventure): 5/10",
    ],
  },
  lowMatch: {
    description: "Low Compatibility Example (<30%)",
    scenario: "Alex (Kyoto, Oct 10-24, $2k-$3k) vs Sofia (Bali, Nov 1-15, $3.5k-$5.5k)",
    expectedTier: "Low",
    keyFactors: [
      "Different destination (Kyoto vs Bali): 0/30",
      "Different dates (October vs November): 0/25",
      "Non-overlapping higher budget: 0/15",
      "1 minor shared interest (Local Cuisine): 5/20",
      "Complementary style: 6/10",
    ],
  },
};

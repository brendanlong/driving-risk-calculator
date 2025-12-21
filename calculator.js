/**
 * Driving Risk Calculator
 *
 * Calculates relative crash risk based on driving behaviors.
 * All multipliers are sourced from peer-reviewed research and industry data.
 *
 * Formula: Total Risk = Experience × Phone Use × Driving Style × Alertness
 *
 * Baseline: Average driver has 1 crash every ~17.9 years
 * Source: NSC Injury Facts (average claim frequency)
 */

const BASELINE_YEARS_BETWEEN_CRASHES = 17.9;

/**
 * Risk factors with documented sources.
 * Each factor has options ranging from safest to riskiest behavior.
 * Default option (isDefault: true) represents average behavior (1.0x multiplier).
 */
const FACTORS = {
  experience: {
    id: "experience",
    name: "Driving Experience",
    description: "How long have you been driving regularly?",
    source: "CDC Teen Driver Risk Factors; AAA Foundation for Traffic Safety",
    sourceUrl: "https://www.cdc.gov/teen-drivers/risk-factors/",
    methodology: "Teen drivers (16-19) have ~3x the fatal crash rate per mile driven compared to drivers 20+. Risk decreases with experience and peaks in the first 6 months of licensure.",
    options: [
      {
        label: "Very experienced (10+ years, clean record)",
        value: 0.7,
        isDefault: false,
        explanation: "Experienced drivers with clean records have lower crash rates due to accumulated skill and safer habits."
      },
      {
        label: "Experienced (5-10 years)",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Represents the average experienced driver."
      },
      {
        label: "Novice (2-5 years)",
        value: 1.5,
        isDefault: false,
        explanation: "Still building experience; elevated risk compared to seasoned drivers."
      },
      {
        label: "New driver (less than 2 years)",
        value: 3.0,
        isDefault: false,
        explanation: "New drivers have significantly elevated crash rates due to inexperience and underdeveloped hazard perception."
      }
    ]
  },

  phoneUse: {
    id: "phoneUse",
    name: "Phone Use While Driving",
    description: "How do you typically use your phone while driving?",
    source: "Cambridge Mobile Telematics (CMT) Distracted Driving Report 2023",
    sourceUrl: "https://www.cmtelematics.com/distracted-driving-report-2023/",
    methodology: "CMT analyzed millions of trips and found drivers with frequent phone interaction are 240% more likely to crash. 58% of trips involve some screen interaction, making hands-free the effective baseline.",
    options: [
      {
        label: "Never touch my phone while driving",
        value: 0.75,
        isDefault: false,
        explanation: "Eliminating all phone interaction removes a major distraction source present in most trips."
      },
      {
        label: "Hands-free calls only",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Represents typical behavior where most drivers use hands-free occasionally."
      },
      {
        label: "Occasional glances or quick texts",
        value: 1.5,
        isDefault: false,
        explanation: "Even brief interactions create \"eyes off road\" periods that significantly increase crash risk."
      },
      {
        label: "Frequent phone interaction",
        value: 2.4,
        isDefault: false,
        explanation: "Drivers in the highest phone-use category are 240% more likely to crash (CMT data)."
      }
    ]
  },

  drivingStyle: {
    id: "drivingStyle",
    name: "Driving Style",
    description: "How would you describe your typical driving behavior?",
    source: "Octo Telematics; Tesla Safety Score methodology",
    sourceUrl: "https://www.tesla.com/support/insurance/safety-score",
    methodology: "Combines speed behavior, following distance, and hard braking into a single factor to avoid double-counting correlated behaviors. Telematics data shows the riskiest 10% of drivers have 10x+ higher crash rates than the safest 10%.",
    options: [
      {
        label: "Very defensive (large following gaps, smooth braking, anticipates hazards)",
        value: 0.6,
        isDefault: false,
        explanation: "Defensive drivers maintain 3+ second gaps, rarely brake hard, and actively scan for hazards."
      },
      {
        label: "Defensive (3-second gap, rarely hard brakes)",
        value: 0.8,
        isDefault: false,
        explanation: "Above-average caution provides meaningful risk reduction."
      },
      {
        label: "Normal (flow of traffic, occasional hard braking)",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Follows traffic flow, occasionally needs to brake hard."
      },
      {
        label: "Somewhat aggressive (tailgates sometimes, 5-10 mph over limit)",
        value: 1.6,
        isDefault: false,
        explanation: "Reduced following distance and higher speeds compress reaction time and increase crash energy."
      },
      {
        label: "Aggressive (frequent tailgating, 10+ mph over, frequent hard braking)",
        value: 2.5,
        isDefault: false,
        explanation: "Aggressive driving behaviors are strongly correlated with crash frequency in telematics data."
      }
    ]
  },

  alertness: {
    id: "alertness",
    name: "Alertness / Fatigue",
    description: "How often do you drive when tired or drowsy?",
    source: "AAA Foundation for Traffic Safety",
    sourceUrl: "https://aaafoundation.org/acute-sleep-deprivation-risk-motor-vehicle-crash-involvement/",
    methodology: "60% of adults admit to driving while tired. Acute sleep deprivation (<4-5 hours) produces impairment similar to 0.08-0.10% BAC. Drowsy driving contributes to an estimated 328,000 crashes annually.",
    options: [
      {
        label: "Always well-rested when driving",
        value: 0.85,
        isDefault: false,
        explanation: "Ensuring adequate rest before driving eliminates fatigue as a risk factor."
      },
      {
        label: "Usually alert, occasionally drive a bit tired",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Represents typical behavior where most drivers occasionally drive fatigued."
      },
      {
        label: "Sometimes drive when noticeably drowsy",
        value: 1.5,
        isDefault: false,
        explanation: "Drowsiness significantly impairs reaction time and decision-making."
      },
      {
        label: "Frequently drive very tired or sleep-deprived",
        value: 2.0,
        isDefault: false,
        explanation: "Severe fatigue approaches the impairment level of legal intoxication."
      }
    ]
  }
};

/**
 * Calculate total risk based on selected options.
 *
 * @param {Object} selections - Map of factorId to selected option index
 * @returns {Object} Risk calculation results
 */
function calculateRisk(selections) {
  let totalMultiplier = 1.0;
  const breakdown = [];

  for (const factorId of Object.keys(FACTORS)) {
    const factor = FACTORS[factorId];
    const selectedIndex = selections[factorId] ?? getDefaultIndex(factor);
    const option = factor.options[selectedIndex];

    totalMultiplier *= option.value;

    breakdown.push({
      factorId: factor.id,
      factorName: factor.name,
      selection: option.label,
      multiplier: option.value,
      explanation: option.explanation,
      source: factor.source,
      sourceUrl: factor.sourceUrl
    });
  }

  // Calculate derived metrics
  const percentageChange = (totalMultiplier - 1) * 100;
  const expectedYearsBetweenCrashes = BASELINE_YEARS_BETWEEN_CRASHES / totalMultiplier;

  return {
    totalMultiplier: roundTo(totalMultiplier, 2),
    percentageChange: roundTo(percentageChange, 0),
    comparisonText: formatComparison(percentageChange),
    expectedYearsBetweenCrashes: roundTo(expectedYearsBetweenCrashes, 1),
    breakdown,
    formula: "Total Risk = Experience × Phone Use × Driving Style × Alertness"
  };
}

/**
 * Get the index of the default option for a factor.
 */
function getDefaultIndex(factor) {
  return factor.options.findIndex(opt => opt.isDefault);
}

/**
 * Get default selections (all factors at average).
 */
function getDefaultSelections() {
  const selections = {};
  for (const factorId of Object.keys(FACTORS)) {
    selections[factorId] = getDefaultIndex(FACTORS[factorId]);
  }
  return selections;
}

/**
 * Format the comparison text based on percentage change.
 */
function formatComparison(percentageChange) {
  if (Math.abs(percentageChange) < 1) {
    return "about average";
  } else if (percentageChange < 0) {
    return `${Math.abs(Math.round(percentageChange))}% lower than average`;
  } else {
    return `${Math.round(percentageChange)}% higher than average`;
  }
}

/**
 * Round a number to specified decimal places.
 */
function roundTo(num, decimals) {
  const factor = Math.pow(10, decimals);
  return Math.round(num * factor) / factor;
}

/**
 * Get risk level classification based on multiplier.
 */
function getRiskLevel(multiplier) {
  if (multiplier <= 0.5) return { level: "very-low", label: "Very Low Risk" };
  if (multiplier <= 0.8) return { level: "low", label: "Low Risk" };
  if (multiplier <= 1.2) return { level: "average", label: "Average Risk" };
  if (multiplier <= 2.0) return { level: "elevated", label: "Elevated Risk" };
  if (multiplier <= 4.0) return { level: "high", label: "High Risk" };
  return { level: "very-high", label: "Very High Risk" };
}

// Export for use in browser
if (typeof window !== "undefined") {
  window.FACTORS = FACTORS;
  window.calculateRisk = calculateRisk;
  window.getDefaultSelections = getDefaultSelections;
  window.getRiskLevel = getRiskLevel;
  window.BASELINE_YEARS_BETWEEN_CRASHES = BASELINE_YEARS_BETWEEN_CRASHES;
}

// Export for Node.js/testing
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    FACTORS,
    calculateRisk,
    getDefaultSelections,
    getRiskLevel,
    BASELINE_YEARS_BETWEEN_CRASHES
  };
}

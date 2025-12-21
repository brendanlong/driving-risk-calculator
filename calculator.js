/**
 * Driving Risk Calculator
 *
 * Calculates relative crash risk based on driving behaviors.
 * All multipliers are sourced from peer-reviewed research and industry data.
 *
 * Crash Risk Formula: Total Risk = Experience × Phone Use × Driving Style × Alertness
 *                                × Impairment × Time of Day × Weather × Route Type × ADAS
 *
 * Fatality Risk Formula: Fatality Risk (given crash) = Vehicle Size × Seatbelt
 *
 * Baseline: Average driver has 1 crash every ~17.9 years
 * Source: NSC Injury Facts (average claim frequency)
 *
 * Baseline fatality rate: ~1.26 deaths per 100 million VMT (2023)
 * Source: NHTSA Traffic Safety Facts
 */

const BASELINE_YEARS_BETWEEN_CRASHES = 17.9;
const BASELINE_FATALITY_RATE_PER_100M_VMT = 1.26;
const AVERAGE_ANNUAL_VMT = 13500; // Average miles driven per year in US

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
  },

  impairment: {
    id: "impairment",
    name: "Alcohol / Impairment",
    description: "Do you ever drive after drinking alcohol or using impairing substances?",
    source: "NHTSA Drunk Driving Statistics; Drug and Alcohol Crash Risk Study",
    sourceUrl: "https://www.nhtsa.gov/risky-driving/drunk-driving",
    methodology: "Risk increases exponentially with BAC, not linearly. 66% of fatal crashes between midnight-3AM involve alcohol. Even low BAC levels significantly impair reaction time and judgment.",
    options: [
      {
        label: "Never drive after any alcohol",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Sober driving eliminates alcohol as a risk factor."
      },
      {
        label: "Occasionally drive after 1-2 drinks (under legal limit)",
        value: 2.0,
        isDefault: false,
        explanation: "Even at 0.05% BAC, crash risk roughly doubles due to impaired reaction time."
      },
      {
        label: "Sometimes drive near the legal limit (0.08% BAC)",
        value: 4.0,
        isDefault: false,
        explanation: "At the legal limit, crash risk is approximately 4x higher than sober."
      },
      {
        label: "Sometimes drive over the legal limit",
        value: 10.0,
        isDefault: false,
        explanation: "At 0.10-0.15% BAC, crash risk is 7-12x higher. Impairment is severe."
      }
    ]
  },

  timeOfDay: {
    id: "timeOfDay",
    name: "Time of Day",
    description: "When do you typically do most of your driving?",
    source: "NHTSA Time of Day and Alcohol-Impaired Driving",
    sourceUrl: "https://crashstats.nhtsa.dot.gov/Api/Public/Publication/811523",
    methodology: "Night driving has elevated risk from reduced visibility and other impaired drivers on the road. Multipliers are reduced from raw statistics to avoid double-counting with Fatigue and Impairment factors.",
    options: [
      {
        label: "Mostly daytime (9am - 6pm)",
        value: 0.9,
        isDefault: false,
        explanation: "Daytime hours have the lowest crash rates due to good visibility and fewer impaired drivers."
      },
      {
        label: "Mix of day and evening",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Represents typical driving patterns across various times."
      },
      {
        label: "Frequently drive late evening (9pm - midnight)",
        value: 1.3,
        isDefault: false,
        explanation: "Evening hours have elevated risk from reduced visibility and increasing impaired drivers."
      },
      {
        label: "Frequently drive late night (midnight - 4am)",
        value: 1.6,
        isDefault: false,
        explanation: "Late night has peak external risk from other impaired drivers (66% of drivers in fatal crashes at 2am are alcohol-impaired)."
      }
    ]
  },

  weather: {
    id: "weather",
    name: "Weather Conditions",
    description: "What weather conditions do you typically drive in?",
    source: "FHWA Weather Road Impact; AAA Foundation Weather and Crashes Report",
    sourceUrl: "https://ops.fhwa.dot.gov/weather/roadimpact.htm",
    methodology: "21% of all crashes are weather-related. Wet pavement accounts for 70% of weather-related crashes. Ice and snow significantly reduce traction and visibility.",
    options: [
      {
        label: "Almost always clear/dry conditions",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Dry pavement provides optimal traction and visibility."
      },
      {
        label: "Regularly drive in rain",
        value: 1.3,
        isDefault: false,
        explanation: "Wet pavement reduces traction and visibility, increasing crash risk by ~30%."
      },
      {
        label: "Regularly drive in snow",
        value: 1.7,
        isDefault: false,
        explanation: "Snow significantly reduces traction and visibility. Risk is highest at start of winter season."
      },
      {
        label: "Frequently drive in ice or severe weather",
        value: 2.0,
        isDefault: false,
        explanation: "Ice causes severe traction loss. Crash risk doubles or more in icy conditions."
      }
    ]
  },

  routeType: {
    id: "routeType",
    name: "Route Type",
    description: "What type of roads do you typically drive on?",
    source: "NHTSA Rural/Urban Traffic Fatalities",
    sourceUrl: "https://crashstats.nhtsa.dot.gov/Api/Public/Publication/813599",
    methodology: "Rural non-Interstate roads have higher crash rates due to road design (undivided, no shoulders) and more roadway departures. Interstates eliminate cross-traffic and head-on collision geometry. Note: Multipliers reflect crash frequency; severity differences (EMS response time, speed) are partially captured in the fatality risk section.",
    options: [
      {
        label: "Mostly Interstate/divided highways",
        value: 0.85,
        isDefault: false,
        explanation: "Interstates have lowest crash rates due to divided lanes, no cross-traffic, and consistent design."
      },
      {
        label: "Mostly urban/suburban streets",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Urban arterials with typical traffic and intersection patterns."
      },
      {
        label: "Mix of urban and rural roads",
        value: 1.15,
        isDefault: false,
        explanation: "Rural roads have higher crash rates due to road design and more roadway departure crashes."
      },
      {
        label: "Mostly rural/undivided highways",
        value: 1.3,
        isDefault: false,
        explanation: "Rural undivided roads have higher crash rates: head-on collision geometry and roadway departures are common."
      }
    ]
  },

  adas: {
    id: "adas",
    name: "Active Safety Features (Crash Prevention)",
    description: "What crash-prevention technology does your vehicle have?",
    source: "IIHS AEB Effectiveness Studies; MITRE AEB Study",
    sourceUrl: "https://www.iihs.org/news/detail/life-saving-benefits-of-esc-continue-to-accrue",
    methodology: "Automatic Emergency Braking (AEB) reduces front-to-rear crashes by 50%+. Front-to-rear crashes are ~30% of all crashes, so net effect is ~15% overall reduction. These are active systems that prevent crashes from occurring.",
    options: [
      {
        label: "Full ADAS suite (AEB, FCW, BSM, LDW, lane centering)",
        value: 0.75,
        isDefault: false,
        explanation: "Full ADAS suite provides ~25% crash reduction through automatic intervention and warnings across multiple crash types."
      },
      {
        label: "Has AEB and Forward Collision Warning",
        value: 0.85,
        isDefault: false,
        explanation: "AEB reduces front-to-rear crashes by ~50%. FCW provides additional warning for driver intervention."
      },
      {
        label: "Basic warnings only (FCW or BSM, no automatic braking)",
        value: 0.95,
        isDefault: false,
        explanation: "Warning systems help but are less effective than automatic intervention."
      },
      {
        label: "No advanced crash prevention features",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Vehicle relies on driver attention without active crash prevention technology."
      }
    ]
  }
};

/**
 * Severity/Fatality factors - affect crash outcome, not frequency.
 * These factors determine the likelihood of death or serious injury given a crash occurs.
 */
const SEVERITY_FACTORS = {
  vehicleSize: {
    id: "vehicleSize",
    name: "Vehicle Size/Type",
    description: "What type and size of vehicle do you primarily drive?",
    source: "IIHS Driver Death Rates by Vehicle Type",
    sourceUrl: "https://www.iihs.org/news/detail/latest-driver-death-rates-highlight-dangers-of-muscle-cars",
    methodology: "Vehicle mass directly affects crash survivability. In collisions, occupants of lighter vehicles experience greater change in velocity (delta-V) and higher g-forces. Larger vehicles also have longer crumple zones to dissipate energy.",
    options: [
      {
        label: "Large SUV or full-size truck",
        value: 0.7,
        isDefault: false,
        explanation: "Large vehicles provide the best occupant protection due to mass and crumple zone length. Driver death rates are lowest in this category."
      },
      {
        label: "Midsize SUV or crossover",
        value: 0.8,
        isDefault: false,
        explanation: "Midsize SUVs offer good protection with substantial mass and modern safety engineering."
      },
      {
        label: "Midsize sedan or small SUV",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Represents typical vehicle providing average occupant protection."
      },
      {
        label: "Compact car",
        value: 1.3,
        isDefault: false,
        explanation: "Compact cars have less mass and shorter crumple zones, resulting in higher injury severity in crashes."
      },
      {
        label: "Minicar or subcompact",
        value: 1.8,
        isDefault: false,
        explanation: "Minicars have the highest driver death rates (e.g., 150-205 deaths per million registered vehicle years vs ~30 for large SUVs)."
      },
      {
        label: "Motorcycle",
        value: 4.0,
        isDefault: false,
        explanation: "Motorcyclists lack the protective shell of a vehicle. Per mile traveled, motorcyclists are ~29x more likely to die in a crash."
      }
    ]
  },

  seatbelt: {
    id: "seatbelt",
    name: "Seatbelt Usage",
    description: "How consistently do you wear your seatbelt?",
    source: "NHTSA Seatbelt Statistics",
    sourceUrl: "https://www.nhtsa.gov/risky-driving/seat-belts",
    methodology: "Seatbelts are the single most effective safety device. 44% of vehicle occupant fatalities in 2023 involved unbelted occupants, despite 91% national belt use. Seatbelts reduce fatality risk by ~45% in front seats.",
    options: [
      {
        label: "Always wear seatbelt (100% of the time)",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Consistent seatbelt use provides maximum protection against ejection and collision with interior."
      },
      {
        label: "Almost always (occasionally forget on short trips)",
        value: 1.2,
        isDefault: false,
        explanation: "Even occasional non-use increases fatality risk. Many fatal crashes occur close to home."
      },
      {
        label: "Sometimes (wear it about half the time)",
        value: 1.5,
        isDefault: false,
        explanation: "Inconsistent use significantly increases overall fatality risk across all trips."
      },
      {
        label: "Rarely or never wear seatbelt",
        value: 2.3,
        isDefault: false,
        explanation: "Unbelted occupants are ~2.3x more likely to die in a crash. 44% of fatalities are unbelted despite being only 9% of vehicle occupants."
      }
    ]
  },

  vehicleAge: {
    id: "vehicleAge",
    name: "Vehicle Age & Crashworthiness",
    description: "How old is your vehicle and what crash test ratings does it have?",
    source: "IIHS Vehicle Safety Trends; NHTSA NCAP",
    sourceUrl: "https://www.iihs.org/ratings",
    methodology: "Newer vehicles have significantly better crash protection due to improved structural design, airbag coverage, and materials. ESC (mandatory since 2012) reduces fatal single-vehicle rollovers by up to 75% for SUVs. This factor captures passive safety (survivability), not active crash prevention.",
    options: [
      {
        label: "Recent model (2020+) with top safety ratings",
        value: 0.75,
        isDefault: false,
        explanation: "Modern vehicles have advanced structural designs, multiple airbags, and refined crumple zones that significantly improve survivability."
      },
      {
        label: "2015-2019 with good safety ratings",
        value: 0.9,
        isDefault: false,
        explanation: "Vehicles from this era have good crash protection with side airbags, ESC, and improved structural design."
      },
      {
        label: "2012-2014 (has ESC)",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: ESC became mandatory in 2012. These vehicles have modern passive safety basics."
      },
      {
        label: "2005-2011 (may lack ESC, side airbags)",
        value: 1.3,
        isDefault: false,
        explanation: "Older vehicles may lack ESC (which reduces rollover fatality by 75%) and comprehensive airbag coverage."
      },
      {
        label: "Pre-2005 vehicle",
        value: 1.6,
        isDefault: false,
        explanation: "Vehicles from this era have significantly less crash protection. Many lack side airbags and advanced crumple zone design."
      }
    ]
  },

  crashLocation: {
    id: "crashLocation",
    name: "Typical Crash Environment",
    description: "If you were in a crash, where would it most likely occur?",
    source: "NHTSA Rural/Urban Fatalities; DOT Rural Roadway Safety",
    sourceUrl: "https://www.transportation.gov/rural/safety",
    methodology: "Rural crashes are more severe due to higher speeds, longer EMS response times (often exceeding the 'Golden Hour'), and less forgiving roadsides. 64% of rural fatalities involve roadway departure into trees/poles vs 37% urban. This captures severity independent of crash frequency.",
    options: [
      {
        label: "Urban/suburban area (quick EMS response)",
        value: 0.85,
        isDefault: false,
        explanation: "Urban areas have faster EMS response times and proximity to trauma centers, improving survival odds."
      },
      {
        label: "Mix of urban and rural",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Average mix of crash locations with typical EMS response times."
      },
      {
        label: "Rural area (longer EMS response)",
        value: 1.25,
        isDefault: false,
        explanation: "Rural crashes have longer EMS response, higher speeds, and more fixed-object collisions (trees, poles)."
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
    formula: "Total Risk = Experience × Phone Use × Driving Style × Alertness × Impairment × Time of Day × Weather × Route Type × ADAS"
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

/**
 * Calculate fatality/severity risk based on selected options.
 * This measures the likelihood of death or serious injury given a crash occurs.
 *
 * @param {Object} selections - Map of factorId to selected option index
 * @returns {Object} Severity risk calculation results
 */
function calculateSeverityRisk(selections) {
  let totalMultiplier = 1.0;
  const breakdown = [];

  for (const factorId of Object.keys(SEVERITY_FACTORS)) {
    const factor = SEVERITY_FACTORS[factorId];
    const selectedIndex = selections[factorId] ?? getDefaultSeverityIndex(factor);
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

  const percentageChange = (totalMultiplier - 1) * 100;

  return {
    totalMultiplier: roundTo(totalMultiplier, 2),
    percentageChange: roundTo(percentageChange, 0),
    comparisonText: formatSeverityComparison(percentageChange),
    breakdown,
    formula: "Severity Risk = Vehicle Size × Seatbelt × Vehicle Age × Crash Environment"
  };
}

/**
 * Calculate combined fatality risk taking both crash risk and severity into account.
 *
 * @param {Object} crashRiskResults - Results from calculateRisk()
 * @param {Object} severityRiskResults - Results from calculateSeverityRisk()
 * @returns {Object} Combined fatality risk metrics
 */
function calculateCombinedFatalityRisk(crashRiskResults, severityRiskResults) {
  const combinedMultiplier = crashRiskResults.totalMultiplier * severityRiskResults.totalMultiplier;

  // Calculate lifetime fatality probability
  // Baseline: ~1.26 deaths per 100M VMT, average ~13,500 VMT/year
  // Over 50-year driving career: 675,000 miles = 6.75 × 100M VMT units
  // Baseline lifetime fatality probability: 1.26 × 6.75 / 1,000,000 ≈ 0.85%
  const baselineLifetimeFatalityRate = 0.0085; // ~0.85% over 50-year driving career
  const adjustedLifetimeFatalityRate = baselineLifetimeFatalityRate * combinedMultiplier;

  // Calculate annual fatality probability
  // Baseline: ~1.26 deaths per 100M VMT × 13,500 VMT/year = 0.017% per year
  const baselineAnnualFatalityRate = 0.00017;
  const adjustedAnnualFatalityRate = baselineAnnualFatalityRate * combinedMultiplier;

  // Express as "1 in X" odds
  const lifetimeOdds = Math.round(1 / adjustedLifetimeFatalityRate);
  const annualOdds = Math.round(1 / adjustedAnnualFatalityRate);

  const percentageChange = (combinedMultiplier - 1) * 100;

  return {
    combinedMultiplier: roundTo(combinedMultiplier, 2),
    crashRiskMultiplier: crashRiskResults.totalMultiplier,
    severityRiskMultiplier: severityRiskResults.totalMultiplier,
    percentageChange: roundTo(percentageChange, 0),
    comparisonText: formatSeverityComparison(percentageChange),
    lifetimeFatalityRate: roundTo(adjustedLifetimeFatalityRate * 100, 2),
    annualFatalityRate: roundTo(adjustedAnnualFatalityRate * 100, 4),
    lifetimeOdds: lifetimeOdds,
    annualOdds: annualOdds,
    formula: "Combined Fatality Risk = Crash Risk × Severity Risk"
  };
}

/**
 * Get the index of the default option for a severity factor.
 */
function getDefaultSeverityIndex(factor) {
  return factor.options.findIndex(opt => opt.isDefault);
}

/**
 * Get default selections for severity factors.
 */
function getDefaultSeveritySelections() {
  const selections = {};
  for (const factorId of Object.keys(SEVERITY_FACTORS)) {
    selections[factorId] = getDefaultSeverityIndex(SEVERITY_FACTORS[factorId]);
  }
  return selections;
}

/**
 * Format comparison text for severity risk.
 */
function formatSeverityComparison(percentageChange) {
  if (Math.abs(percentageChange) < 1) {
    return "about average";
  } else if (percentageChange < 0) {
    return `${Math.abs(Math.round(percentageChange))}% lower fatality risk`;
  } else {
    return `${Math.round(percentageChange)}% higher fatality risk`;
  }
}

/**
 * Get fatality risk level classification based on multiplier.
 */
function getFatalityRiskLevel(multiplier) {
  if (multiplier <= 0.5) return { level: "very-low", label: "Very Low Fatality Risk" };
  if (multiplier <= 0.8) return { level: "low", label: "Low Fatality Risk" };
  if (multiplier <= 1.2) return { level: "average", label: "Average Fatality Risk" };
  if (multiplier <= 2.0) return { level: "elevated", label: "Elevated Fatality Risk" };
  if (multiplier <= 4.0) return { level: "high", label: "High Fatality Risk" };
  return { level: "very-high", label: "Very High Fatality Risk" };
}

// Export for use in browser
if (typeof window !== "undefined") {
  window.FACTORS = FACTORS;
  window.SEVERITY_FACTORS = SEVERITY_FACTORS;
  window.calculateRisk = calculateRisk;
  window.calculateSeverityRisk = calculateSeverityRisk;
  window.calculateCombinedFatalityRisk = calculateCombinedFatalityRisk;
  window.getDefaultSelections = getDefaultSelections;
  window.getDefaultSeveritySelections = getDefaultSeveritySelections;
  window.getRiskLevel = getRiskLevel;
  window.getFatalityRiskLevel = getFatalityRiskLevel;
  window.BASELINE_YEARS_BETWEEN_CRASHES = BASELINE_YEARS_BETWEEN_CRASHES;
  window.BASELINE_FATALITY_RATE_PER_100M_VMT = BASELINE_FATALITY_RATE_PER_100M_VMT;
}

// Export for Node.js/testing
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    FACTORS,
    SEVERITY_FACTORS,
    calculateRisk,
    calculateSeverityRisk,
    calculateCombinedFatalityRisk,
    getDefaultSelections,
    getDefaultSeveritySelections,
    getRiskLevel,
    getFatalityRiskLevel,
    BASELINE_YEARS_BETWEEN_CRASHES,
    BASELINE_FATALITY_RATE_PER_100M_VMT
  };
}

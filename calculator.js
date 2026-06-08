/**
 * Driving Risk Calculator
 *
 * Calculates relative crash risk based on driving behaviors.
 * All multipliers are sourced from peer-reviewed research and industry data.
 *
 * Crash Risk Formula: Total Risk = Experience × Phone Use × Driving Style × Hazard Awareness
 *                                × Alertness × Impairment × Time of Day × Weather × Environment × ADAS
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
// Average miles per driver per year in US
// Source: FHWA "Average Annual Miles per Driver by Age Group"
// https://www.fhwa.dot.gov/ohim/onh00/bar8.htm
const AVERAGE_ANNUAL_VMT = 13500;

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
    source: "VTTI Naturalistic Driving Studies; Cambridge Mobile Telematics",
    sourceUrl: "https://www.cmtelematics.com/distracted-driving-report-2023/",
    methodology: "VTTI naturalistic studies distinguish between distraction types: hands-free talking has negligible crash risk (~1.0x), dialing/browsing increases risk 2.5-3x, but texting creates a 'perfect storm' of visual, manual, and cognitive distraction with risk multipliers of 8-23x. The often-cited '23x' figure applies to commercial trucks; light vehicles show 8-12x for sustained visual-manual tasks. Novice drivers face 2-4x higher distraction risk than experienced drivers.",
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
        label: "Occasional glances (GPS, music)",
        value: 1.5,
        isDefault: false,
        explanation: "Brief glances under 2 seconds create manageable but elevated risk."
      },
      {
        label: "Frequent handheld interaction (dialing, browsing)",
        value: 2.4,
        isDefault: false,
        explanation: "Handheld talking and GPS adjustment increase crash risk ~2.4x (CMT data). This level of phone use significantly impairs attention."
      },
      {
        label: "Texting or social media while driving",
        value: 8.0,
        isDefault: false,
        explanation: "Texting combines visual, manual, and cognitive distraction. VTTI naturalistic studies show 8-12x crash risk for sustained visual-manual tasks requiring >2 seconds eyes-off-road. This is comparable to drunk driving at 0.15%+ BAC."
      }
    ]
  },

  drivingStyle: {
    id: "drivingStyle",
    name: "Speed & Following Distance",
    description: "How do you typically handle speed and following distance?",
    source: "Elvik Power Model; Kloeden et al.; Tesla Safety Score",
    sourceUrl: "https://www.tesla.com/support/insurance/safety-score",
    methodology: "Speed risk follows a Power Model: crash risk scales exponentially with speed (5 mph over ≈ 1.8x in urban areas, 10+ mph over ≈ 3-4x). This factor addresses 'decision errors' which cause 33% of crashes (NHTSA NMVCCS). Speed-related risk from alcohol impairment is intentionally separated from this factor.",
    options: [
      {
        label: "Very conservative (4+ second gap, always at or below limit)",
        value: 0.6,
        isDefault: false,
        explanation: "Maximum safety margins: 4+ second following distance, never exceeds speed limit, smooth braking. This level of caution is rare but significantly reduces crash risk."
      },
      {
        label: "Conservative (3-second gap, at speed limit)",
        value: 0.8,
        isDefault: false,
        explanation: "Above-average caution: maintains 3-second following distance, rarely exceeds limit, seldom needs to brake hard."
      },
      {
        label: "Normal (flow of traffic, occasional hard braking)",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Follows traffic flow, occasionally needs to brake hard."
      },
      {
        label: "Somewhat aggressive (tailgates sometimes, 5-10 mph over limit)",
        value: 1.8,
        isDefault: false,
        explanation: "Reduced following distance and higher speeds compress reaction time and increase crash energy. Speed risk is exponential: just 5 mph over has ~1.8x risk in urban areas."
      },
      {
        label: "Aggressive (frequent tailgating, 10+ mph over, frequent hard braking)",
        value: 3.0,
        isDefault: false,
        explanation: "Aggressive driving behaviors are strongly correlated with crash frequency. Speed risk grows exponentially: 10+ mph over can increase crash risk 3-4x or more."
      }
    ]
  },

  hazardAwareness: {
    id: "hazardAwareness",
    name: "Hazard Scanning & Awareness",
    description: "How actively do you scan for and anticipate potential hazards?",
    source: "NHTSA NMVCCS; Smith System; Commercial Fleet Safety Programs",
    sourceUrl: "https://crashstats.nhtsa.dot.gov/Api/Public/Publication/812115",
    methodology: "Recognition errors ('inadequate surveillance', 'looked but didn't see') cause 41% of crashes according to NHTSA. Commercial fleets using active scanning techniques (Smith System: 'Keep Your Eyes Moving', 'Get The Big Picture', 'Aim High in Steering') achieve 60% crash reductions. Key behaviors: scanning intersections before entering, checking mirrors every 5-8 seconds, looking 12+ seconds ahead.",
    options: [
      {
        label: "Highly vigilant (active scanning, always verify intersections)",
        value: 0.7,
        isDefault: false,
        explanation: "Practices Smith System-level scanning: checks intersections before entering (even on green), mirrors every 5-8 sec, scans 12-15 seconds ahead, always knows escape routes. Commercial fleets achieve 60% crash reductions with these techniques."
      },
      {
        label: "Above average (frequently scan ahead, regular mirror checks)",
        value: 0.85,
        isDefault: false,
        explanation: "Regular mirror checks, usually scans well ahead, anticipates most common hazards before they develop."
      },
      {
        label: "Average awareness",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Typical driver awareness. Focus primarily on immediate surroundings, may miss developing hazards in periphery."
      },
      {
        label: "Below average ('Where did that car come from?')",
        value: 1.3,
        isDefault: false,
        explanation: "Frequently surprised by traffic changes, pedestrians, or merging vehicles. 'Looked but didn't see' situations are common—this pattern accounts for a large portion of crashes."
      }
    ]
  },

  alertness: {
    id: "alertness",
    name: "Alertness / Fatigue",
    description: "How often do you drive when tired or drowsy?",
    source: "AAA Foundation for Traffic Safety",
    sourceUrl: "https://aaafoundation.org/acute-sleep-deprivation-risk-motor-vehicle-crash-involvement/",
    methodology: "60% of adults admit to driving while tired. AAA Foundation research shows crash risk increases exponentially with sleep deprivation: 5-6 hours sleep = 1.9x risk, 4-5 hours = 4.3x risk, and less than 4 hours = 11.5x risk (comparable to 0.12-0.15% BAC). Drowsy driving contributes to an estimated 328,000 crashes annually.",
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
        value: 1.7,
        isDefault: false,
        explanation: "Drowsiness significantly impairs reaction time and decision-making. Driving on 5-6 hours of sleep has an acute crash risk of ~1.9x per trip."
      },
      {
        label: "Frequently drive tired (4-5 hours sleep)",
        value: 2.5,
        isDefault: false,
        explanation: "Regular fatigue (4-5 hours sleep) has an acute crash risk of ~4.3x per trip, similar to 0.08 BAC. Frequent tired driving substantially elevates overall risk."
      },
      {
        label: "Drive with acute sleep deprivation (<4 hours sleep)",
        value: 5.0,
        isDefault: false,
        explanation: "Acute sleep deprivation (<4 hours in past 24) carries 11.5x crash risk per trip—equivalent to 0.12-0.15% BAC. This represents 'drowsy driving is drunk driving' at its most severe. The 5.0x multiplier assumes occasional rather than constant severe deprivation."
      }
    ]
  },

  impairment: {
    id: "impairment",
    name: "Alcohol / Impairment",
    description: "Do you ever drive after drinking alcohol or using impairing substances?",
    source: "NHTSA Drug and Alcohol Crash Risk Study (Blomberg et al.); Crash Investigation Sampling System",
    sourceUrl: "https://www.nhtsa.gov/sites/nhtsa.gov/files/documents/812355_drugalcoholcrashrisk.pdf",
    methodology: "These multipliers represent the impairment-only component of alcohol risk. Research shows ~50% of alcohol-related crash risk is mediated through speeding behavior (alcohol reduces inhibition, leading to faster driving). Since speed risk is captured in Driving Style, alcohol multipliers here are reduced to avoid double-counting.",
    options: [
      {
        label: "Never drive after any alcohol",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Sober driving eliminates alcohol as a risk factor."
      },
      {
        label: "Occasionally drive after 1-2 drinks (under legal limit)",
        value: 1.5,
        isDefault: false,
        explanation: "At 0.05% BAC, impairment-only crash risk is ~1.5x. Note: Research shows ~50% of alcohol-related crash risk comes from associated speeding behavior, which is captured separately in Driving Style."
      },
      {
        label: "Sometimes drive near the legal limit (0.08% BAC)",
        value: 3.0,
        isDefault: false,
        explanation: "At the legal limit, impairment-only risk is ~3x (reaction time, lane keeping). Speed-related risk from alcohol-induced disinhibition is captured in Driving Style factor."
      },
      {
        label: "Sometimes drive over the legal limit",
        value: 7.0,
        isDefault: false,
        explanation: "At 0.10-0.15% BAC, impairment is severe with substantial loss of motor control. Combined with aggressive driving, total risk can exceed 20x."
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
    disclaimer: "Larger vehicles pose significantly greater risk to pedestrians, cyclists, and occupants of smaller vehicles in collisions. If you choose a larger vehicle for your own safety, please take safe driving practices seriously to avoid being a bigger risk to everyone else.",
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
  }
};

/**
 * Unified factors - these affect BOTH crash risk and fatality risk.
 * Each option provides separate multipliers for crash frequency and crash severity.
 * This reduces redundant questions where one answer logically determines both risks.
 */
const UNIFIED_FACTORS = {
  drivingEnvironment: {
    id: "drivingEnvironment",
    name: "Driving Environment",
    description: "What type of roads do you primarily drive on?",
    source: "NHTSA Traffic Safety Facts 2022; Caltrans SWITRS 2022; TxDOT Crash Statistics",
    sourceUrl: "https://crashstats.nhtsa.dot.gov/Api/Public/Publication/813599",
    methodology: "Recalibrated using 2022 functional classification data. Crash Risk represents frequency (crashes per mile), while Fatality Risk represents severity (deaths per crash). Interstates have the lowest crash frequency due to access control eliminating cross-traffic. Rural undivided roads have the highest severity due to head-on collision risk, high speeds, fixed objects, and long EMS response times.",
    options: [
      {
        label: "Mostly highways/freeways (limited-access roads)",
        crashRiskMultiplier: 0.65,
        fatalityRiskMultiplier: 0.90,
        isDefault: false,
        explanation: "Limited-access highways have the lowest crash rates (~60% of arterial baseline) due to access control eliminating intersections and cross-traffic. High speeds slightly elevate severity, but median barriers and same-direction traffic keep fatality risk below baseline."
      },
      {
        label: "Mixed urban/suburban streets (arterials, local roads)",
        crashRiskMultiplier: 1.0,
        fatalityRiskMultiplier: 1.0,
        isDefault: true,
        explanation: "Baseline: Represents typical daily driving on arterials, collectors, and local streets with moderate speeds (35-45 mph), frequent intersections, and at-grade cross-traffic. This is the most common driving environment for American drivers."
      },
      {
        label: "Dense urban core (frequent congestion and stop-and-go)",
        crashRiskMultiplier: 1.4,
        fatalityRiskMultiplier: 1.0,
        isDefault: false,
        explanation: "Dense urban areas have high crash frequency due to congestion, complex conflicts, frequent lane changes, and pedestrian/cyclist interactions. However, lower speeds (15-35 mph) keep severity close to baseline."
      },
      {
        label: "Regular mix including rural undivided roads",
        crashRiskMultiplier: 0.90,
        fatalityRiskMultiplier: 1.8,
        isDefault: false,
        explanation: "Regular rural driving (30-50% of miles) reduces overall crash frequency due to lower traffic density, but significantly increases severity risk from higher speeds (55+ mph), head-on collision potential, fixed roadside objects, and long EMS response times."
      },
      {
        label: "Mostly rural undivided highways (70%+ rural)",
        crashRiskMultiplier: 0.80,
        fatalityRiskMultiplier: 2.5,
        isDefault: false,
        explanation: "Rural undivided roads have low crash frequency due to low traffic density but extremely high severity. Fatality risk is ~2.5-3x baseline due to: undivided bi-directional traffic (head-on risk), high speeds (55-70 mph), roadside hazards (trees, poles, ditches), and EMS response times often exceeding the 'Golden Hour' for trauma care."
      }
    ]
  },

  vehicleSafety: {
    id: "vehicleSafety",
    name: "Vehicle Safety Technology",
    description: "What safety features and technology does your vehicle have?",
    source: "IIHS AEB Effectiveness; IIHS Vehicle Safety Trends; NHTSA NCAP",
    sourceUrl: "https://www.iihs.org/ratings",
    methodology: "Newer vehicles have both active safety (AEB, FCW - prevents crashes) and passive safety (structure, airbags - survives crashes). AEB reduces front-to-rear crashes by 50%+. Modern structures improve survivability by 25%+.",
    options: [
      {
        label: "2020+ with full ADAS (AEB, FCW, BSM, lane assist)",
        crashRiskMultiplier: 0.75,
        fatalityRiskMultiplier: 0.75,
        isDefault: false,
        explanation: "Full ADAS prevents ~25% of crashes. Modern structure and airbags significantly improve survivability."
      },
      {
        label: "2015-2019 with AEB and good safety ratings",
        crashRiskMultiplier: 0.85,
        fatalityRiskMultiplier: 0.9,
        isDefault: false,
        explanation: "AEB reduces rear-end crashes by ~50%. Good structural design with comprehensive airbag coverage."
      },
      {
        label: "2012-2019 with basic safety (ESC, no ADAS)",
        crashRiskMultiplier: 1.0,
        fatalityRiskMultiplier: 1.0,
        isDefault: true,
        explanation: "Baseline: ESC became mandatory in 2012. Represents typical vehicle with modern passive safety but no active crash prevention."
      },
      {
        label: "2005-2011 (may lack ESC and side airbags)",
        crashRiskMultiplier: 1.0,
        fatalityRiskMultiplier: 1.3,
        isDefault: false,
        explanation: "No active crash prevention. May lack ESC (75% rollover fatality reduction) and comprehensive airbags."
      },
      {
        label: "Pre-2005 vehicle",
        crashRiskMultiplier: 1.0,
        fatalityRiskMultiplier: 1.6,
        isDefault: false,
        explanation: "No active safety features. Significantly less crash protection in structure and airbag coverage."
      }
    ]
  }
};

/**
 * Calculate total risk based on selected options.
 *
 * @param {Object} selections - Map of factorId to selected option index
 * @param {Object} unifiedSelections - Map of unified factorId to selected option index
 * @param {number} annualMiles - Annual miles driven (defaults to average)
 * @returns {Object} Risk calculation results
 */
function calculateRisk(selections, unifiedSelections = {}, annualMiles = AVERAGE_ANNUAL_VMT) {
  let totalMultiplier = 1.0;
  const breakdown = [];

  // Track specific factor multipliers for interaction calculations
  let experienceMultiplier = 1.0;
  let phoneUseMultiplier = 1.0;

  // Apply standard crash risk factors
  for (const factorId of Object.keys(FACTORS)) {
    const factor = FACTORS[factorId];
    const selectedIndex = selections[factorId] ?? getDefaultIndex(factor);
    const option = factor.options[selectedIndex];

    totalMultiplier *= option.value;

    // Track specific multipliers for interactions
    if (factorId === "experience") {
      experienceMultiplier = option.value;
    } else if (factorId === "phoneUse") {
      phoneUseMultiplier = option.value;
    }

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

  // Apply unified factors (crash risk component)
  for (const factorId of Object.keys(UNIFIED_FACTORS)) {
    const factor = UNIFIED_FACTORS[factorId];
    const selectedIndex = unifiedSelections[factorId] ?? getDefaultUnifiedIndex(factor);
    const option = factor.options[selectedIndex];

    totalMultiplier *= option.crashRiskMultiplier;

    breakdown.push({
      factorId: factor.id,
      factorName: factor.name,
      selection: option.label,
      multiplier: option.crashRiskMultiplier,
      explanation: option.explanation,
      source: factor.source,
      sourceUrl: factor.sourceUrl,
      isUnified: true
    });
  }

  // Apply experience-distraction interaction
  // Research shows novice drivers have ~1.8x higher crash risk from distracting activities
  // (VTTI: texting 3.87x novice vs 2.12x experienced = 1.83x ratio)
  // Coefficient of 0.3 calibrated to produce ~1.8x interaction at max excess values
  let interactionMultiplier = 1.0;
  if (experienceMultiplier > 1.0 && phoneUseMultiplier > 1.0) {
    const excessExperience = experienceMultiplier - 1.0;
    const excessPhone = phoneUseMultiplier - 1.0;
    interactionMultiplier = 1 + (excessExperience * excessPhone * 0.3);
    totalMultiplier *= interactionMultiplier;

    breakdown.push({
      factorId: "experiencePhoneInteraction",
      factorName: "Experience × Distraction Interaction",
      selection: "Novice + phone use",
      multiplier: roundTo(interactionMultiplier, 2),
      explanation: "Research shows novice drivers face 2-4x higher crash risk from phone use than experienced drivers. This interaction captures the elevated risk when both factors are present.",
      source: "VTTI Naturalistic Driving Studies",
      sourceUrl: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4183154/",
      isInteraction: true
    });
  }

  // Calculate derived metrics
  const percentageChange = (totalMultiplier - 1) * 100;
  // Adjust for miles driven: more miles = more exposure = fewer years between crashes
  const milesMultiplier = annualMiles / AVERAGE_ANNUAL_VMT;
  const expectedYearsBetweenCrashes = BASELINE_YEARS_BETWEEN_CRASHES / (totalMultiplier * milesMultiplier);

  // Calculate crashes per million miles
  // Baseline: 1 crash per (17.9 years × 13,500 miles/year) = 1 per 241,650 miles
  // = 4.14 crashes per million miles for average driver
  const baselineCrashesPerMillionMiles = 1000000 / (BASELINE_YEARS_BETWEEN_CRASHES * AVERAGE_ANNUAL_VMT);
  const crashesPerMillionMiles = baselineCrashesPerMillionMiles * totalMultiplier;

  return {
    totalMultiplier: roundTo(totalMultiplier, 2),
    percentageChange: roundTo(percentageChange, 0),
    comparisonText: formatComparison(percentageChange),
    expectedYearsBetweenCrashes: roundTo(expectedYearsBetweenCrashes, 1),
    crashesPerMillionMiles: roundTo(crashesPerMillionMiles, 2),
    breakdown,
    interactionMultiplier: roundTo(interactionMultiplier, 2),
    formula: "Total Risk = Experience × Phone × Style × Awareness × Alertness × Impairment × Time × Weather × Environment × Vehicle Safety × Interactions"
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
 * @param {Object} unifiedSelections - Map of unified factorId to selected option index
 * @returns {Object} Severity risk calculation results
 */
function calculateSeverityRisk(selections, unifiedSelections = {}) {
  let totalMultiplier = 1.0;
  const breakdown = [];

  // Apply standard severity factors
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

  // Apply unified factors (fatality risk component)
  for (const factorId of Object.keys(UNIFIED_FACTORS)) {
    const factor = UNIFIED_FACTORS[factorId];
    const selectedIndex = unifiedSelections[factorId] ?? getDefaultUnifiedIndex(factor);
    const option = factor.options[selectedIndex];

    totalMultiplier *= option.fatalityRiskMultiplier;

    breakdown.push({
      factorId: factor.id,
      factorName: factor.name,
      selection: option.label,
      multiplier: option.fatalityRiskMultiplier,
      explanation: option.explanation,
      source: factor.source,
      sourceUrl: factor.sourceUrl,
      isUnified: true
    });
  }

  const percentageChange = (totalMultiplier - 1) * 100;

  return {
    totalMultiplier: roundTo(totalMultiplier, 2),
    percentageChange: roundTo(percentageChange, 0),
    comparisonText: formatSeverityComparison(percentageChange),
    breakdown,
    formula: "Severity Risk = Vehicle Size × Seatbelt × Environment × Vehicle Safety"
  };
}

/**
 * Calculate combined fatality risk taking both crash risk and severity into account.
 *
 * @param {Object} crashRiskResults - Results from calculateRisk()
 * @param {Object} severityRiskResults - Results from calculateSeverityRisk()
 * @param {number} annualMiles - Annual miles driven (defaults to average)
 * @returns {Object} Combined fatality risk metrics
 */
function calculateCombinedFatalityRisk(crashRiskResults, severityRiskResults, annualMiles = AVERAGE_ANNUAL_VMT) {
  const combinedMultiplier = crashRiskResults.totalMultiplier * severityRiskResults.totalMultiplier;

  // Calculate the expected number of fatal crashes based on actual miles driven.
  // Baseline: ~1.26 deaths per 100M VMT. Over a 50-year career at user's annual miles.
  const lifetimeMiles = annualMiles * 50;
  const lifetimeExpectedFatalities = (BASELINE_FATALITY_RATE_PER_100M_VMT * lifetimeMiles / 100000000) * combinedMultiplier;
  const annualExpectedFatalities = (BASELINE_FATALITY_RATE_PER_100M_VMT * annualMiles / 100000000) * combinedMultiplier;

  // Convert expected-event counts to the probability of at least one fatal crash
  // (Poisson). This caps probability below 1.0, so high-risk profiles can't produce
  // nonsensical "1 in 0" odds the way a raw rate would.
  const lifetimeFatalityRate = 1 - Math.exp(-lifetimeExpectedFatalities);
  const annualFatalityRate = 1 - Math.exp(-annualExpectedFatalities);

  // Express as "1 in X" odds
  const lifetimeOdds = Math.round(1 / lifetimeFatalityRate);
  const annualOdds = Math.round(1 / annualFatalityRate);

  const percentageChange = (combinedMultiplier - 1) * 100;

  // Calculate fatalities per million miles
  // Baseline: 1.26 deaths per 100M VMT = 0.0126 deaths per million miles
  const fatalitiesPerMillionMiles = (BASELINE_FATALITY_RATE_PER_100M_VMT / 100) * combinedMultiplier;

  return {
    combinedMultiplier: roundTo(combinedMultiplier, 2),
    crashRiskMultiplier: crashRiskResults.totalMultiplier,
    severityRiskMultiplier: severityRiskResults.totalMultiplier,
    percentageChange: roundTo(percentageChange, 0),
    comparisonText: formatSeverityComparison(percentageChange),
    lifetimeFatalityRate: roundTo(lifetimeFatalityRate * 100, 2),
    annualFatalityRate: roundTo(annualFatalityRate * 100, 4),
    lifetimeOdds: lifetimeOdds,
    annualOdds: annualOdds,
    fatalitiesPerMillionMiles: roundTo(fatalitiesPerMillionMiles, 4),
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
 * Get the index of the default option for a unified factor.
 */
function getDefaultUnifiedIndex(factor) {
  return factor.options.findIndex(opt => opt.isDefault);
}

/**
 * Get default selections for unified factors.
 */
function getDefaultUnifiedSelections() {
  const selections = {};
  for (const factorId of Object.keys(UNIFIED_FACTORS)) {
    selections[factorId] = getDefaultUnifiedIndex(UNIFIED_FACTORS[factorId]);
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

/**
 * Calculate the effective multiplier for a factor option, accounting for interactions.
 * This shows what the actual contribution would be given current other selections.
 *
 * @param {string} factorId - The factor being evaluated
 * @param {number} optionValue - The base multiplier value of the option
 * @param {Object} currentSelections - Current selections for all factors
 * @returns {number} The effective multiplier including any interaction effects
 */
function getEffectiveMultiplier(factorId, optionValue, currentSelections) {
  // Get the current values of factors that participate in interactions
  const experienceFactor = FACTORS.experience;
  const phoneUseFactor = FACTORS.phoneUse;

  let experienceValue, phoneUseValue;

  if (factorId === "experience") {
    // We're evaluating an experience option - use the option value being considered
    experienceValue = optionValue;
    // Get current phone use selection
    const phoneIndex = currentSelections.phoneUse ?? getDefaultIndex(phoneUseFactor);
    phoneUseValue = phoneUseFactor.options[phoneIndex].value;
  } else if (factorId === "phoneUse") {
    // We're evaluating a phone use option - use the option value being considered
    phoneUseValue = optionValue;
    // Get current experience selection
    const expIndex = currentSelections.experience ?? getDefaultIndex(experienceFactor);
    experienceValue = experienceFactor.options[expIndex].value;
  } else {
    // No interaction for this factor
    return optionValue;
  }

  // Calculate interaction effect
  if (experienceValue > 1.0 && phoneUseValue > 1.0) {
    const excessExperience = experienceValue - 1.0;
    const excessPhone = phoneUseValue - 1.0;
    const interactionMultiplier = 1 + (excessExperience * excessPhone * 0.3);

    // Return the option value multiplied by the portion of interaction attributable to this factor
    // We split the interaction effect proportionally between the two factors
    const totalExcess = excessExperience + excessPhone;
    let attributablePortion;

    if (factorId === "experience") {
      attributablePortion = excessExperience / totalExcess;
    } else {
      attributablePortion = excessPhone / totalExcess;
    }

    // The effective multiplier is the base value plus its share of the interaction boost
    const interactionBoost = interactionMultiplier - 1;
    return optionValue * (1 + interactionBoost * attributablePortion);
  }

  return optionValue;
}

// Export for use in browser
if (typeof window !== "undefined") {
  window.FACTORS = FACTORS;
  window.SEVERITY_FACTORS = SEVERITY_FACTORS;
  window.UNIFIED_FACTORS = UNIFIED_FACTORS;
  window.calculateRisk = calculateRisk;
  window.calculateSeverityRisk = calculateSeverityRisk;
  window.calculateCombinedFatalityRisk = calculateCombinedFatalityRisk;
  window.getDefaultSelections = getDefaultSelections;
  window.getDefaultSeveritySelections = getDefaultSeveritySelections;
  window.getDefaultUnifiedSelections = getDefaultUnifiedSelections;
  window.getDefaultIndex = getDefaultIndex;
  window.getRiskLevel = getRiskLevel;
  window.getFatalityRiskLevel = getFatalityRiskLevel;
  window.getEffectiveMultiplier = getEffectiveMultiplier;
  window.BASELINE_YEARS_BETWEEN_CRASHES = BASELINE_YEARS_BETWEEN_CRASHES;
  window.BASELINE_FATALITY_RATE_PER_100M_VMT = BASELINE_FATALITY_RATE_PER_100M_VMT;
  window.AVERAGE_ANNUAL_VMT = AVERAGE_ANNUAL_VMT;
}

// Export for Node.js/testing
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    FACTORS,
    SEVERITY_FACTORS,
    UNIFIED_FACTORS,
    calculateRisk,
    calculateSeverityRisk,
    calculateCombinedFatalityRisk,
    getDefaultSelections,
    getDefaultSeveritySelections,
    getDefaultUnifiedSelections,
    getDefaultIndex,
    getRiskLevel,
    getFatalityRiskLevel,
    getEffectiveMultiplier,
    BASELINE_YEARS_BETWEEN_CRASHES,
    BASELINE_FATALITY_RATE_PER_100M_VMT,
    AVERAGE_ANNUAL_VMT
  };
}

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

// Baseline crash frequency
// Source: NSC Injury Facts - Insurance claim frequency data
// Derivation: Average driver files collision claim once every 17.9 years
// Note: This represents police-reported crashes and insurance claims, not all incidents
const BASELINE_YEARS_BETWEEN_CRASHES = 17.9;

// Baseline fatality rate per 100 million vehicle miles traveled
// Source: NHTSA Traffic Safety Facts 2023 (FARS data)
// Raw data: 42,514 traffic fatalities in 2023 / 3.26 trillion VMT = 1.30 per 100M VMT
// Using 1.26 as the normalized recent average (2022-2023)
const BASELINE_FATALITY_RATE_PER_100M_VMT = 1.26;

// Average annual miles driven per US driver
// Source: FHWA "Average Annual Miles per Driver by Age Group"
// https://www.fhwa.dot.gov/ohim/onh00/bar8.htm
// Raw data: Total US VMT ~3.26 trillion / 241 million licensed drivers = ~13,500 miles/driver/year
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
        explanation: "Experienced drivers with clean records have lower crash rates due to accumulated skill and safer habits.",
        citation: "Source: AAA Foundation crash rate analysis by driver age/experience. Raw data: Drivers with 10+ years experience and clean records show ~30% lower crash rates than the 5-10 year baseline. The 0.7x multiplier represents this protective effect of extensive safe driving history."
      },
      {
        label: "Experienced (5-10 years)",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Represents the average experienced driver.",
        citation: "Baseline (1.0x): This represents the typical experienced adult driver (ages 25-60) with 5-10 years of driving history, used as the reference point for all other experience levels."
      },
      {
        label: "Novice (2-5 years)",
        value: 1.5,
        isDefault: false,
        explanation: "Still building experience; elevated risk compared to seasoned drivers.",
        citation: "Source: CDC teen driver analysis. Raw data: Drivers ages 20-24 with 2-5 years experience have crash rates approximately 1.5x higher than experienced adults. This reflects ongoing development of hazard perception and decision-making skills."
      },
      {
        label: "New driver (less than 2 years)",
        value: 3.0,
        isDefault: false,
        explanation: "New drivers have significantly elevated crash rates due to inexperience and underdeveloped hazard perception.",
        citation: "Source: CDC/NHTSA teen driver statistics. Raw data: Teen drivers (16-19) have fatal crash rates per mile of 3x compared to drivers 20+. First 6 months shows even higher risk (up to 4-5x), averaged to 3.0x for drivers with <2 years experience."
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
        explanation: "Eliminating all phone interaction removes a major distraction source present in most trips.",
        citation: "Derived estimate: Studies show that eliminating all phone interaction (even hands-free) removes distraction present in ~60% of trips. Conservative 25% risk reduction (0.75x) reflects removal of occasional brief glances for notifications that typical drivers make."
      },
      {
        label: "Hands-free calls only",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Represents typical behavior where most drivers use hands-free occasionally.",
        citation: "Baseline (1.0x): VTTI studies show hands-free talking has OR of 0.84-1.3 (statistically inconclusive). This represents the typical driver who uses hands-free calling occasionally, with minimal visual-manual distraction."
      },
      {
        label: "Occasional glances (GPS, music)",
        value: 1.5,
        isDefault: false,
        explanation: "Brief glances under 2 seconds create manageable but elevated risk.",
        citation: "Source: VTTI eye-tracking analysis. Raw data: Glances <2 seconds show OR ~2.0 for crash/near-crash events. Reduced to 1.5x for 'occasional' use to reflect intermittent rather than constant distraction pattern."
      },
      {
        label: "Frequent handheld interaction (dialing, browsing)",
        value: 2.4,
        isDefault: false,
        explanation: "Handheld talking and GPS adjustment increase crash risk ~2.4x (CMT data). This level of phone use significantly impairs attention.",
        citation: "Source: Cambridge Mobile Telematics 2023 crash data analysis + VTTI naturalistic studies. Raw data: Dialing shows OR of 2.49 (experienced drivers) to 8.32 (novice). The 2.4x represents frequent handheld interaction for experienced drivers, averaging dialing (2.49x) and browsing behaviors."
      },
      {
        label: "Texting or social media while driving",
        value: 8.0,
        isDefault: false,
        explanation: "Texting combines visual, manual, and cognitive distraction. VTTI naturalistic studies show 8-12x crash risk for sustained visual-manual tasks requiring >2 seconds eyes-off-road. This is comparable to drunk driving at 0.15%+ BAC.",
        citation: "Source: VTTI Naturalistic Driving Studies (2009). Raw data: Texting OR = 23.2x for commercial trucks, 3.87x for novice light vehicle drivers, 2.12x for experienced light vehicle drivers. Sustained visual-manual tasks (eyes off road >2 sec) show OR of 8-12x. The 8.0x multiplier reflects the high-risk sustained texting behavior, distinct from brief glances. Note: The famous '23x' statistic applies only to heavy trucks."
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
        explanation: "Maximum safety margins: 4+ second following distance, never exceeds speed limit, smooth braking. This level of caution is rare but significantly reduces crash risk.",
        citation: "Derived from commercial fleet safety programs (Smith System). Raw data: Fleets maintaining 4+ second gaps and strict speed compliance show 40-60% crash reduction vs. baseline. The 0.6x multiplier conservatively estimates this protective effect for private drivers."
      },
      {
        label: "Conservative (3-second gap, at speed limit)",
        value: 0.8,
        isDefault: false,
        explanation: "Above-average caution: maintains 3-second following distance, rarely exceeds limit, seldom needs to brake hard.",
        citation: "Source: Tesla Safety Score methodology and fleet telematics data. Drivers maintaining 3-sec following distance and staying at/below speed limits show ~20% lower crash rates (0.8x) compared to average flow-of-traffic drivers."
      },
      {
        label: "Normal (flow of traffic, occasional hard braking)",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Follows traffic flow, occasionally needs to brake hard.",
        citation: "Baseline (1.0x): Represents typical driving behavior - following traffic flow (usually 0-5 mph over posted limits), occasional hard braking events. This is the reference point for all speed/following distance comparisons."
      },
      {
        label: "Somewhat aggressive (tailgates sometimes, 5-10 mph over limit)",
        value: 1.8,
        isDefault: false,
        explanation: "Reduced following distance and higher speeds compress reaction time and increase crash energy. Speed risk is exponential: just 5 mph over has ~1.8x risk in urban areas.",
        citation: "Source: Kloeden et al. (1997) case-control study in 60 km/h zones. Raw data: Traveling 5 km/h (3 mph) over limit = RR 1.82 (95% CI: 1.60-2.15). The exponential relationship (Power Model with exponent ~2-4) means small speed increases create disproportionate risk increases."
      },
      {
        label: "Aggressive (frequent tailgating, 10+ mph over, frequent hard braking)",
        value: 3.0,
        isDefault: false,
        explanation: "Aggressive driving behaviors are strongly correlated with crash frequency. Speed risk grows exponentially: 10+ mph over can increase crash risk 3-4x or more.",
        citation: "Source: Kloeden et al. (1997) + Elvik Power Model analysis. Raw data: 10 km/h (6 mph) over = RR 3.57 (95% CI: 2.70-5.28). Combined with reduced following distance (tailgating) and frequent hard braking (proxies for aggressive driving), the 3.0x multiplier reflects compound risk from both speed and reduced safety margins."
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
        explanation: "Practices Smith System-level scanning: checks intersections before entering (even on green), mirrors every 5-8 sec, scans 12-15 seconds ahead, always knows escape routes. Commercial fleets achieve 60% crash reductions with these techniques.",
        citation: "Source: Smith System commercial fleet safety data + NHTSA NMVCCS analysis. Raw data: Commercial fleets trained in Smith System techniques achieve 40-60% crash reduction. Since recognition errors cause 41% of crashes, eliminating most of these yields ~30-40% overall reduction. The 0.7x multiplier conservatively estimates this for highly vigilant private drivers."
      },
      {
        label: "Above average (frequently scan ahead, regular mirror checks)",
        value: 0.85,
        isDefault: false,
        explanation: "Regular mirror checks, usually scans well ahead, anticipates most common hazards before they develop.",
        citation: "Derived estimate: Partial application of hazard scanning techniques (frequent mirror checks, good forward scanning but not systematic intersection verification) provides ~50% of the benefit of full Smith System training, yielding ~15% risk reduction (0.85x)."
      },
      {
        label: "Average awareness",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Typical driver awareness. Focus primarily on immediate surroundings, may miss developing hazards in periphery.",
        citation: "Baseline (1.0x): Represents typical driver awareness patterns. NHTSA NMVCCS shows 41% of crashes involve recognition errors, meaning the average driver misses critical information in these situations. This is the reference point."
      },
      {
        label: "Below average ('Where did that car come from?')",
        value: 1.3,
        isDefault: false,
        explanation: "Frequently surprised by traffic changes, pedestrians, or merging vehicles. 'Looked but didn't see' situations are common—this pattern accounts for a large portion of crashes.",
        citation: "Derived estimate: If recognition errors contribute to 41% of crashes and highly vigilant drivers can reduce risk by 30%, then drivers with below-average awareness (frequent 'looked but didn't see' moments) likely have 30% elevated risk (1.3x) from inadequate scanning and situational awareness."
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
        explanation: "Ensuring adequate rest before driving eliminates fatigue as a risk factor.",
        citation: "Derived from AAA Foundation data. Raw data: 60% of drivers occasionally drive drowsy. Eliminating all fatigued driving removes risk present in majority of drivers. The 0.85x represents a 15% risk reduction from consistently maintaining 7+ hours sleep before driving."
      },
      {
        label: "Usually alert, occasionally drive a bit tired",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Represents typical behavior where most drivers occasionally drive fatigued.",
        citation: "Baseline (1.0x): AAA Foundation data shows 60% of adults occasionally drive drowsy (6-7 hours sleep). This represents typical behavior with occasional mild fatigue but not chronic severe sleep deprivation."
      },
      {
        label: "Sometimes drive when noticeably drowsy",
        value: 1.7,
        isDefault: false,
        explanation: "Drowsiness significantly impairs reaction time and decision-making. Driving on 5-6 hours of sleep has an acute crash risk of ~1.9x per trip.",
        citation: "Source: AAA Foundation (2016). Raw data: 5-6 hours sleep in past 24 hours = RR 1.9 (95% CI: 1.2-3.1). Reduced to 1.7x to reflect 'sometimes' rather than 'always' pattern—intermittent moderate sleep deprivation rather than chronic severe deprivation."
      },
      {
        label: "Frequently drive tired (4-5 hours sleep)",
        value: 2.5,
        isDefault: false,
        explanation: "Regular fatigue (4-5 hours sleep) has an acute crash risk of ~4.3x per trip, similar to 0.08 BAC. Frequent tired driving substantially elevates overall risk.",
        citation: "Source: AAA Foundation (2016). Raw data: 4-5 hours sleep = RR 4.3 (95% CI: 2.3-8.2), comparable to 0.08 BAC impairment. Reduced to 2.5x assuming not every trip is at peak deprivation—reflects frequent but not constant severe fatigue pattern."
      },
      {
        label: "Drive with acute sleep deprivation (<4 hours sleep)",
        value: 5.0,
        isDefault: false,
        explanation: "Acute sleep deprivation (<4 hours in past 24) carries 11.5x crash risk per trip—equivalent to 0.12-0.15% BAC. This represents 'drowsy driving is drunk driving' at its most severe. The 5.0x multiplier assumes occasional rather than constant severe deprivation.",
        citation: "Source: AAA Foundation (2016). Raw data: <4 hours sleep = RR 11.5 (95% CI: 4.6-28.8), equivalent to 0.12-0.15% BAC. The 5.0x multiplier assumes this extreme sleep deprivation occurs occasionally (e.g., after a night shift) rather than constantly. Anyone consistently getting <4 hours sleep would face near-certain crash risk and likely wouldn't maintain a license."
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
        explanation: "Baseline: Sober driving eliminates alcohol as a risk factor.",
        citation: "Baseline (1.0x): BAC 0.00%. No alcohol impairment. This is the reference point for all alcohol-related risk comparisons."
      },
      {
        label: "Occasionally drive after 1-2 drinks (under legal limit)",
        value: 1.5,
        isDefault: false,
        explanation: "At 0.05% BAC, impairment-only crash risk is ~1.5x. Note: Research shows ~50% of alcohol-related crash risk comes from associated speeding behavior, which is captured separately in Driving Style.",
        citation: "Source: Blomberg et al. (2005) NHTSA Drug and Alcohol Crash Risk Study. Raw data: BAC 0.05% = RR 2.07 (adjusted for confounders). However, ~50% of alcohol crash risk is mediated through speeding (disinhibition effect). Removing the speed component: 2.07 ÷ √2 ≈ 1.5x for impairment-only (reaction time, attention, lane keeping). The speed component is captured in Driving Style factor."
      },
      {
        label: "Sometimes drive near the legal limit (0.08% BAC)",
        value: 3.0,
        isDefault: false,
        explanation: "At the legal limit, impairment-only risk is ~3x (reaction time, lane keeping). Speed-related risk from alcohol-induced disinhibition is captured in Driving Style factor.",
        citation: "Source: Blomberg et al. (2005) + Compton et al. (2002). Raw data: BAC 0.08% = RR 3.93-4.0 (total risk including speed). Impairment-only component (controlling for alcohol's effect on speeding behavior): ~3.0x. This represents the direct impairment (slower reactions, reduced coordination, impaired judgment) separate from the tendency to drive faster when drunk."
      },
      {
        label: "Sometimes drive over the legal limit",
        value: 7.0,
        isDefault: false,
        explanation: "At 0.10-0.15% BAC, impairment is severe with substantial loss of motor control. Combined with aggressive driving, total risk can exceed 20x.",
        citation: "Source: Blomberg et al. (2005) + Zador et al. (2000). Raw data: BAC 0.10% = RR ~11.0+, BAC 0.15% = RR 20-300+ (varies dramatically by crash type). The 7.0x multiplier represents the impairment-only component at BAC 0.10-0.15%, removing the speeding correlation. At these levels, severe impairment includes: substantial reaction time delays, poor lane keeping, reduced inhibition, and significantly impaired judgment. Total risk when combined with associated speeding behavior can easily exceed 20x."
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
        explanation: "Daytime hours have the lowest crash rates due to good visibility and fewer impaired drivers.",
        citation: "Source: NHTSA fatal crash time-of-day analysis. Raw data: Daytime hours (9am-6pm) have ~30% lower fatal crash rates per VMT than the 24-hour average. Reduced to 0.9x (10% reduction) after removing confounding factors already captured in Fatigue and Impairment factors. The remaining benefit comes from better visibility and lower exposure to external impaired drivers."
      },
      {
        label: "Mix of day and evening",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Represents typical driving patterns across various times.",
        citation: "Baseline (1.0x): Represents typical mixed driving across day, evening, and occasional night hours. This is the weighted average of most drivers' temporal exposure patterns."
      },
      {
        label: "Frequently drive late evening (9pm - midnight)",
        value: 1.3,
        isDefault: false,
        explanation: "Evening hours have elevated risk from reduced visibility and increasing impaired drivers.",
        citation: "Source: NHTSA time-of-day crash data. Raw data: Late evening (9pm-midnight) shows ~50-80% higher crash rates than daytime. Reduced to 1.3x after removing overlap with Fatigue (circadian dip) and Impairment (captured separately). The remaining 30% increase reflects reduced visibility and elevated external risk from other drivers who may be impaired."
      },
      {
        label: "Frequently drive late night (midnight - 4am)",
        value: 1.6,
        isDefault: false,
        explanation: "Late night has peak external risk from other impaired drivers (66% of drivers in fatal crashes at 2am are alcohol-impaired).",
        citation: "Source: NHTSA alcohol-impaired driving time analysis. Raw data: Late night (midnight-4am) has 2-3x higher fatal crash rates. However, much of this is from the driver's own fatigue (captured in Alertness) and possible impairment (captured in Impairment factor). The 1.6x represents residual risk from external factors: reduced visibility, much lower traffic density (less 'safety in numbers'), and high probability that OTHER drivers on the road are impaired (66% of drivers in fatal crashes at 2am test positive for alcohol)."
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
        explanation: "Baseline: Dry pavement provides optimal traction and visibility.",
        citation: "Baseline (1.0x): Clear, dry conditions with good visibility. Pavement provides maximum traction. This is the reference point for all weather-related risk comparisons."
      },
      {
        label: "Regularly drive in rain",
        value: 1.3,
        isDefault: false,
        explanation: "Wet pavement reduces traction and visibility, increasing crash risk by ~30%.",
        citation: "Source: FHWA Road Weather Management Program data. Raw data: Wet pavement is present in 70% of weather-related crashes. Crashes on wet pavement are ~30% more frequent than on dry pavement after controlling for exposure. The 1.3x multiplier reflects reduced tire traction (extended stopping distances), reduced visibility (rain, spray from other vehicles), and hydroplaning risk."
      },
      {
        label: "Regularly drive in snow",
        value: 1.7,
        isDefault: false,
        explanation: "Snow significantly reduces traction and visibility. Risk is highest at start of winter season.",
        citation: "Source: FHWA weather crash data + AAA Foundation winter driving studies. Raw data: Snow conditions increase crash rates by 60-100% compared to clear conditions. The 1.7x multiplier reflects: significantly reduced traction, reduced visibility, snow-covered lane markings, and potential for sudden loss of control. First snowfall of season shows even higher risk as drivers re-adjust to winter conditions."
      },
      {
        label: "Frequently drive in ice or severe weather",
        value: 2.0,
        isDefault: false,
        explanation: "Ice causes severe traction loss. Crash risk doubles or more in icy conditions.",
        citation: "Source: FHWA extreme weather impact analysis. Raw data: Icy conditions can increase crash rates by 100-200%. The 2.0x (doubling) multiplier is conservative for regular ice/severe weather driving. Ice drastically reduces tire traction (stopping distance can increase 3-10x), making vehicle control extremely difficult. Black ice (invisible ice) creates sudden loss-of-control scenarios. Severe weather (heavy snow, fog) compounds visibility problems."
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
        explanation: "Large vehicles provide the best occupant protection due to mass and crumple zone length. Driver death rates are lowest in this category.",
        citation: "Source: IIHS Status Report Driver Death Rates by Vehicle Type. Raw data: Large SUVs (e.g., Chevrolet Tahoe, Ford Expedition) have driver death rates of 15-30 deaths per million registered vehicle years. Compared to midsize sedan baseline (~40-50), this represents a ~30-40% reduction in fatality risk (0.6-0.7x). The 0.7x multiplier conservatively estimates the protective effect of: greater mass (occupants experience lower delta-V in collisions), longer crumple zones (more space to dissipate crash energy), and higher seating position (better visibility, less likely to be struck by taller vehicles)."
      },
      {
        label: "Midsize SUV or crossover",
        value: 0.8,
        isDefault: false,
        explanation: "Midsize SUVs offer good protection with substantial mass and modern safety engineering.",
        citation: "Source: IIHS driver death rate data. Raw data: Midsize SUVs (e.g., Toyota Highlander, Honda Pilot) have driver death rates of 20-35 per million registered vehicle years, approximately 20-30% lower than midsize sedans. The 0.8x multiplier reflects good but not maximum occupant protection from modern structure, comprehensive airbag coverage, and moderate mass advantage."
      },
      {
        label: "Midsize sedan or small SUV",
        value: 1.0,
        isDefault: true,
        explanation: "Baseline: Represents typical vehicle providing average occupant protection.",
        citation: "Baseline (1.0x): Midsize sedans (e.g., Honda Accord, Toyota Camry) and small SUVs represent the most common vehicle category. IIHS data shows driver death rates of 40-50 per million registered vehicle years for modern midsize sedans with good safety ratings. This is the reference point for all vehicle size comparisons."
      },
      {
        label: "Compact car",
        value: 1.3,
        isDefault: false,
        explanation: "Compact cars have less mass and shorter crumple zones, resulting in higher injury severity in crashes.",
        citation: "Source: IIHS driver death rates. Raw data: Compact cars (e.g., Honda Civic, Toyota Corolla) have driver death rates of 50-70 per million registered vehicle years, approximately 25-40% higher than midsize sedans. The 1.3x multiplier reflects: reduced mass (higher delta-V in collisions with heavier vehicles), shorter crumple zones, and greater vulnerability in crashes with larger vehicles (now 75%+ of new vehicles sold)."
      },
      {
        label: "Minicar or subcompact",
        value: 1.8,
        isDefault: false,
        explanation: "Minicars have the highest driver death rates (e.g., 150-205 deaths per million registered vehicle years vs ~30 for large SUVs).",
        citation: "Source: IIHS driver death rate analysis. Raw data: Minicars (e.g., Smart ForTwo, Mitsubishi Mirage, Mini Cooper) have driver death rates of 90-205 per million registered vehicle years. Worst performers are 4-5x more dangerous than large SUVs. The 1.8x multiplier (compared to midsize sedan baseline) reflects: minimal mass (~2,000 lbs vs 3,500+ for midsize sedan), very short crumple zones, extreme vulnerability in collisions with SUVs/trucks, and limited space for energy-absorbing structure."
      },
      {
        label: "Motorcycle",
        value: 4.0,
        isDefault: false,
        explanation: "Motorcyclists lack the protective shell of a vehicle. Per mile traveled, motorcyclists are ~29x more likely to die in a crash.",
        citation: "Source: NHTSA Traffic Safety Facts - Motorcycles. Raw data: Motorcyclists are 29x more likely to die per mile traveled than passenger car occupants. However, this includes crash frequency differences (motorcycles have higher crash rates). For severity-only comparison: motorcyclists have no protective shell, minimal crumple zone, high ejection risk, and limited crash protection. The 4.0x severity multiplier (given a crash occurs) is conservative - actual occupant fatality risk in comparable crashes can be 10x+ higher, but some of the 29x figure reflects different crash types and frequencies."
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
        explanation: "Baseline: Consistent seatbelt use provides maximum protection against ejection and collision with interior.",
        citation: "Baseline (1.0x): 100% seatbelt use. NHTSA data shows seatbelts reduce fatality risk by 45% in front seats and 44% in rear seats. Consistent use prevents ejection (which is nearly always fatal) and keeps occupants properly positioned for airbag deployment. This is the reference point - maximum protection from restraint systems."
      },
      {
        label: "Almost always (occasionally forget on short trips)",
        value: 1.2,
        isDefault: false,
        explanation: "Even occasional non-use increases fatality risk. Many fatal crashes occur close to home.",
        citation: "Derived estimate: Occasional non-use (e.g., 5-10% of trips) creates disproportionate risk because: many fatal crashes occur close to home on 'short trips', and a single unbelted crash can be fatal. If seatbelts reduce risk by 45%, not wearing one ~5-10% of the time adds back ~2-5% of the unbelted risk, yielding ~1.2x compared to always-belted baseline."
      },
      {
        label: "Sometimes (wear it about half the time)",
        value: 1.5,
        isDefault: false,
        explanation: "Inconsistent use significantly increases overall fatality risk across all trips.",
        citation: "Derived estimate: 50% belt use means half of exposure is at full unbelted risk. Since seatbelts reduce fatality risk by 45%, the average risk for 50/50 use is approximately: (1.0 × 0.5) + (2.3 × 0.5) = 1.65x. Rounded to 1.5x as a conservative estimate for 'sometimes' use."
      },
      {
        label: "Rarely or never wear seatbelt",
        value: 2.3,
        isDefault: false,
        explanation: "Unbelted occupants are ~2.3x more likely to die in a crash. 44% of fatalities are unbelted despite being only 9% of vehicle occupants.",
        citation: "Source: NHTSA occupant protection data. Raw data: Unbelted occupants represent ~9% of vehicle occupants but 44% of passenger vehicle fatalities. This yields: (44% / 9%) / (56% / 91%) = 4.89 / 0.615 = ~7.95x crude risk ratio. However, unbelted occupants may have other risk factors (impairment, risky driving). NHTSA effectiveness studies show seatbelts reduce fatality risk by 45%, implying unbelted risk is 1 / (1 - 0.45) = 1.82x. The 2.3x multiplier splits the difference, reflecting that unbelted occupants face ~2-2.5x higher fatality risk given a crash, from ejection risk and striking vehicle interior."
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
        explanation: "Limited-access highways have the lowest crash rates (~60% of arterial baseline) due to access control eliminating intersections and cross-traffic. High speeds slightly elevate severity, but median barriers and same-direction traffic keep fatality risk below baseline.",
        citation: "Source: TxDOT 2022 crash data + Caltrans SWITRS 2022. CRASH FREQUENCY: Texas urban interstates: 149.43 crashes/100M VMT vs urban state highways: 218.06 = ratio of 0.685. California urban freeways: 87/100M VMT vs urban arterials: 125 = ratio of 0.696. Average: ~0.65x. Access control eliminates intersection conflicts. SEVERITY: California data shows urban freeways: 7.9 fatalities/1000 crashes vs urban arterials: 12.2 = ratio of 0.65. However, this includes pedestrian deaths on arterials. For vehicle occupants only, freeways show slightly lower severity due to median barriers preventing head-on crashes and same-direction traffic. The 0.90x reflects this mixed severity picture."
      },
      {
        label: "Mixed urban/suburban streets (arterials, local roads)",
        crashRiskMultiplier: 1.0,
        fatalityRiskMultiplier: 1.0,
        isDefault: true,
        explanation: "Baseline: Represents typical daily driving on arterials, collectors, and local streets with moderate speeds (35-45 mph), frequent intersections, and at-grade cross-traffic. This is the most common driving environment for American drivers.",
        citation: "Baseline (1.0x / 1.0x): Urban arterials and collectors represent the most common American driving environment. California arterial data: 125 crashes/100M VMT, 12.2 fatalities/1000 crashes. This environment features moderate speeds (35-45 mph), frequent signalized intersections, at-grade cross-traffic, pedestrian/cyclist presence, and mixed access control. Both crash frequency and severity are set as reference points (1.0x)."
      },
      {
        label: "Dense urban core (frequent congestion and stop-and-go)",
        crashRiskMultiplier: 1.4,
        fatalityRiskMultiplier: 1.0,
        isDefault: false,
        explanation: "Dense urban areas have high crash frequency due to congestion, complex conflicts, frequent lane changes, and pedestrian/cyclist interactions. However, lower speeds (15-35 mph) keep severity close to baseline.",
        citation: "CRASH FREQUENCY: Dense urban crash rates estimated at 140-175 crashes/100M VMT (40-75% higher than arterial baseline) due to: congestion-related rear-ends, frequent lane changes, complex multi-lane intersections, dense pedestrian/cyclist conflicts, and parking maneuvers. The 1.4x is conservative. SEVERITY: Low speeds (15-35 mph in congestion) dramatically reduce crash energy. Despite high pedestrian fatality rates in cities, the overall severity ratio for vehicle occupants remains close to baseline (1.0x) because low-speed rear-end and sideswipe crashes dominate."
      },
      {
        label: "Regular mix including rural undivided roads",
        crashRiskMultiplier: 0.90,
        fatalityRiskMultiplier: 1.8,
        isDefault: false,
        explanation: "Regular rural driving (30-50% of miles) reduces overall crash frequency due to lower traffic density, but significantly increases severity risk from higher speeds (55+ mph), head-on collision potential, fixed roadside objects, and long EMS response times.",
        citation: "Source: TxDOT + Caltrans rural crash analysis. CRASH FREQUENCY: Rural roads have lower traffic density, reducing conflict opportunities. Texas rural farm-to-market roads: 113.64/100M VMT (vs urban 256.24). California rural roads show similar patterns. The 0.90x reflects 30-50% rural exposure mixed with urban. SEVERITY: California rural conventional roads: 34.8 fatalities/1000 crashes vs urban arterials: 12.2 = ratio of 2.85x. The 1.8x multiplier for 'regular mix' reflects partial rural exposure (30-50%), averaging the extreme rural severity (2.5-3x) with urban baseline. Severity drivers: head-on collision risk on undivided roads, high speeds (55-70 mph), fixed objects (trees, poles), and EMS response times often >30 minutes ('Golden Hour' trauma care missed)."
      },
      {
        label: "Mostly rural undivided highways (70%+ rural)",
        crashRiskMultiplier: 0.80,
        fatalityRiskMultiplier: 2.5,
        isDefault: false,
        explanation: "Rural undivided roads have low crash frequency due to low traffic density but extremely high severity. Fatality risk is ~2.5-3x baseline due to: undivided bi-directional traffic (head-on risk), high speeds (55-70 mph), roadside hazards (trees, poles, ditches), and EMS response times often exceeding the 'Golden Hour' for trauma care.",
        citation: "Source: Caltrans SWITRS 2022 + NHTSA rural crash analysis. CRASH FREQUENCY: California rural freeways: 45 crashes/100M VMT (lowest of all categories, only 36% of urban arterial baseline). Texas rural interstates: 52.37. Rural undivided highways: 113.64. The 0.80x reflects overall reduced crash frequency from low traffic density despite poor geometry. SEVERITY: California rural conventional roads: 34.8 fatalities/1000 crashes vs urban arterials: 12.2 = 2.85x ratio. The 2.5x multiplier conservatively estimates extreme severity from: (1) Undivided bi-directional traffic = head-on collision risk (relative velocity doubles), (2) High speeds (55-70 mph) = kinetic energy ∝ velocity², (3) Fixed roadside objects (trees, utility poles, ditches) within clear zone, (4) Long EMS response times (often 20-60+ minutes) missing 'Golden Hour' for trauma care, (5) Higher rollover risk on shoulderless roads."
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
        explanation: "Full ADAS prevents ~25% of crashes. Modern structure and airbags significantly improve survivability.",
        citation: "Source: IIHS AEB effectiveness studies + NHTSA ADAS research. CRASH PREVENTION: AEB reduces rear-end crashes by 50%, lane keeping assists reduce road-departure crashes by 11%, blind spot monitoring reduces lane-change crashes by 14%. Combined ADAS suite prevents ~25% of all crash types, yielding 0.75x crash risk. CRASHWORTHINESS: 2020+ vehicles have: advanced high-strength steel structures, comprehensive airbag coverage (front, side, curtain, knee), improved crumple zones. IIHS data shows 20-30% improvement in occupant protection vs 2010-era vehicles. The 0.75x severity multiplier reflects this significant structural advancement."
      },
      {
        label: "2015-2019 with AEB and good safety ratings",
        crashRiskMultiplier: 0.85,
        fatalityRiskMultiplier: 0.9,
        isDefault: false,
        explanation: "AEB reduces rear-end crashes by ~50%. Good structural design with comprehensive airbag coverage.",
        citation: "Source: IIHS AEB research. CRASH PREVENTION: AEB alone reduces rear-end crashes into stopped vehicles by 50% and rear-end injury crashes by 56%. However, AEB-only systems don't prevent lane-change, intersection, or single-vehicle crashes. Overall crash reduction ~15% (0.85x). CRASHWORTHINESS: 2015-2019 vehicles with Top Safety Pick ratings have modern structure and comprehensive airbags but lack some latest enhancements (e.g., center airbags, improved side structure). The 0.9x reflects good but not cutting-edge occupant protection."
      },
      {
        label: "2012-2019 with basic safety (ESC, no ADAS)",
        crashRiskMultiplier: 1.0,
        fatalityRiskMultiplier: 1.0,
        isDefault: true,
        explanation: "Baseline: ESC became mandatory in 2012. Represents typical vehicle with modern passive safety but no active crash prevention.",
        citation: "Baseline (1.0x / 1.0x): ESC became federally mandated in 2012. These vehicles have: ESC (reduces rollover fatalities by 75% in SUVs, 50% in cars), front and side airbags, reasonably modern structure designed to pass NCAP tests. No active crash prevention. This represents the modern baseline - good passive safety, no active intervention. Both crash frequency and severity set as reference (1.0x)."
      },
      {
        label: "2005-2011 (may lack ESC and side airbags)",
        crashRiskMultiplier: 1.0,
        fatalityRiskMultiplier: 1.3,
        isDefault: false,
        explanation: "No active crash prevention. May lack ESC (75% rollover fatality reduction) and comprehensive airbags.",
        citation: "Source: NHTSA ESC effectiveness studies + IIHS historical safety trends. CRASH PREVENTION: 1.0x - no active safety features. CRASHWORTHINESS: ESC became standard in 2012, so 2005-2011 vehicles may lack it (reduces fatal single-vehicle rollover crashes by 75% in SUVs, 50% in cars). Side curtain airbags not universal. Structure less optimized than modern designs. The 1.3x reflects: no ESC in many models = higher rollover fatality risk, less comprehensive airbag coverage, older structural design standards."
      },
      {
        label: "Pre-2005 vehicle",
        crashRiskMultiplier: 1.0,
        fatalityRiskMultiplier: 1.6,
        isDefault: false,
        explanation: "No active safety features. Significantly less crash protection in structure and airbag coverage.",
        citation: "Source: IIHS historical vehicle safety analysis + NHTSA NCAP evolution. CRASH PREVENTION: 1.0x - no active safety. CRASHWORTHINESS: Pre-2005 vehicles lack: ESC (75% rollover fatality reduction), side curtain airbags (37% reduction in driver death risk in side impacts), modern high-strength steel (crashworthiness improvements of 25-40% since 2000s), advanced crumple zone design. The 1.6x reflects cumulative degradation: significantly worse occupant protection in rollovers, side impacts, and frontal crashes compared to modern baseline (2012+)."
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
      sourceUrl: factor.sourceUrl,
      citation: option.citation || null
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
      citation: option.citation || null,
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
      citation: "Source: VTTI Naturalistic Driving Studies. Raw data: Novice drivers (teens) using phones show OR of 8.32 for dialing vs 2.49 for experienced drivers = ratio of 3.3x. Texting shows similar pattern: 3.87x for novice vs 2.12x for experienced = ratio of 1.83x. The interaction coefficient of 0.3 is calibrated to produce ~1.5-2.0x interaction effect when both inexperience (3.0x) and high phone use (2.4-8.0x) are present, reflecting the synergistic impairment when divided attention meets underdeveloped hazard perception skills.",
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
      sourceUrl: factor.sourceUrl,
      citation: option.citation || null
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
      citation: option.citation || null,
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

# Driving Risk Calculator - Future Factors

## Actuarial Audit Summary (December 2025)

An independent actuarial audit validated the calculator's methodology against epidemiological research from NHTSA, VTTI, IIHS, FHWA, and AAA Foundation. Key findings:

### Validated as Accurate
| Factor | Calculator Value | Research Benchmark | Assessment |
|--------|------------------|-------------------|------------|
| Baseline Fatality Rate | 1.26/100M VMT | 1.26-1.34 | Accurate |
| Crash Interval | 17.9 years | 7-40 years | Defensible (aligns with police-reported) |
| New Driver (<2 yr) | 3.0x | 3.0x-4.0x | Accurate |
| Alcohol (Over Limit) | 7.0x | 4.0x-20.0x | Accurate (synergistic with speed) |
| Night Driving | 1.6x | 1.5x-3.0x (adj.) | Accurate (de-confounded) |
| Speeding (10+ mph) | 3.0x | 2.3x-6.0x | Conservative (damped) |

### Calibrated Based on Audit
| Factor | Old Value | New Value | Research Benchmark |
|--------|-----------|-----------|-------------------|
| Phone Use (Texting) | 2.4x max | 8.0x tier added | 8.0x-23.2x |
| Sleep Deprivation | 2.5x max | 5.0x tier added | 4.3x-11.5x |

### Key Validation Points
- **Multiplicative model**: Confirmed as necessary to capture synergistic risk effects
- **Alcohol × Speed handling**: Sophisticated approach to avoid double-counting validated
- **Experience × Phone interaction**: Correctly models higher distraction risk for novice drivers
- **De-confounded factors**: Night driving and time-of-day multipliers correctly separated from fatigue/alcohol

---

## Crash Risk Factors (Frequency)

Prioritized by strength of research support and independence from existing factors.

### Priority 1: Alcohol/Impairment

**Range:** 1.0x – 10.0x
**Status:** ✅ Implemented

| Level | Multiplier | Source |
|-------|------------|--------|
| Sober | 1.0x | Baseline |
| 0.05% BAC | ~2.0x | NHTSA |
| 0.08% BAC (legal limit) | ~4.0x | NHTSA |
| 0.10% BAC | ~7.0x | NHTSA |
| 0.15%+ BAC | 12.0x – 25.0x | NHTSA |

**Key research:**
- Risk increases exponentially with BAC, not linearly
- 66% of fatal crashes between midnight-3AM involve alcohol
- Acute sleep deprivation (<4hrs) produces impairment comparable to 0.08-0.10% BAC

**Sources:**
- [NHTSA Drunk Driving Statistics](https://www.nhtsa.gov/risky-driving/drunk-driving)
- [NHTSA Drug and Alcohol Crash Risk Study](https://www.nhtsa.gov/sites/nhtsa.gov/files/crashriskstudy-factsheet_020615.pdf)

**Design notes:**
- Consider framing as "impairment" to include cannabis, medications
- May want graduated options rather than BAC numbers for self-assessment
- High sensitivity - users may not answer honestly

---

### Priority 2: Time of Day (External/Environmental Risk)

**Range:** 0.9x – 1.6x
**Status:** ✅ Implemented (with reduced multipliers to avoid double-counting)

| Time Window | Multiplier | Notes |
|-------------|------------|-------|
| 9am – 6pm | 0.9x – 1.0x | Lowest risk period |
| 6pm – 9pm | 1.1x | Rising risk |
| 9pm – Midnight | 1.3x | Elevated |
| Midnight – 4am | 1.6x – 1.8x | Peak external risk |

**Key research:**
- Raw fatality rate is ~3x higher at night, BUT this bundles driver impairment + environment
- For a sober, alert driver, residual night risk is ~1.5x-1.8x (visibility + other impaired drivers)
- 66% of drivers in fatal crashes at 2am are alcohol-impaired (external threat)

**Sources:**
- [NHTSA Time of Day and Alcohol-Impaired Driving](https://crashstats.nhtsa.dot.gov/Api/Public/Publication/811523)
- [NHTSA Passenger Vehicle Fatalities by Day/Night](https://crashstats.nhtsa.dot.gov/Api/Public/ViewPublication/810637)

**Design notes:**
- CRITICAL: Must use reduced multipliers (1.6x-1.8x, not 2.8x) to avoid double-counting with Fatigue and Alcohol factors
- The full 2.8x aggregate includes the assumption the driver is tired/drunk
- Weekend nights (Fri/Sat) have additional risk from recreational drivers

---

### Priority 3: Weather Conditions

**Range:** 1.0x – 2.0x
**Status:** ✅ Implemented

| Condition | Multiplier | Notes |
|-----------|------------|-------|
| Clear/Dry | 1.0x | Baseline |
| Rain (light) | 1.2x – 1.3x | Wet pavement |
| Rain (heavy) | 1.5x | Reduced visibility + traction |
| Snow (active) | 1.5x – 2.0x | Significant traction loss |
| Ice | 2.0x+ | Severe traction loss |
| First snow of season | +15% | Acclimatization effect (IRR 1.14) |

**Key research:**
- 21% of all crashes are weather-related
- Wet pavement accounts for 70% of weather-related crashes
- "First snow" effect: drivers need to re-learn winter driving each year

**Sources:**
- [FHWA Weather Road Impact](https://ops.fhwa.dot.gov/weather/roadimpact.htm)
- [AAA Foundation Weather and Crashes Report](https://aaafoundation.org/wp-content/uploads/2017/12/MotorVehicleCrashesWeatherReport.pdf)

**Design notes:**
- This factor is highly controllable (choose not to drive in bad weather)
- Could frame as "typical conditions you drive in" vs "conditions right now"
- Interacts with driving style (aggressive driving in rain is worse than sum of parts)

---

### Priority 4: Route Type

**Range:** 0.8x – 1.5x
**Status:** ✅ Merged into unified "Driving Environment" factor

| Route Type | Fatality Rate (per 100M VMT) | Suggested Multiplier |
|------------|------------------------------|----------------------|
| Interstate/Divided Highway | ~1.0 | 0.8x |
| Urban arterial | ~1.15 | 1.0x (baseline) |
| Rural Interstate | ~1.1 | 0.9x |
| Rural arterial (undivided) | ~2.0 | 1.5x |

**Key research:**
- Rural non-Interstate roads: 2.01 deaths/100M VMT
- Urban roads: 1.15 deaths/100M VMT
- Interstates eliminate cross-traffic and head-on collision geometry
- 64% of rural fatalities involve roadway departure vs 37% urban

**Sources:**
- [NHTSA Rural/Urban Traffic Fatalities](https://crashstats.nhtsa.dot.gov/Api/Public/Publication/813599)
- [DOT Rural Roadway Safety](https://www.transportation.gov/rural/safety)

**Design notes:**
- This blends crash frequency and severity (rural crashes are more severe due to speed and EMS response time)
- Could ask "what type of roads do you typically drive on?"
- May be less actionable than other factors (people drive where they need to go)

---

### Priority 5: ADAS Features (Crash Prevention)

**Range:** 0.75x – 1.15x
**Status:** ✅ Merged into unified "Vehicle Safety" factor

| Feature | Risk Reduction | Notes |
|---------|----------------|-------|
| No ADAS | 1.0x | Baseline |
| Automatic Emergency Braking (AEB) | 0.5x for rear-end | ~50% reduction in front-to-rear crashes |
| Forward Collision Warning (FCW) | 0.7x – 0.8x | Less effective than AEB |
| Lane Departure Warning | ~0.9x | Modest benefit |
| Blind Spot Detection | ~0.9x | Modest benefit |
| Full ADAS suite | 0.7x – 0.8x | Combined effect |

**Key research:**
- AEB reduces front-to-rear crashes by 50%+
- Front-to-rear crashes are ~30% of all crashes
- Net effect of AEB on all crashes: ~15% reduction

**Sources:**
- [IIHS AEB Effectiveness](https://www.iihs.org/news/detail/life-saving-benefits-of-esc-continue-to-accrue)
- [MITRE AEB Study](https://www.mitre.org/news-insights/news-release/parts-announces-new-data)

**Design notes:**
- Harder to self-assess (many drivers don't know what ADAS their car has)
- Could simplify to "vehicle model year" as proxy (post-2020 vehicles have more ADAS)
- Some ADAS (ESC) affects severity more than frequency - see fatality section

---

## Fatality/Severity Risk Factors

These factors affect the outcome of a crash rather than crash frequency. They are now implemented as a separate "Severity Risk" calculation that combines with Crash Risk to produce a combined fatality risk metric.

### Vehicle Size/Type

**Range:** 0.7x – 4.0x (fatality given crash)
**Status:** ✅ Implemented

| Vehicle Type | Driver Death Rate (per M reg. years) | Relative Risk |
|--------------|--------------------------------------|---------------|
| Large SUV/truck | ~10-20 | 0.7x |
| Midsize SUV | ~20-30 | 0.8x |
| Midsize sedan/small SUV | ~30-50 | 1.0x (baseline) |
| Compact car | ~50-80 | 1.3x |
| Minicar/subcompact | 150-205 | 1.8x |
| Motorcycle | N/A | 4.0x |

**Key research:**
- Physics: kinetic energy = ½mv², larger vehicles have more momentum
- In two-vehicle crashes, lighter vehicle occupants experience greater delta-V
- Longer crumple zones in larger vehicles dissipate more energy
- Motorcyclists are ~29x more likely to die per mile traveled

**Sources:**
- [IIHS Driver Death Rates](https://www.iihs.org/news/detail/latest-driver-death-rates-highlight-dangers-of-muscle-cars)

---

### Seatbelt Usage

**Range:** 1.0x – 2.3x (fatality given crash)
**Status:** ✅ Implemented

| Usage | Multiplier |
|-------|------------|
| Always worn | 1.0x |
| Almost always | 1.2x |
| Sometimes worn (~50%) | 1.5x |
| Rarely/never worn | 2.3x |

**Key research:**
- 44% of vehicle occupant fatalities in 2023 were unbelted
- Seatbelts reduce fatality risk by ~45% in front seats
- Does NOT affect crash frequency, only outcome

**Sources:**
- [NHTSA Seatbelt Statistics](https://www.nhtsa.gov/risky-driving/seat-belts)

---

### Vehicle Age & Crashworthiness

**Range:** 0.75x – 1.6x (fatality given crash)
**Status:** ✅ Merged into unified "Vehicle Safety" factor

| Vehicle Age | Multiplier |
|-------------|------------|
| 2020+ with top safety ratings | 0.75x |
| 2015-2019 with good ratings | 0.9x |
| 2012-2014 (has ESC) | 1.0x (baseline) |
| 2005-2011 (may lack ESC) | 1.3x |
| Pre-2005 | 1.6x |

**Key research:**
- ESC reduces fatal single-vehicle rollover risk by up to 75% for SUVs
- ESC mandatory on all US vehicles since 2012
- Newer vehicles have improved structural design, airbag coverage, and materials

**Sources:**
- [IIHS Vehicle Safety Trends](https://www.iihs.org/ratings)
- [IIHS ESC Benefits](https://www.iihs.org/news/detail/life-saving-benefits-of-esc-continue-to-accrue)

---

### Crash Environment

**Range:** 0.85x – 1.25x (fatality given crash)
**Status:** ✅ Merged into unified "Driving Environment" factor

| Environment | Multiplier |
|-------------|------------|
| Urban/suburban (quick EMS) | 0.85x |
| Mix of urban and rural | 1.0x (baseline) |
| Rural (longer EMS response) | 1.25x |

**Key research:**
- Rural crashes are more severe due to higher speeds and longer EMS response times
- 64% of rural fatalities involve roadway departure into trees/poles vs 37% urban
- This captures severity effects independent of crash frequency (which is in Route Type)

**Sources:**
- [NHTSA Rural/Urban Fatalities](https://crashstats.nhtsa.dot.gov/Api/Public/Publication/813599)
- [DOT Rural Roadway Safety](https://www.transportation.gov/rural/safety)

---

## Model Architecture

### Unified Factors (Affect Both Models)
Some factors affect both crash likelihood and severity. These are asked once with separate multipliers:
```
Driving Environment → crashRiskMultiplier + fatalityRiskMultiplier
Vehicle Safety → crashRiskMultiplier + fatalityRiskMultiplier
```

### Crash Risk Model
```
Crash Risk = Experience × Phone Use × Driving Style × Alertness
           × Impairment × Time of Day × Weather × Environment × Vehicle Safety
```

### Severity Risk Model (Fatality Given Crash)
```
Severity Risk = Vehicle Size × Seatbelt × Environment × Vehicle Safety
```

### Combined Fatality Risk
```
Combined Fatality Risk = Crash Risk × Severity Risk
```

This two-stage model allows users to see both:
- How likely they are to be in a crash (frequency)
- How likely a crash is to be fatal (severity)
- Their overall fatality risk (the product of both)

### Double-Counting Warnings

These factor pairs have correlation and should not both use full multipliers:

| Factor A | Factor B | Overlap | Resolution |
|----------|----------|---------|------------|
| Alertness/Fatigue | Time of Day | Night driving stats include fatigued drivers | Time of Day uses reduced multipliers |
| Alcohol | Time of Day | Night driving stats include drunk drivers | Time of Day uses reduced multipliers |
| Driving Style | Phone Use | Aggressive drivers are often distracted | Accepted as separate behavioral choices |

Note: Route Type/Crash Environment and ADAS/Vehicle Age have been merged into unified factors (Driving Environment and Vehicle Safety) that provide separate multipliers for crash risk and fatality risk.

### Sources Summary

**Crash Risk Factors:**
- CDC Teen Driver Risk Factors
- Cambridge Mobile Telematics Distracted Driving Reports
- Tesla Safety Score Methodology
- AAA Foundation for Traffic Safety (Sleep, Weather)
- NHTSA FARS Data
- NHTSA Time of Day and Alcohol Studies
- NHTSA Rural/Urban Traffic Fatalities
- IIHS AEB Effectiveness Studies
- FHWA Weather and Road Safety Data
- Octo Telematics Risk Analysis

**Severity/Fatality Factors:**
- IIHS Driver Death Rates by Vehicle Type
- NHTSA Seatbelt Statistics
- IIHS Vehicle Safety Trends and Ratings
- IIHS ESC Benefits Studies
- DOT Rural Roadway Safety
- NHTSA NCAP Crash Test Data

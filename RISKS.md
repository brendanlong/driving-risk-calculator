# Raw Risk Data from Research Sources

This document contains raw odds ratios and risk multipliers extracted directly from research sources. Values are presented as originally reported, with normalization to "typical driver = 1.0x" where applicable.

**Important**: These are raw research findings with no adjustments for interaction effects or double-counting. The calculator.js applies various adjustments to avoid double-counting correlated behaviors.

---

## Understanding Study Methodology

Before using any risk multiplier, it's critical to understand how it was measured:

| Study Type | Causation Strength | Key Limitations |
|------------|-------------------|-----------------|
| **Randomized Controlled Trial** | Strong | Rare in driving research (ethics) |
| **Case-Control** | Moderate | Selection bias, recall bias |
| **Naturalistic Observation** | Moderate-Strong | Expensive, limited sample, observer effects |
| **Population Statistics (FARS, etc.)** | Correlation only | Heavy confounding, no individual causation |
| **Telematics/Insurance Data** | Correlation | Selection bias (opt-in), proprietary methods |
| **Meta-Analysis** | Varies | Depends on underlying studies |

**Common Confounders**: Age, gender, alcohol use, time of day, road type, and vehicle type are heavily correlated with each other. A "night driving" multiplier includes alcohol effects; a "young driver" multiplier includes phone use and speeding effects, etc.

---

## Table of Contents

1. [Baseline Statistics](#baseline-statistics)
2. [Speeding / Speed Risk](#speeding--speed-risk)
3. [Alcohol Impairment](#alcohol-impairment)
4. [Distraction / Phone Use](#distraction--phone-use)
5. [Fatigue / Sleep Deprivation](#fatigue--sleep-deprivation)
6. [Driver Experience / Age](#driver-experience--age)
7. [Road Type / Environment](#road-type--environment)
8. [Time of Day](#time-of-day)
9. [Weather](#weather)
10. [Vehicle Type / Size](#vehicle-type--size)
11. [Seatbelt Usage](#seatbelt-usage)
12. [Safety Technology](#safety-technology)
13. [Telematics / Driver Distribution](#telematics--driver-distribution)
14. [Defensive Driving Effectiveness](#defensive-driving-effectiveness)

---

## Baseline Statistics

| Metric | Value | Year | Source |
|--------|-------|------|--------|
| National fatality rate | 1.26 per 100M VMT | 2023 | [NHTSA Traffic Safety Facts](https://crashstats.nhtsa.dot.gov/) |
| National fatality rate | 1.33 per 100M VMT | 2022 | NHTSA |
| Total US traffic fatalities | 40,901 | 2023 | NHTSA |
| Total US traffic fatalities | 42,514 | 2022 | NHTSA |
| Average annual VMT per driver | 13,500 miles | 2022-2023 | [FHWA Highway Statistics](https://www.fhwa.dot.gov/policyinformation/statistics.cfm) |
| Police-reported crashes annually | ~6 million | 2022 | NHTSA |
| Average collision claim frequency | 1 per 17.9 years | - | NSC/Insurance data |

### Crash Causation (NHTSA NMVCCS)

> **Methodology**: In-depth crash investigation of a nationally representative sample of crashes where at least one vehicle was towed. Trained investigators arrived on-scene to determine the "critical reason" (the last event in the causal chain). This is **retrospective expert judgment**, not direct observation of behavior before crashes.
>
> **Causation**: Moderate. Identifies proximate cause but investigators assign blame post-hoc. "Recognition error" doesn't tell you *why* attention failed (phone? fatigue? road design?).
>
> **Confounding**: Categories overlap significantly. A drunk driver who runs a red light could be coded as "decision error" (running red) rather than "impairment." Speed is often under-coded because it's hard to prove post-crash.

| Critical Reason | % of Crashes | 95% CI | Notes |
|-----------------|--------------|--------|-------|
| Driver error (total) | 94% | ±2.2% | Includes all subcategories below |
| Recognition errors (inattention, distraction) | 41% | ±2.2% | "Looked but didn't see", internal/external distraction |
| Decision errors (speeding, illegal maneuvers) | 33% | ±3.7% | Too fast for conditions, misjudged gap |
| Performance errors (overcompensation, control) | 11% | ±2.7% | Poor directional control, panic braking |
| Non-performance errors (sleep) | 7% | ±1.0% | Fell asleep, medical emergency |
| Vehicle failure | 2% | ±0.7% | Tires, brakes, etc. |
| Environment | 2% | ±1.3% | Road conditions, visibility |

**Source**: [NHTSA National Motor Vehicle Crash Causation Survey](https://crashstats.nhtsa.dot.gov/Api/Public/Publication/812115)

---

## Speeding / Speed Risk

### Kloeden et al. (1997) - Urban 60 km/h Zones

> **Methodology**: **Case-control study** in Adelaide, Australia. Cases were drivers in casualty crashes. Controls were drivers on the same roads at similar times who didn't crash. Speed was measured by radar (controls) or estimated from crash evidence (cases).
>
> **Causation**: Moderate-strong for urban areas. Direct measurement of speed before crash vs. non-crash. However, speed was *estimated* for crash-involved vehicles from physical evidence, introducing measurement error.
>
> **Confounding**: Does not control for driver characteristics. Speeders may also be more aggressive, drunk, or distracted. The exponential curve may partially reflect that reckless people both speed AND have other risk factors.
>
> **Generalizability**: Limited to urban 60 km/h (~37 mph) zones. Risk curve is much steeper at low speed limits than highway speeds. Should NOT be applied directly to 65+ mph highways.

| Speed | Over Limit | Relative Risk | 95% CI | Normalized (1x = at limit) |
|-------|------------|---------------|--------|----------------------------|
| 60 km/h | 0 km/h | 1.00 | - | 1.0x |
| 65 km/h | +5 km/h (+3 mph) | 1.82 | 1.60-2.15 | 1.8x |
| 70 km/h | +10 km/h (+6 mph) | 3.57 | 2.70-5.28 | 3.6x |
| 75 km/h | +15 km/h (+9 mph) | 7.63 | 4.66-15.55 | 7.6x |
| 80 km/h | +20 km/h (+12 mph) | 17.66 | 8.08-55.49 | 17.7x |

**Source**: Kloeden et al. (1997), "Travelling Speed and the Risk of Crash Involvement"

### Elvik Power Model (2004, 2013)

> **Methodology**: **Meta-analysis** of multiple speed studies. Derives a mathematical relationship between mean speed changes and crash outcomes based on physics (kinetic energy) and empirical data.
>
> **Causation**: Strong theoretical basis (physics of kinetic energy), but the exponents are empirically fitted and vary by context.
>
> **Confounding**: Assumes speed is the only variable changing. In reality, roads with higher speed limits are designed differently (wider lanes, better sightlines). The model describes what happens when speed changes *on the same road*, not across different roads.

| Outcome | Exponent | Formula | Example |
|---------|----------|---------|---------|
| Fatal crashes | 4.0 | (v_new/v_old)^4 | +5% speed = +22% fatal risk |
| Injury crashes | 2.0 | (v_new/v_old)^2 | +5% speed = +10% injury risk |

**Example calculations**:
- 70 mph vs 65 mph baseline: (70/65)^4 = 1.34x fatal risk
- 80 mph vs 65 mph baseline: (80/65)^4 = 2.29x fatal risk

**Source**: Elvik et al., "The Power Model of the relationship between speed and road safety"

### Speeding in Fatalities

> **Methodology**: **Police report coding** from FARS (Fatal Accident Reporting System). Officers check a box if speeding was a factor. This is subjective and inconsistent across jurisdictions.
>
> **Causation**: Very weak. "Speeding involved" doesn't mean speeding *caused* the crash. A driver going 5 over who is rear-ended by a drunk driver gets coded as "speeding involved."
>
> **Confounding**: Heavy overlap with alcohol, night driving, rural roads, and young drivers.

| Metric | Value | Source |
|--------|-------|--------|
| Speeding involvement in all fatalities | 29% | NHTSA 2022 |
| Speeding fatalities on non-interstate roads | 87% | TxDOT 2022 |

---

## Alcohol Impairment

### Compton et al. (2002) - Fatal Crash Risk by BAC

> **Methodology**: **Case-control study** using FARS data for cases (fatal crashes) and roadside breath-testing surveys for controls (random drivers at same times/locations). BAC measured for both groups.
>
> **Causation**: Moderate-strong. Direct comparison of BAC in crash-involved vs. non-crash drivers. However, controls are a different population (agreed to stop for survey).
>
> **Confounding**: Does not adjust for other behaviors. Drunk drivers also speed, don't wear seatbelts, drive at night, etc. The high multipliers at 0.15%+ BAC include all correlated behaviors.

| BAC | Relative Risk | Normalized (1x = sober) |
|-----|---------------|-------------------------|
| 0.00% | 1.00 | 1.0x |
| 0.02% | 1.03 | 1.0x |
| 0.05% | 1.38 | 1.4x |
| 0.08% | 2.69 | 2.7x |
| 0.10% | 4.79 | 4.8x |
| 0.15% | 22.10 | 22x |
| 0.20% | 81.79 | 82x |

**Source**: Compton et al. (2002), "Crash Risk of Alcohol Impaired Driving"

### Blomberg et al. (2005) - Adjusted for Demographics

> **Methodology**: **Case-control study** with demographic adjustment. Cases from crash databases, controls from roadside surveys. Adjusted for age, gender, and race.
>
> **Causation**: Stronger than unadjusted studies because it controls for demographic confounders.
>
> **Confounding**: Still doesn't control for speeding or other behaviors. The extreme values (300-600x for young males at high BAC) may reflect that young drunk males also engage in extreme speeding and other risks.

| BAC | Relative Risk (Adjusted) | Notes |
|-----|--------------------------|-------|
| 0.00% | 1.00 | Baseline |
| 0.05% | 2.07 | Threshold of significant impairment |
| 0.08% | 3.93-4.0 | Legal limit |
| 0.10% | ~11.0+ | Exponential increase |
| 0.15% | 300-600 (single-vehicle) | Young males 16-20 only |

**Source**: [NHTSA Drug and Alcohol Crash Risk Study](https://www.nhtsa.gov/sites/nhtsa.gov/files/documents/812355_drugalcoholcrashrisk.pdf)

### Alcohol-Speed Interaction

> **Methodology**: Analysis of **Crash Investigation Sampling System** data examining speed choices by BAC level.
>
> **Causation**: Strong evidence of mechanism. Shows *why* alcohol is dangerous (disinhibition leads to speeding), not just that it correlates with crashes.
>
> **Implication**: If you use both an alcohol multiplier AND a speeding multiplier, you're double-counting ~50% of the alcohol effect.

**Key Finding**: At 0.08 BAC, approximately 50% of the increased fatality risk is attributable to speeding behavior (alcohol reduces inhibition, leading to faster driving).

**Implication**: "Pure" impairment risk at 0.08 BAC (controlling for speed) is likely ~2.0x, not 4.0x.

**Source**: Crash Investigation Sampling System analysis

### Alcohol Involvement by Time of Day

> **Methodology**: **Population statistics** from FARS. Percentage of fatal crashes where driver had BAC >= 0.08%.
>
> **Causation**: Correlation only. Shows when drunk driving happens, not the risk of driving at that time. A sober driver at 2am doesn't have 7x risk just because others are drunk.
>
> **Confounding**: Heavy. Late-night drivers are a different population (younger, more likely impaired). This data conflates "time of day" with "who drives at that time."

| Time Period | % Fatal Crashes with Alcohol | vs 9am-Noon |
|-------------|------------------------------|-------------|
| 9:00 AM - Noon | 9% | 1.0x (baseline) |
| 3:00 PM - 6:00 PM | 19% | 2.1x |
| 6:00 PM - 9:00 PM | 33% | 3.7x |
| 9:00 PM - Midnight | 46% | 5.1x |
| Midnight - 3:00 AM | 66% | 7.3x |

**Source**: [NHTSA FARS Data](https://crashstats.nhtsa.dot.gov/Api/Public/Publication/811523)

---

## Distraction / Phone Use

### VTTI Naturalistic Driving Studies

> **Methodology**: **Naturalistic observation** using cameras and sensors in ~100-3,500 vehicles over months/years. Researchers coded what drivers were doing in the seconds before crashes and matched these to non-crash "baseline" driving epochs.
>
> **Causation**: Strong. This is the gold standard for distraction research because it captures actual behavior immediately before real crashes, not self-reports or simulations.
>
> **Limitations**: Small sample sizes for crashes (rare events). Heavy trucks have different dynamics than light vehicles (23x texting finding applies ONLY to trucks). Novice vs experienced differences may reflect age, not just experience.
>
> **Confounding**: Relatively low. The within-driver comparison (same driver, distracted vs not) controls for driver characteristics. However, people may use phones more when already tired or stressed.

| Task | Light Vehicle OR | Heavy Truck OR | Notes |
|------|------------------|----------------|-------|
| Talking/Listening (hands-free) | 0.84-1.3 | ~1.0 | Inconclusive/negligible |
| Dialing | 2.49 (experienced) / 8.32 (novice) | 5.9 | Visual-manual task |
| Texting | 2.12 (experienced) / 3.87 (novice) | 23.2 | **23x applies ONLY to heavy trucks** |
| Reaching for phone | 7.05 (novice) | 6.7 | Physical distraction |
| Browsing | 2.5-12.2 | - | Visual-manual tasks |

**Baseline**: 1.0 = same driver, not distracted

**Key Finding**: Novice drivers have ~2-4x higher risk than experienced drivers for the same distraction task.

**Source**: [VTTI Naturalistic Driving Studies](https://www.vtti.vt.edu/)

### Eyes-Off-Road Time

> **Methodology**: Same VTTI naturalistic studies. Measured correlation between glance duration and crash/near-crash events.
>
> **Causation**: Strong. Direct observation of the mechanism (eyes off road → can't see hazards → crash).

| Duration | Risk Multiplier |
|----------|-----------------|
| <2 seconds | ~1.0x |
| >2 seconds | 2.0x+ |
| Text messaging average | 4.6 seconds eyes-off in 6-second interval |

**Source**: VTTI naturalistic studies

### Cambridge Mobile Telematics (CMT)

> **Methodology**: **Telematics data** from smartphone apps and insurance programs. Millions of trips with phone sensor data (screen touches, accelerometer). Crash events identified by impact detection or insurance claims.
>
> **Causation**: Moderate. Large sample size provides statistical power, but:
> - **Selection bias**: Users opted into telematics programs (may be safer or more tech-savvy than average)
> - **Proprietary algorithms**: Risk scores are computed internally, methodology not fully disclosed
> - **Correlation**: Phone interaction could correlate with other unmeasured behaviors
>
> **Confounding**: The 2.4x multiplier is for "high phone users" vs "low phone users." These groups likely differ in age, trip types, and other behaviors.

| Metric | Value | Baseline |
|--------|-------|----------|
| Phone interaction risk | 2.4x (240% higher) | Safest drivers (no phone use) |
| Phone use in minute before crash | 2.0x more likely | No recent phone use |
| Screen interaction prevalence | 58% of trips | - |
| Top 10% phone users | >2.4x | Non-users |

**Source**: [CMT Distracted Driving Report](https://www.cmtelematics.com/distracted-driving-report-2023/)

---

## Fatigue / Sleep Deprivation

### AAA Foundation Study

> **Methodology**: **Case-control study** using NHTSA crash investigation data. Cases were drivers in crashes; controls were non-crash drivers. Sleep in prior 24 hours obtained by interview.
>
> **Causation**: Moderate. Self-reported sleep is subject to recall bias (crash-involved drivers may rationalize "I was tired"). Sleep deprivation effects are also confounded with time of day (sleep-deprived people often drive late at night).
>
> **Confounding**: Heavy overlap with night driving and alcohol. Someone driving at 3am on <4 hours sleep is likely also in the "high-risk time of day" category.
>
> **BAC Equivalence**: The "equivalent to X BAC" comparisons are based on *reaction time impairment* in lab studies, not crash risk. The actual crash multipliers may differ.

| Hours Slept (past 24h) | Relative Risk | Equivalent BAC (reaction time) |
|------------------------|---------------|--------------------------------|
| 7+ hours | 1.0 | 0.00% (baseline) |
| 6-7 hours | 1.3 | ~0.03% |
| 5-6 hours | 1.9 | ~0.05% |
| 4-5 hours | 4.3 | 0.08-0.10% |
| <4 hours | 11.5 | 0.12-0.15% |

**Baseline**: 7+ hours of sleep = 1.0x

**Peak risk times**: 2:00-6:00 AM and 2:00-4:00 PM (circadian dips)

**Population prevalence**: 60% of adults admit to driving while tired.

**Source**: [AAA Foundation - Acute Sleep Deprivation and Risk of Motor Vehicle Crash Involvement](https://aaafoundation.org/acute-sleep-deprivation-risk-motor-vehicle-crash-involvement/)

---

## Driver Experience / Age

### Teen/New Driver Risk

> **Methodology**: **Population statistics** from FARS and state DMV records. Crash rates per VMT or per licensed driver by age group.
>
> **Causation**: Weak-Moderate. Age/experience is a proxy for many things:
> - **Skill**: New drivers lack hazard perception and vehicle control
> - **Risk-taking**: Teens take more risks (speeding, phone use, passengers)
> - **Exposure patterns**: Teens drive more at night, with passengers, on unfamiliar roads
>
> **Confounding**: Extremely heavy. The 3-4.5x multiplier for teens includes ALL of these factors bundled together. An experienced adult with teen driving patterns would have elevated risk; a cautious teen with adult patterns would have lower risk.
>
> **Separating factors**: The "first 250 miles" finding is more causal—it isolates the learning curve from age-related risk-taking.

| Age/Experience | Risk Multiplier | Baseline | Source |
|----------------|-----------------|----------|--------|
| 16-17 years old | 4.5x | Adults 30-59 | AAA Foundation |
| 16-19 years old | 3.0x | Drivers 20+ | CDC |
| 18-19 years old | ~2.25x | Adults 30-59 | AAA Foundation |
| First 250 miles of driving | 3.2 crashes per 10,000 miles | After 500 miles (1.3/10k) | Research studies |
| 16 vs 18-19 year olds | 1.5x | 18-19 year olds | IIHS |

**Experience curve**:
- New drivers (<2 years): 3.0x
- Novice (2-5 years): ~1.5x
- Experienced (5-10 years): 1.0x (baseline)
- 30-59 years old: Safest cohort (lowest risk-taking + adequate skill)

**Source**: [CDC Teen Driver Risk Factors](https://www.cdc.gov/teen-drivers/risk-factors/); [AAA Foundation](https://aaafoundation.org/)

### GDL (Graduated Driver Licensing) Effect

> **Methodology**: **Natural experiment / policy evaluation**. Compares crash rates before/after GDL implementation and across states with different GDL stringency.
>
> **Causation**: Moderate-strong. Policy changes are quasi-experimental. However, GDL restricts *exposure* (no night driving, no passengers), so reduction may reflect less driving, not safer driving.

| Intervention | Fatal Crash Reduction |
|--------------|----------------------|
| GDL laws for 16-17 year olds | Up to 21% |

---

## Road Type / Environment

### Crash Frequency (per 100M VMT)

> **Methodology**: **Administrative data** from state DOTs. Total crashes divided by total VMT on each road type.
>
> **Causation**: Moderate for the road itself, but weak for individual drivers. The rate reflects *who drives on each road type*, not just road design. Interstates have lower rates partly because drunk/impaired drivers are less likely to use them.
>
> **Confounding**:
> - **Driver selection**: Commuters use interstates; local trips use arterials
> - **Time of day**: Interstate use peaks during daylight commute hours
> - **Trip purpose**: Interstates are for longer trips by motivated drivers; arterials include short errand trips with more distraction
>
> **What this measures**: Population-average risk of driving on this road type, including the typical drivers who use it.

#### Texas (2022) - TxDOT

| Road Type | Crash Rate | vs Urban Arterial |
|-----------|------------|-------------------|
| Urban Interstates | 149.43 | 0.69x |
| Urban State Highways (arterials) | 218.06 | 1.0x (baseline) |
| Urban Farm-to-Market | 256.24 | 1.18x |
| Rural Interstates | 52.37 | 0.24x |
| Rural Farm-to-Market | 113.64 | 0.52x |

#### California (2022) - Caltrans

| Road Type | Crash Rate | vs Urban Arterial |
|-----------|------------|-------------------|
| Urban Full Freeways | 87 | 0.70x |
| Urban Conventional (4+ lanes) | 125 | 1.0x (baseline) |
| Rural Full Freeways | 45 | 0.36x |

**Source**: [TxDOT Crash Statistics](https://www.txdot.gov/); [Caltrans SWITRS](https://iswitrs.chp.ca.gov/)

### Severity (Fatalities per 1,000 Crashes)

> **Methodology**: **Administrative data**. Fatalities divided by total crashes on each road type.
>
> **Causation**: Strong for physics (higher speeds = more severe crashes). The severity differences are more causal than frequency because they reflect physics of impact, not driver selection.
>
> **Confounding**: Some confounding from vehicle type (more trucks on rural roads) and EMS response time (not the road's fault that hospitals are far away).

#### California (2022)

| Road Type | Fatality Rate | vs Urban Arterial |
|-----------|---------------|-------------------|
| Urban Freeways | 7.9 | 0.65x |
| Urban Arterials (4+ lanes) | 12.2 | 1.0x (baseline) |
| Rural Freeways | 17.3 | 1.42x |
| Rural Conventional Roads | 34.8 | 2.85x |

**Key Finding**: Rural undivided roads are 4.5x more lethal per crash than urban interstates.

### Rural vs Urban Fatality Rates

> **Methodology**: Same administrative data but aggregated to rural/urban.
>
> **Confounding**: "Rural" captures many things: road design, speed, EMS response time, seatbelt use rates, alcohol use rates. The 1.46x isn't purely "the road is more dangerous."

| Location | Fatality Rate per 100M VMT | vs Urban |
|----------|----------------------------|----------|
| Urban areas | 1.15 | 1.0x (baseline) |
| Rural areas | 1.68 | 1.46x |
| Rural non-Interstate roads | 2.01 | 1.75x |

**Rural road severity factors**:
- Higher speeds (55-70 mph vs 35-45 mph)
- Undivided traffic (head-on collision risk)
- Roadside hazards (trees, ditches, no barriers)
- Longer EMS response times (30-60 min vs 5-15 min)
- Lower seatbelt use in rural populations
- Higher alcohol impairment rates

**Source**: [NHTSA Traffic Safety Facts](https://crashstats.nhtsa.dot.gov/Api/Public/Publication/813599)

---

## Time of Day

### Night Driving Risk

> **Methodology**: **Population statistics** from FARS. Fatalities per VMT by time of day.
>
> **Causation**: Weak for "time of day" as an independent factor. The 3x night multiplier is almost entirely explained by:
> - **Alcohol**: 66% of midnight-3am fatal crashes involve alcohol
> - **Fatigue**: Circadian low point at 2-4am
> - **Driver selection**: Night drivers are younger, more likely impaired
>
> **De-confounded estimate**: Controlling for alcohol and fatigue, the *visibility/external* risk of night driving for an alert, sober driver is approximately 1.5-1.6x.
>
> **What this measures**: Risk of being on the road when drunk/fatigued drivers are also on the road + reduced visibility.

| Metric | Value | Source |
|--------|-------|--------|
| Nighttime fatality rate | ~3x daytime (per VMT) | NHTSA |
| Nighttime VMT | ~25% of total | NHTSA |
| Nighttime fatalities | 49% of passenger vehicle occupant fatalities | NHTSA |
| Weekend fatalities (Fri eve - Mon morn) | 43% (December 2023) | NHTSA |

**Note**: Raw 3x night multiplier is heavily confounded. For alert, sober drivers, visibility/external risk only is ~1.5-1.6x.

---

## Weather

> **Methodology**: **Administrative data** and **epidemiological studies**. FHWA compiles weather-related crash statistics. Research studies use case-crossover designs (same driver, same route, different weather).
>
> **Causation**: Moderate-Strong. Weather is largely exogenous (you can't choose to be a "rain driver"). Case-crossover studies control for driver characteristics.
>
> **Confounding**: People modify behavior in bad weather (drive slower, postpone trips). Observed crash rates reflect *net* effect of worse conditions + safer behavior. True risk at constant behavior would be higher.

| Weather Factor | Value | Source |
|----------------|-------|--------|
| Weather-related crashes | 21% of all crashes | FHWA |
| Weather-related deaths annually | ~5,000 | FHWA |
| Wet pavement | 70% of weather-related crashes | FHWA |
| Icy roads | 4x all other weather hazards combined (fatality) | Research |
| Snow day crash increase | 45%+ (non-fatal) | Research |
| First snow of season IRR | 1.14 | Research |

**Source**: [FHWA Weather Road Impact](https://ops.fhwa.dot.gov/weather/roadimpact.htm)

---

## Vehicle Type / Size

### Driver Death Rates (per million registered vehicle years)

> **Methodology**: **Population statistics** from FARS and vehicle registration data. Deaths per registered vehicle by make/model.
>
> **Causation**: Moderate for physics (mass protects occupants), but confounded by:
> - **Driver demographics**: Sports cars attract aggressive drivers; minivans attract cautious parents
> - **Use patterns**: Small cars used more in urban areas (lower speeds); trucks used more in rural areas
> - **Vehicle age**: Older vehicles lack safety features AND attract lower-income/higher-risk drivers
>
> **What this measures**: Population-average risk of owning this vehicle type, including typical owner behavior.
>
> **Physics-only estimate**: Controlling for driver behavior and use patterns, the mass effect is real but smaller (~1.3-1.5x small vs large, not 5-7x).

| Vehicle Type | Death Rate | vs Midsize |
|--------------|------------|------------|
| Mitsubishi Mirage G4 | 205 | 6.8x |
| Chevrolet Spark | 151 | 5.0x |
| Small cars (average) | 50-60 | 1.7-2.0x |
| Midsize sedan | ~30 | 1.0x (baseline) |
| Large luxury SUVs (BMW X3, Volvo XC90) | 0 or near-zero | ~0.0x |
| Large SUV/truck average | <15 | 0.5x |

**Physics**: In two-vehicle collisions, occupants of lighter vehicles experience greater delta-V (change in velocity) and higher g-forces. This is causal but doesn't explain the full 5-7x difference.

**Source**: [IIHS Driver Death Rates](https://www.iihs.org/news/detail/latest-driver-death-rates-highlight-dangers-of-muscle-cars)

### Motorcycle Risk

> **Methodology**: Population statistics. This is strongly causal—motorcycles provide no crash protection by design.

| Metric | Value |
|--------|-------|
| Motorcyclist fatality rate vs cars | 29x per mile traveled |

---

## Seatbelt Usage

> **Methodology**: **Population statistics** (FARS data on belt use in fatal crashes) and **matched-pair studies** (comparing belted vs unbelted occupants in the same crash).
>
> **Causation**: Strong. Matched-pair studies control for crash severity. The physics of restraint is well understood.
>
> **Confounding**: People who don't wear seatbelts also tend to speed, drink, and engage in other risky behaviors. The 2.3x fatality multiplier includes both the physical protection AND the fact that non-wearers are riskier drivers.
>
> **Physics-only estimate**: The seatbelt itself provides ~45-60% fatality reduction in equivalent crashes.

| Metric | Value | Source |
|--------|-------|--------|
| Unbelted occupants in fatalities | 44% | NHTSA 2023 |
| National seatbelt use rate | 91% | NHTSA 2023 |
| Seatbelt fatality reduction (same crash) | 45-60% | NHTSA |
| Unbelted vs belted fatality risk (population) | 2.0-2.3x | Research |

**Source**: [NHTSA Seatbelt Statistics](https://www.nhtsa.gov/risky-driving/seat-belts)

---

## Safety Technology

### Active Safety Systems

> **Methodology**: **Matched-pair studies** and **fleet comparisons**. IIHS compares crash rates for vehicles with/without specific features, controlling for driver demographics.
>
> **Causation**: Moderate-Strong. Feature presence is partially exogenous (comes with vehicle), but buyers who choose safety features may be safer drivers.
>
> **Confounding**: Limited. IIHS methodology controls for many factors. Main concern is that AEB-equipped vehicles are newer and have other safety improvements.

| System | Risk Reduction | Crash Type | Source |
|--------|----------------|------------|--------|
| AEB (Automatic Emergency Braking) | 50%+ | Front-to-rear crashes only | IIHS |
| ESC (Electronic Stability Control) | 75% | Fatal single-vehicle rollovers (SUVs) | IIHS |
| Full ADAS suite (2020+) | ~25% total crashes | All types | IIHS |

### Waymo Autonomous Vehicle Benchmark

> **Methodology**: **Fleet data** from Waymo operations. Compares Waymo crash rates to human benchmark on similar roads.
>
> **Causation**: Strong for "what AVs can achieve" but limited generalizability. Waymo operates in specific geofenced areas, excludes adverse weather, and has extensive HD mapping.
>
> **What this measures**: The theoretical floor of "perfect rule following" with current technology, not what human drivers could achieve.

| Metric | Waymo | Human Baseline | Reduction |
|--------|-------|----------------|-----------|
| Any-injury crashes | 0.74/M miles | 3.97/M miles | 81% (0.19x) |
| Injury crashes | 0.41/M miles | 2.78/M miles | 85% (0.15x) |
| Pedestrian injury | - | - | 92% (0.08x) |
| Intersection crashes | - | - | 96% (0.04x) |

**Source**: Waymo Safety Impact Report (7+ million miles)

---

## Telematics / Driver Distribution

### Octo Telematics (200+ billion miles)

> **Methodology**: **Telematics data** from insurance programs. Driving behaviors (hard braking, speeding, phone use) measured by sensors; claims used as outcome.
>
> **Causation**: Moderate. Large sample provides statistical power. Behavioral measures are objective. However:
> - **Selection bias**: Telematics users opt in, may be unrepresentative
> - **Claims vs crashes**: Not all crashes result in claims; not all claims are driver's fault
> - **Composite scores**: "Safest" vs "riskiest" is a composite of many behaviors, can't isolate individual factors
>
> **What this measures**: How much driving risk varies across the population, bundling all behavioral factors together.
>
> **Key insight**: The 10-14x range between safest and riskiest drivers is NOT the effect of any single behavior—it's the accumulated effect of people who do everything right vs everything wrong.

| Driver Percentile | Risk vs Mean | Normalized (1x = mean) |
|-------------------|--------------|------------------------|
| Top 10% (safest/elite) | 0.20-0.30x | 0.25x |
| 70-90% (good) | 0.40-0.60x | 0.50x |
| 30-70% (average) | 0.80-1.20x | 1.0x |
| 10-30% (poor) | 1.50-2.50x | 2.0x |
| Bottom 10% (dangerous) | 3.00-4.50x+ | 3.75x |
| Riskiest vs safest decile | 10-14x | - |

**Source**: Octo Telematics; Industry telematics data

### Insurance Premium Data

> **Methodology**: **Actuarial data**. Premiums reflect insurers' predictions of future claims based on past data.
>
> **Causation**: Moderate. Insurers have strong incentives to predict accurately. However, premiums also reflect:
> - **Adverse selection**: People who expect to crash buy more insurance
> - **Regulatory constraints**: Some factors can't legally be used
> - **Profit margins**: Not a pure risk measure
>
> **What this measures**: Insurer's best estimate of relative risk, which is a reasonable but imperfect proxy for true risk.

| Risk Factor | Premium Multiplier | Source |
|-------------|-------------------|--------|
| At-fault accident (recent) | 1.33-1.45x | Insurify |
| SR-22 minimum coverage | 1.38x | Oregon data |
| SR-22 with DUI (first offense) | 3.52x | Oregon data |
| SR-22 with multiple violations | 3.7-4.6x | Insurance market |

---

## Defensive Driving Effectiveness

### Training Programs

> **Methodology**: **Randomized and quasi-experimental studies**. DeKalb study randomly assigned students to training. Fleet studies compare before/after implementation.
>
> **Causation**:
> - **Standard DDC (5% reduction)**: Weak effect, may reflect selection (people who take course are already motivated)
> - **Smith System (60% reduction)**: Strong effect in controlled fleet environment with enforcement and ongoing monitoring
>
> **Confounding**: Fleet programs include multiple interventions (training + monitoring + incentives + consequences). Can't isolate training alone.

| Program/Intervention | Risk Reduction | Multiplier | Source |
|----------------------|----------------|------------|--------|
| Standard 8-hour DDC course | 5% | 0.95x | DeKalb Study |
| Smith System (commercial fleets) | 60%+ | 0.40x | Cintas implementation |
| Telematics engagement | 20% distraction, 9-15% hard braking | - | CMT |

### Commercial Fleet Benchmarks

> **Methodology**: **Fleet records**. Not controlled studies—these are selected examples of best-in-class performance.
>
> **Causation**: Weak for generalizability. UPS Circle of Honor drivers are a tiny, highly selected subset. They may have natural ability, favorable routes, or other advantages beyond training.
>
> **What this measures**: The upper bound of what's achievable with selection + training + monitoring + culture, not what any driver can achieve.

| Fleet | Achievement | Multiplier |
|-------|-------------|------------|
| UPS Circle of Honor | 10,000 drivers with 25+ years accident-free | Near 0x |
| UPS cumulative miles | 1.5 billion miles accident-free | ~0.05-0.10x |
| FedEx Freight Driver OOS Rate | 0.4% vs 5.8% national average | 0.07x |
| Top-tier commercial fleets | 50-80% lower crash rates | 0.20-0.50x |

### Theoretical Limits

> **Methodology**: Mathematical calculation based on NMVCCS crash causation data and Waymo empirical data.
>
> **What this means**: These aren't achievable by any individual—they represent what would happen if all human error were eliminated.

| Scenario | Multiplier | Basis |
|----------|------------|-------|
| Eliminating Recognition + Decision errors (74% of crashes) | 0.26x | NMVCCS data |
| Eliminating all human error (94% of crashes) | 0.06x | NMVCCS data |
| Unavoidable risk floor (environment, other drivers) | 0.05-0.10x | Statistical analysis |
| Waymo AV benchmark | 0.19x | Real-world data |

---

## Drug Impairment (Non-Alcohol)

### Marijuana (THC)

> **Methodology**: **Case-control studies**. Same design as alcohol studies.
>
> **Causation**: Weak. THC is detectable for days/weeks after use, so presence doesn't mean impairment at time of crash. When adjusted for demographics and alcohol, the effect largely disappears.
>
> **Confounding**: THC users tend to be younger and more likely to also use alcohol. The unadjusted 1.25x may entirely reflect demographics, not impairment.

| Metric | Value | Notes |
|--------|-------|-------|
| Unadjusted OR | 1.25 | Blomberg/NHTSA |
| Adjusted OR (controlling for age, gender, alcohol) | ~1.0 (not significant) | Effect disappears |
| High concentration (>5 ng/ml) | ~2.0x | Doubles risk |
| THC alone (estimated) | 1.2-1.8x | Equivalent to BAC 0.01-0.05% |

### Poly-Drug Synergistic Effects

> **Methodology**: Various studies on drug combinations.
>
> **Causation**: Strong theoretical basis (pharmacological interaction). Limited crash data.

Combination of alcohol and drugs produces synergistic impairment:
- Combined risk significantly higher than sum of individual risks
- Recommended synergy coefficient: 1.5-2.0x on combined sum

**Source**: NHTSA Drug and Alcohol Crash Risk Study

---

## Summary: Normalized Risk Multipliers

For quick reference, major risk factors normalized to typical driver = 1.0x:

| Factor | Low Risk | Typical | Elevated | High | Very High | Primary Methodology |
|--------|----------|---------|----------|------|-----------|---------------------|
| **Experience** | 0.7x (10+ yrs) | 1.0x | 1.5x (novice) | 3.0x (new) | 4.5x (16-17) | Population stats (confounded) |
| **Phone Use** | 0.75x (none) | 1.0x (hands-free) | 1.5x (glances) | 2.4x (handheld) | 8-23x (texting) | Naturalistic observation (strong) |
| **Speed** | 0.8x (conservative) | 1.0x (limit) | 1.8x (+5 mph) | 3.6x (+10 mph) | 7.6x (+15 mph) | Case-control (moderate) |
| **Alcohol (BAC)** | 1.0x (0.00%) | - | 1.4x (0.05%) | 4.0x (0.08%) | 22x (0.15%) | Case-control (moderate) |
| **Fatigue** | 0.85x (rested) | 1.0x | 1.9x (5-6h sleep) | 4.3x (4-5h) | 11.5x (<4h) | Case-control (moderate) |
| **Road Type (crash)** | 0.36x (rural freeway) | 1.0x (urban arterial) | 1.18x (minor road) | - | - | Admin data (confounded) |
| **Road Type (severity)** | 0.65x (urban freeway) | 1.0x (urban arterial) | 1.42x (rural freeway) | 2.85x (rural undivided) | - | Admin data (strong) |
| **Vehicle Size** | 0.5x (large SUV) | 1.0x (midsize) | 1.7x (small car) | 5x+ (minicar) | 29x (motorcycle) | Population stats (confounded) |
| **Seatbelt** | 1.0x (always) | - | 1.2x (usually) | 1.5x (sometimes) | 2.3x (never) | Matched-pair (strong) |
| **Time of Day** | 0.9x (daytime) | 1.0x (mixed) | 1.3x (evening) | 1.6x (late night) | - | Population stats (confounded) |

**Causation strength key**:
- **Strong**: Direct observation or physics-based, minimal confounding
- **Moderate**: Controlled studies but some confounding remains
- **Confounded**: Heavy overlap with other factors; use with caution when combining multipliers

---

## Key Takeaways for Calculator Design

1. **Don't multiply confounded factors at face value**: If using both "teen driver" (3x) and "phone use" (2.4x), you're likely double-counting because teens use phones more.

2. **Most "strong" multipliers come from naturalistic observation**: VTTI distraction data is the gold standard. Most other multipliers are from population statistics with heavy confounding.

3. **The alcohol-speed interaction is critical**: ~50% of alcohol's effect comes through speeding behavior. Using both multipliers at full value massively overstates risk.

4. **Night driving risk is mostly alcohol/fatigue**: For a sober, alert driver, night driving adds ~1.5-1.6x, not 3x.

5. **Vehicle size effects are confounded**: The 5-7x difference between minicars and large SUVs includes driver selection effects. Physics-only difference is ~1.3-1.5x.

6. **Road type affects frequency and severity differently**: Interstates have lowest crash frequency but rural roads have highest severity. These need separate treatment.

---

*Document generated from PDFs in docs/ directory. All values are raw research findings without calculator adjustments.*

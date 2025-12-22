# Driving Risk Calculator

A web-based calculator that helps people understand how their driving behavior affects their crash risk compared to the average driver.

## Quick Start

### GH Pages

View the calculator on GitHub pages: [Driving Risk Calculator](https://brendanlong.github.io/driving-risk-calculator/)

### Local

Open `index.html` in your browser, or serve it locally:

```bash
python3 -m http.server 8000
# Open http://localhost:8000
```

## How It Works

The calculator uses two separate multiplicative models:

### Unified Factors (Affect Both)
Some factors affect both crash likelihood and severity. These are asked once:
```
Environment & Vehicle Safety → applies to both Crash Risk and Severity Risk
```

### Crash Risk (Frequency)
```
Crash Risk = Experience × Phone Use × Speed/Following × Hazard Awareness × Alertness
           × Impairment × Time of Day × Weather × Environment × Vehicle Safety
```

### Severity Risk (Fatality Given Crash)
```
Severity Risk = Vehicle Size × Seatbelt × Environment × Vehicle Safety
```

### Combined Fatality Risk
```
Combined Fatality Risk = Crash Risk × Severity Risk
```

All factors default to 1.0x (average behavior). Selecting safer behaviors reduces your multiplier below 1.0; riskier behaviors increase it above 1.0.

### Output Metrics

- **Crash risk multiplier**: Your crash risk relative to average (e.g., 0.6x = 40% safer)
- **Years between crashes**: Based on the average of ~17.9 years, adjusted by your crash risk multiplier
- **Severity risk multiplier**: Your fatality risk given a crash occurs
- **Combined fatality risk**: Overall fatality risk (crash frequency × severity)
- **Lifetime fatality odds**: Expressed as "1 in X" over a 50-year driving career
- **Breakdown tables**: Show each factor's contribution with source citations

## Unified Factors (Affect Both Crash and Fatality Risk)

These factors affect both crash likelihood and severity. Each option has two multipliers.

| Factor | Crash Risk Range | Fatality Risk Range | Source |
|--------|------------------|---------------------|--------|
| **Driving Environment** | 0.85x – 1.3x | 0.85x – 1.25x | NHTSA Rural/Urban Fatalities |
| **Vehicle Safety Technology** | 0.75x – 1.0x | 0.75x – 1.6x | IIHS AEB/Vehicle Safety |

## Crash Risk Factors

These factors affect how likely you are to be involved in a crash.

| Factor | Range | Source |
|--------|-------|--------|
| **Driving Experience** | 0.7x – 3.0x | CDC Teen Driver Risk Factors |
| **Phone Use** | 0.75x – 8.0x | VTTI Naturalistic Driving Studies |
| **Speed & Following Distance** | 0.6x – 3.0x | Elvik Power Model, Kloeden et al. |
| **Hazard Scanning & Awareness** | 0.7x – 1.3x | NHTSA NMVCCS, Smith System |
| **Alertness/Fatigue** | 0.85x – 5.0x | AAA Foundation for Traffic Safety |
| **Alcohol/Impairment** | 1.0x – 7.0x | NHTSA Drug and Alcohol Crash Risk Study |
| **Time of Day** | 0.9x – 1.6x | NHTSA Time of Day Studies |
| **Weather Conditions** | 1.0x – 2.0x | FHWA Weather Road Impact |

### Crash Causation Breakdown (NHTSA NMVCCS)

According to NHTSA research, 94% of crashes are caused by human error:

| Error Category | % of Crashes | Addressed By |
|----------------|--------------|--------------|
| **Recognition Errors** | 41% | Hazard Scanning & Awareness, Phone Use |
| **Decision Errors** | 33% | Speed & Following Distance |
| **Performance Errors** | 11% | Prevented by avoiding emergencies |
| **Non-Performance** | 7% | Alertness/Fatigue |

This data comes from commercial fleet safety programs (Smith System, UPS Circle of Honor) which demonstrate that sustained defensive driving practices can achieve 60-70% crash reductions.

## Severity/Fatality Risk Factors

These factors affect how likely you are to be killed or seriously injured if a crash occurs.

| Factor | Range | Source |
|--------|-------|--------|
| **Vehicle Size/Type** | 0.7x – 4.0x | IIHS Driver Death Rates |
| **Seatbelt Usage** | 1.0x – 2.3x | NHTSA Seatbelt Statistics |

### Why These Factors?

These factors were selected because they:
- Have strong research support with quantifiable risk multipliers
- Are under the driver's direct control (behavioral, not demographic)
- Are independent enough to avoid double-counting (e.g., speed/following/aggression are merged into "Driving Style")
- Are easy to self-assess honestly

### Why Separate Crash and Fatality Risk?

Research shows that factors affecting crash frequency are different from factors affecting crash severity:
- A careful driver (low crash risk) in a minicar without a seatbelt has *high* fatality risk per crash
- A riskier driver in a large SUV with modern safety features has *lower* fatality risk per crash, but more crashes
- The combined model captures both dimensions of driving safety

### Interaction Effects

Some risk factors interact in ways that simple multiplication doesn't capture. This calculator models two key interactions:

1. **Experience × Phone Use**: Research shows novice drivers face 2-4x higher crash risk from phone use than experienced drivers (VTTI data: texting 3.87x for novice vs 2.12x for experienced). When both factors are elevated, an additional interaction multiplier is applied.

2. **Alcohol × Speed (Baked into Base Values)**: ~50% of alcohol-related crash risk is mediated through speeding behavior (alcohol reduces inhibition, leading to faster driving). To avoid double-counting, alcohol multipliers are reduced since speed risk is captured separately in the Driving Style factor.

### Distraction Risk Tiers

Phone use risk varies dramatically by activity type:

| Activity | Risk Multiplier | Notes |
|----------|-----------------|-------|
| Hands-free talking | ~1.0x | Cognitive distraction only; drivers compensate by watching road |
| GPS/music glances | ~1.5x | Brief visual distraction (<2 sec) |
| Handheld dialing/browsing | ~2.4x | Visual + manual distraction |
| Texting/social media | 8.0x+ | Visual + manual + cognitive ("perfect storm"); VTTI shows 8-23x |

### Sleep Deprivation Risk Tiers

Crash risk increases exponentially with sleep loss (AAA Foundation data):

| Sleep in Past 24h | Risk Multiplier | BAC Equivalent |
|-------------------|-----------------|----------------|
| 7+ hours | ~0.85x | Sober baseline |
| 5-6 hours | ~1.9x | ~0.05% BAC |
| 4-5 hours | ~4.3x | ~0.08% BAC |
| <4 hours | 11.5x | 0.12-0.15% BAC |

### Unified Factors

Some factors naturally affect both crash likelihood and severity. Rather than asking redundant questions, these are asked once with separate multipliers for each risk type:
- **Driving Environment**: Rural roads have higher crash rates (road design) AND more severe outcomes (higher speeds, longer EMS response)
- **Vehicle Safety**: Modern vehicles have crash *prevention* technology (ADAS) AND better *crashworthiness* (structure, airbags)

### Example Calculations

| Profile | Crash Risk | Severity Risk | Combined Fatality Risk |
|---------|------------|---------------|------------------------|
| Average driver (all defaults) | 1.0x (crash every ~18 years) | 1.0x | 1.0x (1 in 118 lifetime odds) |
| Safe driver (defensive, no phone, well-rested, large SUV, always belted) | ~0.25x (crash every ~70 years) | ~0.5x | ~0.13x (1 in 900+ lifetime odds) |
| Risky driver (aggressive, distracted, impaired, minicar, no seatbelt) | 50-100x+ (multiple crashes per year) | ~4x | 200x+ (extremely high risk) |

*Note: Alcohol multipliers are reduced to avoid double-counting speed-related risk. The "risky driver" example assumes impairment-only risk since speed is captured in "aggressive" driving style.*

## Design Principles

1. **Defensible numbers**: Every multiplier has a direct source citation
2. **Explicit calculations**: Users can see exactly how their score is computed
3. **Default to average**: All inputs start at 1.0x so users see how they differ from typical behavior
4. **Avoid double-counting**: Correlated factors (speed, following distance, hard braking) are merged per actuarial guidance

## Sources

### Crash Risk Factors
- [CDC Teen Driver Risk Factors](https://www.cdc.gov/teen-drivers/risk-factors/)
- [VTTI Naturalistic Driving Studies - Distraction Risk](https://pmc.ncbi.nlm.nih.gov/articles/PMC4183154/)
- [Cambridge Mobile Telematics Distracted Driving Report](https://www.cmtelematics.com/distracted-driving-report-2023/)
- [Elvik Power Model - Speed and Road Safety](https://www.toi.no/getfile.php?mmfileid=13206)
- [Tesla Safety Score Methodology](https://www.tesla.com/support/insurance/safety-score)
- [AAA Foundation Sleep Deprivation Study](https://aaafoundation.org/acute-sleep-deprivation-risk-motor-vehicle-crash-involvement/)
- [NHTSA Drug and Alcohol Crash Risk Study (Blomberg et al.)](https://www.nhtsa.gov/sites/nhtsa.gov/files/documents/812355_drugalcoholcrashrisk.pdf)
- [Crash Investigation Sampling System - Alcohol and Speed Interaction](https://pubmed.ncbi.nlm.nih.gov/39983026/)
- [NHTSA Time of Day and Alcohol-Impaired Driving](https://crashstats.nhtsa.dot.gov/Api/Public/Publication/811523)
- [FHWA Weather Road Impact](https://ops.fhwa.dot.gov/weather/roadimpact.htm)
- [NHTSA Rural/Urban Traffic Fatalities](https://crashstats.nhtsa.dot.gov/Api/Public/Publication/813599)
- [IIHS AEB Effectiveness](https://www.iihs.org/news/detail/life-saving-benefits-of-esc-continue-to-accrue)
- [NHTSA NMVCCS Critical Reasons for Crashes](https://crashstats.nhtsa.dot.gov/Api/Public/Publication/812115)
- [Smith System Defensive Driving - Fleet Safety Results](https://www.smith-system.com/blog/2023-10-03-how-cintas-reduces-collisions-and-saves-lives-with-smith-system)

### Severity/Fatality Factors
- [IIHS Driver Death Rates by Vehicle Type](https://www.iihs.org/news/detail/latest-driver-death-rates-highlight-dangers-of-muscle-cars)
- [NHTSA Seatbelt Statistics](https://www.nhtsa.gov/risky-driving/seat-belts)
- [IIHS Vehicle Safety Ratings](https://www.iihs.org/ratings)
- [DOT Rural Roadway Safety](https://www.transportation.gov/rural/safety)

See the `TODO.md` file for detailed research notes on factor validation and methodology.

## Methodology Validation

This calculator has been validated against an independent actuarial audit comparing its multipliers to epidemiological research from NHTSA, VTTI, IIHS, FHWA, and AAA Foundation. Key findings:

**Validated as Accurate:**
- Baseline fatality rate (1.26/100M VMT)
- Average annual VMT (13,500 miles)
- Crash interval baseline (17.9 years)
- New driver multiplier (3.0x)
- Alcohol multipliers (reduced to avoid double-counting with speed)
- Night driving multiplier (1.6x, de-confounded from alcohol/fatigue)
- Speed multipliers (conservative but defensible)
- Multiplicative model architecture (captures synergistic risk effects)

**Calibrated Based on Audit:**
- Phone use: Added texting tier (8.0x) to capture extreme visual-manual distraction risk
- Sleep deprivation: Added acute tier (5.0x) to capture severe sleep loss comparable to high BAC

## Limitations

- This is an estimate based on population-level statistics, not a prediction of individual outcomes
- Interaction effects are modeled but simplified from full actuarial approaches (GLM with interaction terms)
- Alcohol multipliers are reduced to avoid double-counting with speed; if you don't speed while impaired, actual risk may be higher than shown
- Some factors (Time of Day, Alertness, Impairment) have correlations that are partially but not fully accounted for
- Vehicle crashworthiness varies significantly within size classes
- Self-assessment may not perfectly reflect actual driving behavior

## Future Improvements

Potential additions for future versions:
- Passenger age factors (children, elderly passengers have different injury patterns)
- Motorcycle-specific risk factors (helmet use, visibility gear, riding experience)
- Geographic/regional adjustments (state-level crash rate variations)
- More granular vehicle safety ratings (specific IIHS/NCAP scores)

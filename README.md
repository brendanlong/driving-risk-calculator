# Driving Risk Calculator

A web-based calculator that helps people understand how their driving behavior affects their crash risk compared to the average driver.

## Quick Start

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
Crash Risk = Experience × Phone Use × Driving Style × Alertness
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
| **Phone Use** | 0.75x – 2.4x | Cambridge Mobile Telematics |
| **Driving Style** | 0.6x – 2.5x | Octo Telematics, Tesla Safety Score |
| **Alertness/Fatigue** | 0.85x – 2.0x | AAA Foundation for Traffic Safety |
| **Alcohol/Impairment** | 1.0x – 10.0x | NHTSA Drunk Driving Statistics |
| **Time of Day** | 0.9x – 1.6x | NHTSA Time of Day Studies |
| **Weather Conditions** | 1.0x – 2.0x | FHWA Weather Road Impact |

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

### Unified Factors

Some factors naturally affect both crash likelihood and severity. Rather than asking redundant questions, these are asked once with separate multipliers for each risk type:
- **Driving Environment**: Rural roads have higher crash rates (road design) AND more severe outcomes (higher speeds, longer EMS response)
- **Vehicle Safety**: Modern vehicles have crash *prevention* technology (ADAS) AND better *crashworthiness* (structure, airbags)

### Example Calculations

| Profile | Crash Risk | Severity Risk | Combined Fatality Risk |
|---------|------------|---------------|------------------------|
| Average driver (all defaults) | 1.0x (crash every ~18 years) | 1.0x | 1.0x (1 in 118 lifetime odds) |
| Safe driver (defensive, no phone, well-rested, large SUV, always belted) | ~0.25x (crash every ~70 years) | ~0.5x | ~0.13x (1 in 900+ lifetime odds) |
| Risky driver (aggressive, distracted, impaired, minicar, no seatbelt) | 100x+ (multiple crashes per year) | ~4x | 400x+ (extremely high risk) |

## Design Principles

1. **Defensible numbers**: Every multiplier has a direct source citation
2. **Explicit calculations**: Users can see exactly how their score is computed
3. **Default to average**: All inputs start at 1.0x so users see how they differ from typical behavior
4. **Avoid double-counting**: Correlated factors (speed, following distance, hard braking) are merged per actuarial guidance

## Sources

### Crash Risk Factors
- [CDC Teen Driver Risk Factors](https://www.cdc.gov/teen-drivers/risk-factors/)
- [Cambridge Mobile Telematics Distracted Driving Report](https://www.cmtelematics.com/distracted-driving-report-2023/)
- [Tesla Safety Score Methodology](https://www.tesla.com/support/insurance/safety-score)
- [AAA Foundation Sleep Deprivation Study](https://aaafoundation.org/acute-sleep-deprivation-risk-motor-vehicle-crash-involvement/)
- [NHTSA Drunk Driving Statistics](https://www.nhtsa.gov/risky-driving/drunk-driving)
- [NHTSA Time of Day and Alcohol-Impaired Driving](https://crashstats.nhtsa.dot.gov/Api/Public/Publication/811523)
- [FHWA Weather Road Impact](https://ops.fhwa.dot.gov/weather/roadimpact.htm)
- [NHTSA Rural/Urban Traffic Fatalities](https://crashstats.nhtsa.dot.gov/Api/Public/Publication/813599)
- [IIHS AEB Effectiveness](https://www.iihs.org/news/detail/life-saving-benefits-of-esc-continue-to-accrue)

### Severity/Fatality Factors
- [IIHS Driver Death Rates by Vehicle Type](https://www.iihs.org/news/detail/latest-driver-death-rates-highlight-dangers-of-muscle-cars)
- [NHTSA Seatbelt Statistics](https://www.nhtsa.gov/risky-driving/seat-belts)
- [IIHS Vehicle Safety Ratings](https://www.iihs.org/ratings)
- [DOT Rural Roadway Safety](https://www.transportation.gov/rural/safety)

See the `TODO.md` file for detailed research notes on factor validation and methodology.

## Limitations

- This is an estimate based on population-level statistics, not a prediction of individual outcomes
- Some factors (Time of Day, Alertness, Impairment) have correlations that are partially but not fully accounted for
- Vehicle crashworthiness varies significantly within size classes
- Self-assessment may not perfectly reflect actual driving behavior
- The model assumes factors are mostly independent; reduced multipliers are used where correlation is known

## Future Improvements

Potential additions for future versions:
- Passenger age factors (children, elderly passengers have different injury patterns)
- Motorcycle-specific risk factors (helmet use, visibility gear, riding experience)
- Geographic/regional adjustments (state-level crash rate variations)
- More granular vehicle safety ratings (specific IIHS/NCAP scores)

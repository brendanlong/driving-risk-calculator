# Driving Risk Calculator

A web-based calculator that helps people understand how their driving behavior affects their crash risk compared to the average driver.

## Quick Start

Open `index.html` in your browser, or serve it locally:

```bash
python3 -m http.server 8000
# Open http://localhost:8000
```

## How It Works

The calculator uses a multiplicative model where each behavioral factor contributes a risk multiplier:

```
Total Risk = Experience × Phone Use × Driving Style × Alertness
           × Impairment × Time of Day × Weather × Route Type × ADAS
```

All factors default to 1.0x (average behavior). Selecting safer behaviors reduces your multiplier below 1.0; riskier behaviors increase it above 1.0.

### Output Metrics

- **Risk multiplier**: Your crash risk relative to average (e.g., 0.6x = 40% safer)
- **Years between crashes**: Based on the average of ~17.9 years, adjusted by your multiplier
- **Breakdown table**: Shows each factor's contribution with source citations

## Risk Factors

| Factor | Range | Source |
|--------|-------|--------|
| **Driving Experience** | 0.7x – 3.0x | CDC Teen Driver Risk Factors |
| **Phone Use** | 0.75x – 2.4x | Cambridge Mobile Telematics |
| **Driving Style** | 0.6x – 2.5x | Octo Telematics, Tesla Safety Score |
| **Alertness/Fatigue** | 0.85x – 2.0x | AAA Foundation for Traffic Safety |
| **Alcohol/Impairment** | 1.0x – 10.0x | NHTSA Drunk Driving Statistics |
| **Time of Day** | 0.9x – 1.6x | NHTSA Time of Day Studies |
| **Weather Conditions** | 1.0x – 2.0x | FHWA Weather Road Impact |
| **Route Type** | 0.8x – 1.5x | NHTSA Rural/Urban Fatalities |
| **Vehicle Safety (ADAS)** | 0.75x – 1.15x | IIHS AEB Effectiveness |

### Why These Factors?

These factors were selected because they:
- Have strong research support with quantifiable risk multipliers
- Are under the driver's direct control (behavioral, not demographic)
- Are independent enough to avoid double-counting (e.g., speed/following/aggression are merged into "Driving Style")
- Are easy to self-assess honestly

### Example Calculations

| Profile | Result |
|---------|--------|
| Average driver (all defaults) | 1.0x (crash every ~18 years) |
| Safe driver (defensive, no phone, well-rested, modern car) | ~0.25x (crash every ~70 years) |
| Risky driver (aggressive, distracted, impaired, late night) | 100x+ (multiple crashes per year) |

## Design Principles

1. **Defensible numbers**: Every multiplier has a direct source citation
2. **Explicit calculations**: Users can see exactly how their score is computed
3. **Default to average**: All inputs start at 1.0x so users see how they differ from typical behavior
4. **Avoid double-counting**: Correlated factors (speed, following distance, hard braking) are merged per actuarial guidance

## Sources

- [CDC Teen Driver Risk Factors](https://www.cdc.gov/teen-drivers/risk-factors/)
- [Cambridge Mobile Telematics Distracted Driving Report](https://www.cmtelematics.com/distracted-driving-report-2023/)
- [Tesla Safety Score Methodology](https://www.tesla.com/support/insurance/safety-score)
- [AAA Foundation Sleep Deprivation Study](https://aaafoundation.org/acute-sleep-deprivation-risk-motor-vehicle-crash-involvement/)
- [NHTSA Drunk Driving Statistics](https://www.nhtsa.gov/risky-driving/drunk-driving)
- [NHTSA Time of Day and Alcohol-Impaired Driving](https://crashstats.nhtsa.dot.gov/Api/Public/Publication/811523)
- [FHWA Weather Road Impact](https://ops.fhwa.dot.gov/weather/roadimpact.htm)
- [NHTSA Rural/Urban Traffic Fatalities](https://crashstats.nhtsa.dot.gov/Api/Public/Publication/813599)
- [IIHS AEB Effectiveness](https://www.iihs.org/news/detail/life-saving-benefits-of-esc-continue-to-accrue)

See the `docs/` folder for detailed research reports on factor validation and methodology.

## Limitations

- This is an estimate based on population-level statistics, not a prediction of individual outcomes
- Some factors (Time of Day, Alertness, Impairment) have correlations that are partially but not fully accounted for
- Self-assessment may not perfectly reflect actual driving behavior
- The model assumes factors are mostly independent; reduced multipliers are used where correlation is known

## Future Improvements

Potential additions for future versions:
- Vehicle size/type (affects crash severity, not frequency)
- Seatbelt usage (affects injury severity, not crash frequency)
- Combined "injury risk" metric incorporating severity factors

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

### Why These Factors?

These four factors were selected because they:
- Have strong research support with quantifiable risk multipliers
- Are under the driver's direct control (behavioral, not demographic)
- Are independent enough to avoid double-counting (e.g., speed/following/aggression are merged into "Driving Style")
- Are easy to self-assess honestly

### Example Calculations

| Profile | Calculation | Result |
|---------|-------------|--------|
| Average driver | 1.0 × 1.0 × 1.0 × 1.0 | 1.0x (crash every ~18 years) |
| Safe driver | 0.7 × 0.75 × 0.6 × 0.85 | 0.27x (crash every ~67 years) |
| Risky driver | 3.0 × 2.4 × 2.5 × 2.0 | 36x (crash every ~6 months) |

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

See the `docs/` folder for detailed research reports on factor validation and methodology.

## Limitations

- This is an estimate based on population-level statistics, not a prediction of individual outcomes
- Other factors (vehicle type, road conditions, location, weather) also affect risk but are not included
- Self-assessment may not perfectly reflect actual driving behavior
- The model assumes factors are independent; in reality there may be some correlation

## Future Improvements

Potential additions for future versions:
- Alcohol/impairment factor (deferred from MVP due to sensitivity)
- Vehicle type/safety features
- Time-of-day exposure patterns
- Seatbelt usage (affects injury severity, not crash frequency)

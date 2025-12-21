// Driving Risk Calculator v4.0
// Explicit Risk × Exposure model with transparent assumptions
// Sources: NHTSA, IIHS, Octo Telematics, Tesla, Cambridge Mobile Telematics, Waymo, AAA Foundation

class RiskCalculator {
    constructor() {
        this.baselineRisk = 1.0; // Average driver baseline
        this.factors = {};
        this.recommendations = [];
    }

    // ============================================================
    // CONSTANT FACTORS (apply 100% of the time)
    // These are characteristics or consistent behaviors
    // ============================================================
    getConstantFactors() {
        return {
            // Experience level - CDC/IIHS: Novice drivers have 3x fatal crash rate
            experience: {
                0: { multiplier: 1.80, name: "Novice (less than 2 years licensed)", impact: "critical" },
                1: { multiplier: 1.20, name: "Intermediate (2-5 years)", impact: "medium" },
                2: { multiplier: 1.00, name: "Experienced (5+ years)", impact: "low" }
            },

            // Age-related factors - IIHS: Age affects reaction time, vision, cognitive processing
            ageGroup: {
                0: { multiplier: 1.40, name: "Teen (16-19) - developmental factors", impact: "high" },
                1: { multiplier: 1.00, name: "Young/middle adult (20-65)", impact: "low" },
                2: { multiplier: 1.15, name: "Senior (66-75) - mild decline", impact: "medium" },
                3: { multiplier: 1.35, name: "Elderly (76+) - moderate decline", impact: "high" }
            },

            // Seatbelt Usage - consistent habit; 44% of fatalities are unbelted
            seatbelt: {
                0: { multiplier: 1.00, name: "Always wear seatbelt", impact: "low" },
                1: { multiplier: 1.15, name: "Usually (occasional short trips without)", impact: "medium" },
                2: { multiplier: 1.50, name: "Sometimes forget", impact: "high" },
                3: { multiplier: 2.00, name: "Rarely or never", impact: "critical" }
            },

            // Phone use habits - CMT: 58% of trips involve phone interaction
            phoneUse: {
                0: { multiplier: 0.85, name: "Never (phone away/silenced)", impact: "high" },
                1: { multiplier: 1.00, name: "Hands-free calls only", impact: "low" },
                2: { multiplier: 1.25, name: "Occasional glances (navigation, music)", impact: "medium" },
                3: { multiplier: 1.80, name: "Frequent interaction (texting, browsing)", impact: "critical" }
            },

            // Driving Style - Octo Telematics + Tesla Safety Score
            drivingStyle: {
                0: { multiplier: 0.75, name: "Defensive (3s+ gap, smooth braking, anticipates)", impact: "high" },
                1: { multiplier: 1.00, name: "Normal (flow of traffic, occasional hard brake)", impact: "low" },
                2: { multiplier: 1.40, name: "Aggressive (tailgating, frequent hard braking)", impact: "high" },
                3: { multiplier: 2.00, name: "Very aggressive (chronic tailgating, harsh maneuvers)", impact: "critical" }
            },

            // Speed habits - NHTSA: 29% of fatalities involve speeding
            speed: {
                0: { multiplier: 0.90, name: "At or below speed limit", impact: "medium" },
                1: { multiplier: 1.00, name: "With flow of traffic (5-10 over)", impact: "low" },
                2: { multiplier: 1.30, name: "Frequently exceed (10-15 over)", impact: "high" },
                3: { multiplier: 1.70, name: "Significantly exceed (15+ over)", impact: "critical" }
            },

            // Vehicle Size - IIHS: Occupant protection varies by vehicle mass
            vehicleSize: {
                0: { multiplier: 1.15, name: "Small car / Minicar", impact: "medium" },
                1: { multiplier: 1.00, name: "Midsize sedan / Crossover / Small SUV", impact: "low" },
                2: { multiplier: 0.90, name: "Large SUV / Full-size truck", impact: "low" },
                3: { multiplier: 3.00, name: "Motorcycle", impact: "critical" }
            },

            // Vehicle maintenance - NHTSA: 2% of crashes, tire/brake failures
            maintenance: {
                0: { multiplier: 0.97, name: "Excellent (proactive maintenance, newer vehicle)", impact: "low" },
                1: { multiplier: 1.00, name: "Good (routine maintenance, address issues promptly)", impact: "low" },
                2: { multiplier: 1.08, name: "Fair (maintenance when needed, some delays)", impact: "medium" },
                3: { multiplier: 1.20, name: "Poor (deferred maintenance, known issues)", impact: "high" }
            },

            // Safety features - IIHS: AEB 50% rear-end reduction; ESC 75% rollover reduction
            safetyFeatures: {
                0: { multiplier: 1.10, name: "Minimal (pre-2012 vehicle, no ESC)", impact: "medium" },
                1: { multiplier: 1.00, name: "Standard (ESC, airbags, ABS)", impact: "low" },
                2: { multiplier: 0.85, name: "Advanced (AEB, blind spot, lane keeping)", impact: "high" }
            }
        };
    }

    // ============================================================
    // EXPOSURE-BASED FACTORS
    // Final multiplier = 1 + (per_occurrence_risk - 1) × exposure_fraction
    // This means: baseline risk + (excess risk × how often it applies)
    // ============================================================
    getExposureFactors() {
        return {
            // Alcohol impairment
            // Per-occurrence risk: BAC 0.08% = 4x, BAC 0.10% = 6x, BAC 0.15% = 12x
            alcohol: {
                perOccurrenceRisk: {
                    0: { risk: 1.00, name: "Sober", impact: "low" },
                    1: { risk: 1.50, name: "Slightly impaired (0.02-0.05% BAC)", impact: "medium" },
                    2: { risk: 4.00, name: "At legal limit (0.08% BAC)", impact: "critical" },
                    3: { risk: 8.00, name: "Significantly impaired (0.10%+ BAC)", impact: "critical" }
                },
                exposureFrequency: {
                    0: { fraction: 0.00, name: "Never", impact: "low" },
                    1: { fraction: 0.01, name: "Rarely (~1% of trips, monthly)", impact: "low" },
                    2: { fraction: 0.05, name: "Occasionally (~5% of trips, weekly)", impact: "medium" },
                    3: { fraction: 0.15, name: "Frequently (~15% of trips)", impact: "high" }
                },
                label: "Alcohol Impairment",
                riskLabel: "Impairment level when drinking",
                exposureLabel: "How often do you drive after drinking?"
            },

            // Fatigue / drowsiness
            // Per-occurrence: 17-21 hrs awake = 2x, 24+ hrs = 4x (equivalent to 0.10% BAC)
            fatigue: {
                perOccurrenceRisk: {
                    0: { risk: 1.00, name: "Well-rested (7+ hours sleep)", impact: "low" },
                    1: { risk: 1.30, name: "Mildly tired (5-6 hours sleep)", impact: "medium" },
                    2: { risk: 2.00, name: "Drowsy (fighting to stay awake)", impact: "high" },
                    3: { risk: 4.00, name: "Severely fatigued (<4 hours sleep)", impact: "critical" }
                },
                exposureFrequency: {
                    0: { fraction: 0.00, name: "Never drive tired", impact: "low" },
                    1: { fraction: 0.10, name: "Occasionally (~10% of trips)", impact: "low" },
                    2: { fraction: 0.30, name: "Often (~30% of trips)", impact: "medium" },
                    3: { fraction: 0.50, name: "Frequently (~50%+ of trips)", impact: "high" }
                },
                label: "Fatigue",
                riskLabel: "How tired are you when driving tired?",
                exposureLabel: "How often do you drive while tired?"
            },

            // Night driving (environmental risk: visibility, drunk others)
            // Per-occurrence: midnight-4AM is ~3x fatal crash rate (environmental only)
            nightDriving: {
                perOccurrenceRisk: {
                    0: { risk: 1.00, name: "Daytime (6AM-6PM)", impact: "low" },
                    1: { risk: 1.30, name: "Evening (6PM-9PM)", impact: "low" },
                    2: { risk: 1.70, name: "Late evening (9PM-midnight)", impact: "medium" },
                    3: { risk: 2.50, name: "Late night (midnight-4AM)", impact: "high" }
                },
                exposureFrequency: {
                    0: { fraction: 0.00, name: "Never (daytime only)", impact: "low" },
                    1: { fraction: 0.15, name: "Occasionally (~15% of trips)", impact: "low" },
                    2: { fraction: 0.30, name: "Regularly (~30% of trips)", impact: "medium" },
                    3: { fraction: 0.50, name: "Frequently (~50%+ of trips)", impact: "high" }
                },
                label: "Night Driving",
                riskLabel: "Latest you typically drive",
                exposureLabel: "How often do you drive at that time?"
            },

            // Adverse weather
            // Per-occurrence: rain = 1.3x, snow/ice = 1.5-2x
            weather: {
                perOccurrenceRisk: {
                    0: { risk: 1.00, name: "Clear/dry conditions", impact: "low" },
                    1: { risk: 1.30, name: "Rain", impact: "medium" },
                    2: { risk: 1.70, name: "Heavy rain / light snow", impact: "high" },
                    3: { risk: 2.20, name: "Snow / ice / severe conditions", impact: "critical" }
                },
                exposureFrequency: {
                    0: { fraction: 0.00, name: "Avoid entirely (postpone trips)", impact: "low" },
                    1: { fraction: 0.05, name: "Rarely (~5% of trips)", impact: "low" },
                    2: { fraction: 0.15, name: "When necessary (~15% of trips)", impact: "medium" },
                    3: { fraction: 0.25, name: "Regularly (~25% of trips)", impact: "medium" }
                },
                label: "Adverse Weather",
                riskLabel: "Worst conditions you drive in",
                exposureLabel: "How often do you drive in those conditions?"
            },

            // Road type (rural vs urban)
            // Per-occurrence: rural two-lane = 1.46x fatality rate
            roadType: {
                perOccurrenceRisk: {
                    0: { risk: 0.85, name: "Interstate/divided highway", impact: "low" },
                    1: { risk: 1.00, name: "Urban arterials", impact: "low" },
                    2: { risk: 1.20, name: "Suburban streets", impact: "medium" },
                    3: { risk: 1.50, name: "Rural two-lane roads", impact: "high" }
                },
                exposureFrequency: {
                    // Note: this is "what % of your driving is on your riskiest road type"
                    0: { fraction: 0.20, name: "Occasionally (~20%)", impact: "low" },
                    1: { fraction: 0.40, name: "Often (~40%)", impact: "low" },
                    2: { fraction: 0.60, name: "Mostly (~60%)", impact: "medium" },
                    3: { fraction: 0.80, name: "Almost always (~80%)", impact: "high" }
                },
                label: "Road Type",
                riskLabel: "Riskiest road type you use",
                exposureLabel: "How much of your driving is on that road type?"
            }
        };
    }

    // Calculate effective multiplier for an exposure factor
    // Formula: 1 + (risk - 1) × exposure
    // Example: 4x risk at 5% exposure = 1 + (4-1) × 0.05 = 1.15x
    calculateExposureMultiplier(riskValue, exposureFraction) {
        return 1 + (riskValue - 1) * exposureFraction;
    }

    calculateRisk(formData) {
        const constantFactors = this.getConstantFactors();
        const exposureFactors = this.getExposureFactors();
        let totalMultiplier = 1.0;
        this.factors = {};
        this.recommendations = [];

        // Process constant factors (apply 100% of the time)
        for (const [factor, options] of Object.entries(constantFactors)) {
            const value = formData[factor];
            if (value === undefined) continue;

            const factorData = options[value];
            if (factorData) {
                totalMultiplier *= factorData.multiplier;
                this.factors[factor] = {
                    name: factorData.name,
                    multiplier: factorData.multiplier,
                    impact: factorData.impact,
                    value: value,
                    type: 'constant'
                };

                // Generate recommendations for high-impact negative factors
                if (factorData.multiplier > 1.15 && factorData.impact !== "low") {
                    this.recommendations.push({
                        factor: factor,
                        current: factorData.name,
                        suggestion: this.getSuggestion(factor, value),
                        potentialReduction: this.getPotentialReductionConstant(factor, value, constantFactors)
                    });
                }
            }
        }

        // Process exposure-based factors (risk × exposure)
        for (const [factor, config] of Object.entries(exposureFactors)) {
            const riskValue = formData[factor + 'Risk'];
            const exposureValue = formData[factor + 'Exposure'];

            if (riskValue === undefined || exposureValue === undefined) continue;

            const riskData = config.perOccurrenceRisk[riskValue];
            const exposureData = config.exposureFrequency[exposureValue];

            if (riskData && exposureData) {
                const effectiveMultiplier = this.calculateExposureMultiplier(
                    riskData.risk,
                    exposureData.fraction
                );

                totalMultiplier *= effectiveMultiplier;

                this.factors[factor] = {
                    name: `${riskData.name} × ${exposureData.name}`,
                    multiplier: effectiveMultiplier,
                    perOccurrenceRisk: riskData.risk,
                    exposureFraction: exposureData.fraction,
                    riskName: riskData.name,
                    exposureName: exposureData.name,
                    impact: riskData.impact === 'critical' || exposureData.impact === 'high' ? 'high' :
                           riskData.impact === 'high' ? 'medium' : 'low',
                    type: 'exposure'
                };

                // Generate recommendations if exposure multiplier is significant
                if (effectiveMultiplier > 1.10) {
                    this.recommendations.push({
                        factor: factor,
                        current: `${riskData.name} (${(exposureData.fraction * 100).toFixed(0)}% of trips)`,
                        suggestion: this.getSuggestion(factor, riskValue),
                        potentialReduction: Math.round((1 - 1/effectiveMultiplier) * 100)
                    });
                }
            }
        }

        return {
            multiplier: totalMultiplier,
            category: this.getRiskCategory(totalMultiplier),
            factors: this.factors,
            recommendations: this.sortRecommendations(this.recommendations)
        };
    }

    getRiskCategory(multiplier) {
        if (multiplier <= 0.35) {
            return {
                name: "Elite",
                description: "Top 1-5% of safest drivers - approaching unavoidable risk floor",
                color: "#10b981",
                percentile: "99th"
            };
        } else if (multiplier <= 0.65) {
            return {
                name: "Excellent",
                description: "Top 10% of safest drivers (65-75% below average risk)",
                color: "#22c55e",
                percentile: "90th"
            };
        } else if (multiplier <= 0.90) {
            return {
                name: "Good",
                description: "Safer than average - good defensive habits",
                color: "#84cc16",
                percentile: "75th"
            };
        } else if (multiplier <= 1.30) {
            return {
                name: "Average",
                description: "Typical population risk levels",
                color: "#eab308",
                percentile: "50th"
            };
        } else if (multiplier <= 2.50) {
            return {
                name: "Elevated",
                description: "Higher risk category - improvements recommended",
                color: "#f97316",
                percentile: "30th"
            };
        } else {
            return {
                name: "High Risk",
                description: "Bottom 10% - significant risk reduction possible",
                color: "#ef4444",
                percentile: "10th"
            };
        }
    }

    getSuggestion(factor, currentValue) {
        const suggestions = {
            // Constant factors
            experience: "Consider advanced driving courses; practice in varied conditions",
            ageGroup: "Regular vision/hearing checks; consider refresher courses; know your limits",
            seatbelt: "Always wear seatbelt - reduces fatality risk by 45%",
            phoneUse: "Put phone in glovebox or enable Do Not Disturb While Driving mode",
            drivingStyle: "Maintain 3+ second following distance; anticipate 10-15 seconds ahead",
            speed: "Match or stay below speed limit; crash energy quadruples when speed doubles",
            vehicleSize: "Consider vehicle with higher safety ratings; larger vehicles offer better protection",
            maintenance: "Regular tire pressure checks, brake inspections; address issues promptly",
            safetyFeatures: "Consider upgrading to vehicle with AEB, ESC, lane-keeping assist",
            // Exposure factors
            alcohol: "Never drive after any alcohol - use rideshare or designated driver",
            fatigue: "Prioritize sleep; pull over if drowsy; avoid driving when sleep-deprived",
            nightDriving: "Limit late-night driving when other impaired drivers are most prevalent",
            weather: "Postpone non-essential trips during severe weather; reduce speed in rain/snow",
            roadType: "Prefer divided highways over rural two-lane roads when possible"
        };
        return suggestions[factor] || "Improve this factor to reduce risk";
    }

    getPotentialReductionConstant(factor, currentValue, constantFactors) {
        const currentMultiplier = constantFactors[factor][currentValue].multiplier;
        // Find the best option for this factor
        const bestOption = Object.values(constantFactors[factor])
            .reduce((min, option) => option.multiplier < min.multiplier ? option : min);

        const reduction = ((currentMultiplier - bestOption.multiplier) / currentMultiplier * 100);
        return Math.round(reduction);
    }

    sortRecommendations(recommendations) {
        // Sort by potential reduction (highest impact first)
        return recommendations.sort((a, b) => b.potentialReduction - a.potentialReduction);
    }
}

// UI Controller
class UIController {
    constructor() {
        this.calculator = new RiskCalculator();
        this.form = document.getElementById('riskForm');
        this.results = document.getElementById('results');

        this.init();
    }

    init() {
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });
    }

    handleFormSubmit() {
        const formData = new FormData(this.form);
        const data = {};

        for (const [key, value] of formData.entries()) {
            data[key] = parseInt(value);
        }

        const results = this.calculator.calculateRisk(data);
        this.displayResults(results);

        // Scroll to results
        this.results.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    displayResults(results) {
        // Show results section
        this.results.style.display = 'block';

        // Update risk score
        document.getElementById('scoreValue').textContent = results.multiplier.toFixed(2) + 'x';
        document.getElementById('scoreValue').style.color = results.category.color;

        // Update category
        const categoryBadge = document.querySelector('.category-badge');
        categoryBadge.textContent = results.category.name;
        categoryBadge.style.backgroundColor = results.category.color;
        document.querySelector('.category-description').textContent = results.category.description;

        // Update comparison
        this.updateComparison(results.multiplier, results.category.color);

        // Update factor breakdown
        this.displayFactorBreakdown(results.factors);

        // Update recommendations
        this.displayRecommendations(results.recommendations);
    }

    updateComparison(multiplier, color) {
        const comparisonBar = document.getElementById('comparisonBar');
        const comparisonText = document.getElementById('comparisonText');

        let percentage, text;

        if (multiplier < 1.0) {
            // Safer than average
            percentage = (1.0 - multiplier) * 100;
            text = `${percentage.toFixed(0)}% safer than average driver`;
            comparisonBar.style.background = `linear-gradient(90deg, ${color} 0%, ${color} ${percentage}%, #e5e7eb ${percentage}%)`;
        } else if (multiplier > 1.0) {
            // Riskier than average
            percentage = (multiplier - 1.0) * 100;
            text = `${percentage.toFixed(0)}% higher risk than average`;
            comparisonBar.style.background = `linear-gradient(90deg, #e5e7eb 0%, #e5e7eb ${100-Math.min(percentage, 100)}%, ${color} ${100-Math.min(percentage, 100)}%)`;
        } else {
            text = "At average risk level";
            comparisonBar.style.background = "#eab308";
        }

        comparisonText.textContent = text;
    }

    displayFactorBreakdown(factors) {
        const factorList = document.getElementById('factorList');
        factorList.innerHTML = '';

        const factorNames = {
            // Constant factors
            experience: "Experience Level",
            ageGroup: "Age Group",
            seatbelt: "Seatbelt Usage",
            phoneUse: "Phone Distraction",
            drivingStyle: "Driving Style",
            speed: "Speed Behavior",
            vehicleSize: "Vehicle Size",
            maintenance: "Vehicle Maintenance",
            safetyFeatures: "Safety Technology",
            // Exposure factors
            alcohol: "Alcohol",
            fatigue: "Fatigue",
            nightDriving: "Night Driving",
            weather: "Weather",
            roadType: "Road Type"
        };

        for (const [key, data] of Object.entries(factors)) {
            const factorDiv = document.createElement('div');
            factorDiv.className = 'factor-item';

            const impact = data.multiplier > 1.15 ? 'negative' :
                          data.multiplier < 0.90 ? 'positive' : 'neutral';

            if (data.type === 'exposure') {
                // Show the exposure calculation breakdown
                factorDiv.innerHTML = `
                    <div class="factor-header">
                        <span class="factor-name">${factorNames[key] || key}</span>
                        <span class="factor-multiplier factor-${impact}">${data.multiplier.toFixed(2)}x</span>
                    </div>
                    <div class="factor-description exposure-breakdown">
                        <span class="exposure-risk">${data.riskName}</span>
                        <span class="exposure-formula">× ${(data.exposureFraction * 100).toFixed(0)}% of trips</span>
                    </div>
                `;
            } else {
                factorDiv.innerHTML = `
                    <div class="factor-header">
                        <span class="factor-name">${factorNames[key] || key}</span>
                        <span class="factor-multiplier factor-${impact}">${data.multiplier.toFixed(2)}x</span>
                    </div>
                    <div class="factor-description">${data.name}</div>
                `;
            }

            factorList.appendChild(factorDiv);
        }
    }

    displayRecommendations(recommendations) {
        const recommendationList = document.getElementById('recommendationList');

        if (recommendations.length === 0) {
            recommendationList.innerHTML = '<p class="no-recommendations">Excellent! You\'re following best practices across all major risk factors.</p>';
            return;
        }

        recommendationList.innerHTML = '';

        const factorNames = {
            // Constant factors
            experience: "Experience",
            ageGroup: "Age",
            seatbelt: "Seatbelt",
            phoneUse: "Phone Use",
            drivingStyle: "Driving Style",
            speed: "Speed",
            vehicleSize: "Vehicle",
            maintenance: "Maintenance",
            safetyFeatures: "Safety Tech",
            // Exposure factors
            alcohol: "Alcohol",
            fatigue: "Fatigue",
            nightDriving: "Night Driving",
            weather: "Weather",
            roadType: "Road Type"
        };

        recommendations.slice(0, 5).forEach((rec, index) => {
            const recDiv = document.createElement('div');
            recDiv.className = 'recommendation-item';

            recDiv.innerHTML = `
                <div class="rec-header">
                    <span class="rec-number">${index + 1}</span>
                    <span class="rec-title">${factorNames[rec.factor] || rec.factor}</span>
                    <span class="rec-impact">-${rec.potentialReduction}% risk</span>
                </div>
                <div class="rec-current">Current: ${rec.current}</div>
                <div class="rec-suggestion">${rec.suggestion}</div>
            `;

            recommendationList.appendChild(recDiv);
        });
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new UIController();
});

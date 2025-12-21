// Driving Risk Calculator
// Based on research from NHTSA, IIHS, Octo Telematics, Tesla, Cambridge Mobile Telematics, and Waymo

class RiskCalculator {
    constructor() {
        this.baselineRisk = 1.0; // Average driver
        this.factors = {};
        this.recommendations = [];
    }

    // Risk multipliers based on research data
    getRiskMultipliers() {
        return {
            // Phone use - Cambridge Mobile Telematics: 240% increase (2.4x) for frequent users
            phoneUse: {
                0: { multiplier: 0.80, name: "No phone use", impact: "high" },
                1: { multiplier: 1.00, name: "Hands-free only", impact: "low" },
                2: { multiplier: 1.50, name: "Occasional phone glances", impact: "high" },
                3: { multiplier: 2.40, name: "Frequent phone interaction", impact: "critical" }
            },

            // Defensive driving - Octo Telematics: Top 10% at 0.20-0.30x, Bottom 10% at 3.0-4.5x
            defensiveDriving: {
                3: { multiplier: 0.27, name: "Excellent defensive driver", impact: "critical" },
                2: { multiplier: 0.65, name: "Good defensive practices", impact: "high" },
                1: { multiplier: 1.00, name: "Average driving habits", impact: "medium" },
                0: { multiplier: 2.20, name: "Poor anticipation/following", impact: "critical" }
            },

            // Alcohol - NHTSA: 66% of midnight-3AM crashes involve alcohol
            alcohol: {
                0: { multiplier: 0.70, name: "Never drive after drinking", impact: "critical" },
                1: { multiplier: 1.00, name: "Rare minimal consumption", impact: "low" },
                2: { multiplier: 1.80, name: "Occasional legal limit", impact: "high" },
                3: { multiplier: 4.50, name: "Sometimes impaired", impact: "critical" }
            },

            // Fatigue - NHTSA: 7% of crashes, but underreported
            fatigue: {
                0: { multiplier: 0.85, name: "Never drive drowsy", impact: "medium" },
                1: { multiplier: 1.00, name: "Rarely tired", impact: "low" },
                2: { multiplier: 1.40, name: "Sometimes drowsy", impact: "high" },
                3: { multiplier: 2.10, name: "Frequently fatigued", impact: "critical" }
            },

            // Time of day - NHTSA: 3x higher fatality rate at night, 7.3x alcohol rate midnight-3AM
            timeOfDay: {
                0: { multiplier: 0.75, name: "Daytime driving only", impact: "medium" },
                1: { multiplier: 1.00, name: "Include early evening", impact: "low" },
                2: { multiplier: 1.45, name: "Late evening hours", impact: "medium" },
                3: { multiplier: 2.80, name: "Midnight-4AM frequently", impact: "critical" }
            },

            // Weather - NHTSA: 21% of crashes, 45% increase on snow days
            weather: {
                0: { multiplier: 0.85, name: "Avoid bad weather", impact: "medium" },
                1: { multiplier: 1.00, name: "Light rain only", impact: "low" },
                2: { multiplier: 1.30, name: "Drive in rain/snow", impact: "medium" },
                3: { multiplier: 1.65, name: "All weather conditions", impact: "high" }
            },

            // Road type - NHTSA: Rural 1.68 vs Urban 1.15 fatality rate (46% higher)
            roadType: {
                0: { multiplier: 0.80, name: "Mostly interstate", impact: "medium" },
                1: { multiplier: 1.00, name: "Mixed highway/urban", impact: "low" },
                2: { multiplier: 1.20, name: "Urban/some rural", impact: "medium" },
                3: { multiplier: 1.50, name: "Frequent rural roads", impact: "high" }
            },

            // Speed - NHTSA: 29% of fatalities involve speeding
            speed: {
                0: { multiplier: 0.80, name: "At/below speed limit", impact: "high" },
                1: { multiplier: 1.00, name: "With flow of traffic", impact: "low" },
                2: { multiplier: 1.45, name: "Frequently speed (10-15 over)", impact: "high" },
                3: { multiplier: 2.10, name: "Significantly exceed limits", impact: "critical" }
            },

            // Following distance - Tesla Safety Score: <1 sec headway critical factor
            following: {
                0: { multiplier: 0.75, name: "3+ second following distance", impact: "high" },
                1: { multiplier: 1.00, name: "2-3 seconds", impact: "low" },
                2: { multiplier: 1.55, name: "1-2 seconds", impact: "high" },
                3: { multiplier: 2.30, name: "Tailgating (<1 second)", impact: "critical" }
            },

            // Maintenance - NHTSA: 2% of crashes, but 57% are tire/brake failures
            maintenance: {
                0: { multiplier: 0.95, name: "Excellent maintenance", impact: "low" },
                1: { multiplier: 1.00, name: "Good maintenance", impact: "low" },
                2: { multiplier: 1.15, name: "Fair maintenance", impact: "medium" },
                3: { multiplier: 1.45, name: "Poor/deferred maintenance", impact: "high" }
            },

            // Safety features - IIHS: AEB 50% reduction in rear-end, ESC 75% rollover reduction
            safetyFeatures: {
                2: { multiplier: 0.70, name: "Full ADAS suite", impact: "high" },
                1: { multiplier: 0.90, name: "ESC and basic features", impact: "medium" },
                0: { multiplier: 1.20, name: "Minimal safety tech", impact: "high" }
            }
        };
    }

    calculateRisk(formData) {
        const multipliers = this.getRiskMultipliers();
        let totalMultiplier = 1.0;
        this.factors = {};
        this.recommendations = [];

        // Calculate compound risk multiplier
        for (const [factor, value] of Object.entries(formData)) {
            const factorData = multipliers[factor][value];
            if (factorData) {
                totalMultiplier *= factorData.multiplier;
                this.factors[factor] = {
                    name: factorData.name,
                    multiplier: factorData.multiplier,
                    impact: factorData.impact,
                    value: value
                };

                // Generate recommendations for high-impact negative factors
                if (factorData.multiplier > 1.3 && factorData.impact !== "low") {
                    this.recommendations.push({
                        factor: factor,
                        current: factorData.name,
                        suggestion: this.getSuggestion(factor, value),
                        potentialReduction: this.getPotentialReduction(factor, value, multipliers)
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
        if (multiplier <= 0.30) {
            return {
                name: "Elite",
                description: "You're in the top 1-5% of safest drivers",
                color: "#10b981",
                percentile: "99th"
            };
        } else if (multiplier <= 0.65) {
            return {
                name: "Excellent",
                description: "You're in the top 10% of safest drivers (65-75% below average risk)",
                color: "#22c55e",
                percentile: "90th"
            };
        } else if (multiplier <= 0.90) {
            return {
                name: "Good",
                description: "You're safer than average",
                color: "#84cc16",
                percentile: "75th"
            };
        } else if (multiplier <= 1.20) {
            return {
                name: "Average",
                description: "You're at typical population risk levels",
                color: "#eab308",
                percentile: "50th"
            };
        } else if (multiplier <= 2.00) {
            return {
                name: "Higher Risk",
                description: "You're in a higher risk category than average",
                color: "#f97316",
                percentile: "30th"
            };
        } else {
            return {
                name: "High Risk",
                description: "You're in the bottom 10% - significant improvement possible",
                color: "#ef4444",
                percentile: "10th"
            };
        }
    }

    getSuggestion(factor, currentValue) {
        const suggestions = {
            phoneUse: "Put phone in glovebox or use Do Not Disturb mode while driving",
            defensiveDriving: "Practice 10-second ahead scanning, maintain 3+ second following distance",
            alcohol: "Never drive after any alcohol consumption - use rideshare services",
            fatigue: "Pull over if drowsy; avoid driving during circadian low points (2-4 AM, 2-4 PM)",
            timeOfDay: "Avoid midnight-4AM window when 66% of crashes involve alcohol impairment",
            weather: "Postpone non-essential trips during snow/ice; reduce speed 30-50% in rain",
            roadType: "Prefer interstate highways over rural two-lane roads when possible",
            speed: "Match or stay below speed limit; kinetic energy doubles from 45 to 65 mph",
            following: "Maintain 3+ second gap; at 60mph you travel 88 feet per second",
            maintenance: "Regular tire inspections, brake checks; address issues immediately",
            safetyFeatures: "Consider upgrading to vehicle with AEB, ESC, lane-keeping assist"
        };
        return suggestions[factor] || "Improve this factor to reduce risk";
    }

    getPotentialReduction(factor, currentValue, multipliers) {
        const currentMultiplier = multipliers[factor][currentValue].multiplier;
        // Find the best option for this factor
        const bestOption = Object.values(multipliers[factor])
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
            phoneUse: "Phone Distraction",
            defensiveDriving: "Defensive Driving",
            alcohol: "Alcohol/Impairment",
            fatigue: "Fatigue Management",
            timeOfDay: "Time of Day",
            weather: "Weather Conditions",
            roadType: "Road Type Selection",
            speed: "Speed Behavior",
            following: "Following Distance",
            maintenance: "Vehicle Maintenance",
            safetyFeatures: "Safety Technology"
        };

        for (const [key, data] of Object.entries(factors)) {
            const factorDiv = document.createElement('div');
            factorDiv.className = 'factor-item';

            const impact = data.multiplier > 1.2 ? 'negative' :
                          data.multiplier < 0.85 ? 'positive' : 'neutral';

            factorDiv.innerHTML = `
                <div class="factor-header">
                    <span class="factor-name">${factorNames[key]}</span>
                    <span class="factor-multiplier factor-${impact}">${data.multiplier.toFixed(2)}x</span>
                </div>
                <div class="factor-description">${data.name}</div>
            `;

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

        recommendations.slice(0, 5).forEach((rec, index) => {
            const recDiv = document.createElement('div');
            recDiv.className = 'recommendation-item';

            const factorNames = {
                phoneUse: "Phone Use",
                defensiveDriving: "Defensive Driving",
                alcohol: "Alcohol",
                fatigue: "Fatigue",
                timeOfDay: "Driving Times",
                weather: "Weather Avoidance",
                roadType: "Road Selection",
                speed: "Speed Control",
                following: "Following Distance",
                maintenance: "Maintenance",
                safetyFeatures: "Safety Features"
            };

            recDiv.innerHTML = `
                <div class="rec-header">
                    <span class="rec-number">${index + 1}</span>
                    <span class="rec-title">${factorNames[rec.factor]}</span>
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

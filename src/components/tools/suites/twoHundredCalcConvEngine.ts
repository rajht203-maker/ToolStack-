export interface CalcConvField {
  key: 'a' | 'b' | 'c' | 'd';
  label: string;
  defaultVal: number;
  step?: string;
}

export interface CalcConvConfig {
  fields: CalcConvField[];
  compute: (v: { a: number; b: number; c: number; d: number }) => {
    headlineLabel: string;
    headlineValue: string;
    metrics: { label: string; value: string }[];
    notes: string;
  };
}

const fmtCurrency = (n: number) =>
  `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function getCalcConvConfig(toolId: string): CalcConvConfig {
  switch (toolId) {
    // ================= CALCULATORS (20) =================
    case 'calc-sip-mutual-fund-wealth-growth':
      return {
        fields: [
          { key: 'a', label: 'Monthly SIP Contribution ($)', defaultVal: 500 },
          { key: 'b', label: 'Expected Annual Return (%)', defaultVal: 11, step: '0.5' },
          { key: 'c', label: 'Investment Horizon (Years)', defaultVal: 15 },
        ],
        compute: ({ a, b, c }) => {
          const r = b / 100 / 12;
          const n = Math.max(1, c * 12);
          const fv = r > 0 ? a * ((Math.pow(1 + r, n) - 1) / r) * (1 + r) : a * n;
          const invested = a * n;
          return {
            headlineLabel: 'Projected Future Corpus',
            headlineValue: fmtCurrency(fv),
            metrics: [
              { label: 'Total Invested', value: fmtCurrency(invested) },
              { label: 'Wealth Gained', value: fmtCurrency(fv - invested) },
              { label: 'Return Multiple', value: `${(fv / Math.max(1, invested)).toFixed(2)}x` },
            ],
            notes: 'Calculated using monthly compounding SIP annuity-due formula.',
          };
        },
      };

    case 'calc-crypto-profit-loss-dca-strategy':
      return {
        fields: [
          { key: 'a', label: 'Current Holdings Quantity (Coins)', defaultVal: 0.5, step: '0.01' },
          { key: 'b', label: 'Avg Purchase Price ($)', defaultVal: 60000 },
          { key: 'c', label: 'New Buy Amount ($)', defaultVal: 5000 },
          { key: 'd', label: 'Current Market Price ($)', defaultVal: 48000 },
        ],
        compute: ({ a, b, c, d }) => {
          const newCoins = c / Math.max(0.0001, d);
          const totalCoins = a + newCoins;
          const totalCost = a * b + c;
          const newAvg = totalCost / Math.max(0.0001, totalCoins);
          const currentVal = totalCoins * d;
          const pnl = currentVal - totalCost;
          return {
            headlineLabel: 'New Blended Cost Basis',
            headlineValue: fmtCurrency(newAvg),
            metrics: [
              { label: 'Total Coins', value: totalCoins.toFixed(4) },
              { label: 'Total Cost Basis', value: fmtCurrency(totalCost) },
              { label: 'Unrealized PnL', value: `${pnl >= 0 ? '+' : ''}${fmtCurrency(pnl)}` },
            ],
            notes: 'Dollar-cost averaging recomputes blended entry price across lots.',
          };
        },
      };

    case 'calc-fire-financial-independence-retire':
      return {
        fields: [
          { key: 'a', label: 'Annual Living Expenses ($)', defaultVal: 48000 },
          { key: 'b', label: 'Safe Withdrawal Rate (%)', defaultVal: 4, step: '0.25' },
          { key: 'c', label: 'Current Net Worth ($)', defaultVal: 120000 },
          { key: 'd', label: 'Annual Savings ($)', defaultVal: 30000 },
        ],
        compute: ({ a, b, c, d }) => {
          const target = a / Math.max(0.01, b / 100);
          let bal = c;
          let years = 0;
          while (bal < target && years < 80) {
            bal = bal * 1.07 + d;
            years += 1;
          }
          return {
            headlineLabel: 'Target FIRE Number',
            headlineValue: fmtCurrency(target),
            metrics: [
              { label: 'Remaining Gap', value: fmtCurrency(Math.max(0, target - c)) },
              { label: 'Est. Years (@7% real)', value: bal >= target ? `${years} yrs` : '> 80 yrs' },
              { label: 'Monthly Budget', value: fmtCurrency(a / 12) },
            ],
            notes: 'FIRE number = Annual Expenses / Withdrawal Rate (Trinity 4% rule baseline).',
          };
        },
      };

    case 'calc-auto-loan-fuel-depreciation-tco':
      return {
        fields: [
          { key: 'a', label: 'Vehicle Price ($)', defaultVal: 34000 },
          { key: 'b', label: 'Down Payment ($)', defaultVal: 5000 },
          { key: 'c', label: 'Annual Fuel & Insurance ($)', defaultVal: 3200 },
          { key: 'd', label: '5-Yr Depreciation (%)', defaultVal: 45 },
        ],
        compute: ({ a, b, c, d }) => {
          const financed = Math.max(0, a - b);
          const depLoss = (a * d) / 100;
          const total5Yr = depLoss + c * 5 + financed * 0.14;
          return {
            headlineLabel: '5-Year Total Cost of Ownership',
            headlineValue: fmtCurrency(total5Yr),
            metrics: [
              { label: 'Monthly TCO', value: fmtCurrency(total5Yr / 60) },
              { label: '5-Yr Depreciation', value: fmtCurrency(depLoss) },
              { label: 'Est. Resale Value', value: fmtCurrency(a - depLoss) },
            ],
            notes: 'Includes estimated depreciation, 5 years running costs, and ~6% APR financing.',
          };
        },
      };

    case 'calc-macro-tdee-calorie-breakdown':
      return {
        fields: [
          { key: 'a', label: 'Weight (kg)', defaultVal: 74 },
          { key: 'b', label: 'Height (cm)', defaultVal: 176 },
          { key: 'c', label: 'Age (years)', defaultVal: 30 },
          { key: 'd', label: 'Activity Multiplier (1.2 - 1.9)', defaultVal: 1.55, step: '0.05' },
        ],
        compute: ({ a, b, c, d }) => {
          const bmr = 10 * a + 6.25 * b - 5 * c + 5;
          const tdee = Math.round(bmr * d);
          const proteinG = Math.round((tdee * 0.3) / 4);
          const carbsG = Math.round((tdee * 0.4) / 4);
          const fatG = Math.round((tdee * 0.3) / 9);
          return {
            headlineLabel: 'Estimated Daily TDEE',
            headlineValue: `${tdee.toLocaleString()} kcal/day`,
            metrics: [
              { label: 'Protein (30%)', value: `${proteinG} g` },
              { label: 'Carbs (40%)', value: `${carbsG} g` },
              { label: 'Fats (30%)', value: `${fatG} g` },
            ],
            notes: `Mifflin-St Jeor BMR baseline (${Math.round(bmr)} kcal) scaled by activity factor ${d}.`,
          };
        },
      };

    case 'calc-freelance-hourly-billable-rate':
      return {
        fields: [
          { key: 'a', label: 'Target Annual Take-Home ($)', defaultVal: 95000 },
          { key: 'b', label: 'Annual Overhead & Taxes ($)', defaultVal: 28000 },
          { key: 'c', label: 'Billable Hours / Week', defaultVal: 25 },
          { key: 'd', label: 'Working Weeks / Year', defaultVal: 48 },
        ],
        compute: ({ a, b, c, d }) => {
          const gross = a + b;
          const hours = Math.max(1, c * d);
          const rate = gross / hours;
          return {
            headlineLabel: 'Required Billable Hourly Rate',
            headlineValue: `${fmtCurrency(rate)} / hr`,
            metrics: [
              { label: 'Required Gross Revenue', value: fmtCurrency(gross) },
              { label: 'Annual Billable Hours', value: hours.toLocaleString() },
              { label: 'Weekly Target Billing', value: fmtCurrency(gross / Math.max(1, d)) },
            ],
            notes: 'Accounts for non-billable admin time, holidays, and self-employment expenses.',
          };
        },
      };

    case 'calc-mortgage-extra-principal-payoff':
      return {
        fields: [
          { key: 'a', label: 'Remaining Loan Balance ($)', defaultVal: 320000 },
          { key: 'b', label: 'Interest Rate (% APR)', defaultVal: 6.25, step: '0.125' },
          { key: 'c', label: 'Remaining Term (Years)', defaultVal: 25 },
          { key: 'd', label: 'Extra Monthly Principal ($)', defaultVal: 350 },
        ],
        compute: ({ a, b, c, d }) => {
          const r = b / 100 / 12;
          const n = Math.max(1, c * 12);
          const basePmt = r > 0 ? (a * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1) : a / n;
          let bal = a, months = 0, totalIntExtra = 0;
          while (bal > 0 && months < 600) {
            const interest = bal * r;
            const principal = Math.min(bal, basePmt + d - interest);
            totalIntExtra += interest;
            bal -= principal;
            months += 1;
          }
          const baseTotalInt = basePmt * n - a;
          return {
            headlineLabel: 'Interest Saved with Extra Payments',
            headlineValue: fmtCurrency(Math.max(0, baseTotalInt - totalIntExtra)),
            metrics: [
              { label: 'Standard Monthly P&I', value: fmtCurrency(basePmt) },
              { label: 'New Payoff Time', value: `${(months / 12).toFixed(1)} yrs` },
              { label: 'Months Shaved Off', value: `${Math.max(0, n - months)} mos` },
            ],
            notes: 'Compares standard amortization against monthly principal overpayment.',
          };
        },
      };

    case 'calc-saas-mrr-arr-churn-runway':
      return {
        fields: [
          { key: 'a', label: 'Current MRR ($)', defaultVal: 24000 },
          { key: 'b', label: 'Monthly Logo Churn (%)', defaultVal: 3.5, step: '0.5' },
          { key: 'c', label: 'Net Cash Burn / Month ($)', defaultVal: 12000 },
          { key: 'd', label: 'Cash in Bank ($)', defaultVal: 240000 },
        ],
        compute: ({ a, b, c, d }) => {
          const arr = a * 12;
          const netRunway = c > 0 ? d / c : 999;
          const impliedLifetimeMonths = b > 0 ? 100 / b : 120;
          return {
            headlineLabel: 'Annual Recurring Revenue (ARR)',
            headlineValue: fmtCurrency(arr),
            metrics: [
              { label: 'Runway (Gross Burn)', value: c > 0 ? `${netRunway.toFixed(1)} months` : 'Cash-Flow Positive' },
              { label: 'Avg Customer Lifespan', value: `${impliedLifetimeMonths.toFixed(1)} mos` },
              { label: 'Net Retention Floor', value: `${(100 - b).toFixed(1)}%/mo` },
            ],
            notes: 'ARR = MRR × 12; implied customer lifetime = 1 / monthly churn rate.',
          };
        },
      };

    case 'calc-app-store-platform-fee-cut':
      return {
        fields: [
          { key: 'a', label: 'Gross App Revenue ($)', defaultVal: 12500 },
          { key: 'b', label: 'Platform Commission (%)', defaultVal: 15 },
          { key: 'c', label: 'Refund / Chargeback Rate (%)', defaultVal: 2, step: '0.5' },
        ],
        compute: ({ a, b, c }) => {
          const refunds = (a * c) / 100;
          const afterRefunds = a - refunds;
          const fee = (afterRefunds * b) / 100;
          const net = afterRefunds - fee;
          return {
            headlineLabel: 'Estimated Net Developer Payout',
            headlineValue: fmtCurrency(net),
            metrics: [
              { label: 'Store Commission', value: fmtCurrency(fee) },
              { label: 'Refund Deduction', value: fmtCurrency(refunds) },
              { label: 'Effective Take-Home', value: `${((net / Math.max(1, a)) * 100).toFixed(1)}%` },
            ],
            notes: 'Models standard 15% Small Business / 30% standard App Store & Google Play fees.',
          };
        },
      };

    case 'calc-solar-roof-panel-payback-estimator':
      return {
        fields: [
          { key: 'a', label: 'Net System Cost After Tax Credit ($)', defaultVal: 14500 },
          { key: 'b', label: 'System Size (kW)', defaultVal: 7.5, step: '0.5' },
          { key: 'c', label: 'Peak Sun Hours / Day', defaultVal: 4.6, step: '0.2' },
          { key: 'd', label: 'Utility Rate ($/kWh)', defaultVal: 0.18, step: '0.01' },
        ],
        compute: ({ a, b, c, d }) => {
          const annualKwh = b * c * 365 * 0.82; // 82% derate efficiency
          const annualSavings = annualKwh * d;
          const paybackYrs = a / Math.max(1, annualSavings);
          return {
            headlineLabel: 'Estimated Break-Even Payback',
            headlineValue: `${paybackYrs.toFixed(1)} years`,
            metrics: [
              { label: 'Annual Generation', value: `${Math.round(annualKwh).toLocaleString()} kWh` },
              { label: 'Year-1 Utility Savings', value: fmtCurrency(annualSavings) },
              { label: '25-Yr Net Gain', value: fmtCurrency(annualSavings * 25 - a) },
            ],
            notes: 'Applies standard 0.82 inverter/soiling/thermal derate factor.',
          };
        },
      };

    case 'calc-air-fryer-convection-cook-time':
      return {
        fields: [
          { key: 'a', label: 'Conventional Oven Temp (°F)', defaultVal: 400 },
          { key: 'b', label: 'Conventional Cook Time (min)', defaultVal: 32 },
        ],
        compute: ({ a, b }) => {
          const afTempF = Math.round(a - 25);
          const afTempC = Math.round(((afTempF - 32) * 5) / 9);
          const afTime = Math.max(1, Math.round(b * 0.75));
          return {
            headlineLabel: 'Recommended Air Fryer Setting',
            headlineValue: `${afTempF}°F (${afTempC}°C) for ${afTime} min`,
            metrics: [
              { label: 'Temp Reduction', value: '-25°F (~-15°C)' },
              { label: 'Time Saved', value: `${Math.max(0, b - afTime)} min` },
              { label: 'Shake / Flip Check At', value: `${Math.round(afTime / 2)} min` },
            ],
            notes: 'Standard convection rule: reduce temperature ~25°F and cooking time ~20–25%.',
          };
        },
      };

    case 'calc-dog-cat-biological-age-life-stage':
      return {
        fields: [
          { key: 'a', label: 'Pet Chronological Age (years)', defaultVal: 4, step: '0.5' },
          { key: 'b', label: 'Size Class (1=Cat, 2=Small Dog, 3=Medium/Large)', defaultVal: 2 },
        ],
        compute: ({ a, b }) => {
          const humanEq =
            a <= 1 ? a * 15 : a <= 2 ? 15 + (a - 1) * 9 : 24 + (a - 2) * (b >= 3 ? 5.5 : 4.2);
          const stage = a < 1 ? 'Junior' : a < 7 ? 'Adult' : 'Senior';
          return {
            headlineLabel: 'Estimated Human Equivalent Age',
            headlineValue: `${Math.round(humanEq)} human years`,
            metrics: [
              { label: 'Life Stage', value: stage },
              { label: 'Species Factor', value: b === 1 ? 'Feline' : b === 2 ? 'Small Canine' : 'Med/Lg Canine' },
            ],
            notes: 'Follows AVMA early-rapid maturation + adult linear progression.',
          };
        },
      };

    case 'calc-sleep-cycle-circadian-alarm-planner':
      return {
        fields: [
          { key: 'a', label: 'Wake-Up Hour (0-23, 24h)', defaultVal: 7 },
          { key: 'b', label: 'Wake-Up Minute (0-59)', defaultVal: 0 },
          { key: 'c', label: 'Minutes to Fall Asleep', defaultVal: 15 },
        ],
        compute: ({ a, b, c }) => {
          const wakeTotalMin = ((Math.round(a) % 24) * 60 + Math.round(b)) % 1440;
          const fmtTime = (minsBack: number) => {
            const m = (((wakeTotalMin - minsBack - c) % 1440) + 1440) % 1440;
            const hh = Math.floor(m / 60);
            const mm = m % 60;
            return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
          };
          return {
            headlineLabel: 'Optimal 5-Cycle (7.5h) Bedtime',
            headlineValue: fmtTime(450),
            metrics: [
              { label: '6 Cycles (9.0h)', value: fmtTime(540) },
              { label: '4 Cycles (6.0h)', value: fmtTime(360) },
              { label: 'Sleep Latency Offset', value: `${c} min included` },
            ],
            notes: 'Each full REM/NREM circadian cycle averages 90 minutes.',
          };
        },
      };

    case 'calc-home-paint-flooring-material-estimator':
      return {
        fields: [
          { key: 'a', label: 'Wall / Floor Area (sq ft)', defaultVal: 480 },
          { key: 'b', label: 'Number of Coats (or 1 for flooring)', defaultVal: 2 },
          { key: 'c', label: 'Waste / Overlap Margin (%)', defaultVal: 10 },
        ],
        compute: ({ a, b, c }) => {
          const totalArea = a * b * (1 + c / 100);
          const gallons = Math.ceil(totalArea / 350);
          return {
            headlineLabel: 'Estimated Paint Needed (350 sq ft/gal)',
            headlineValue: `${gallons} gallon(s)`,
            metrics: [
              { label: 'Total Coverage Req.', value: `${Math.round(totalArea)} sq ft` },
              { label: 'Flooring w/ Waste', value: `${Math.ceil(a * (1 + c / 100))} sq ft` },
            ],
            notes: 'Assumes standard 350 sq ft coverage per gallon of interior latex paint.',
          };
        },
      };

    case 'calc-coffee-brew-ratio-water-beans':
      return {
        fields: [
          { key: 'a', label: 'Water Volume (grams / ml)', defaultVal: 500 },
          { key: 'b', label: 'Ratio (1 : X water per bean, e.g. 16)', defaultVal: 16, step: '0.5' },
        ],
        compute: ({ a, b }) => {
          const coffeeGrams = a / Math.max(1, b);
          return {
            headlineLabel: 'Whole Bean Dose Required',
            headlineValue: `${coffeeGrams.toFixed(1)} g`,
            metrics: [
              { label: 'Ratio', value: `1 : ${b}` },
              { label: 'Bloom Water (~2x dose)', value: `${(coffeeGrams * 2).toFixed(0)} ml` },
              { label: 'Total Servings (~250ml)', value: (a / 250).toFixed(1) },
            ],
            notes: 'Specialty pour-over Golden Cup standard ranges between 1:15 and 1:17.',
          };
        },
      };

    case 'calc-water-daily-hydration-bodyweight':
      return {
        fields: [
          { key: 'a', label: 'Body Weight (kg)', defaultVal: 70 },
          { key: 'b', label: 'Exercise Duration (minutes/day)', defaultVal: 45 },
        ],
        compute: ({ a, b }) => {
          const totalMl = Math.round(a * 33 + (b / 30) * 350);
          return {
            headlineLabel: 'Recommended Daily Water Intake',
            headlineValue: `${(totalMl / 1000).toFixed(2)} Liters (${totalMl.toLocaleString()} ml)`,
            metrics: [
              { label: 'Fluid Ounces', value: `${Math.round(totalMl / 29.5735)} fl oz` },
              { label: '8 oz Glasses', value: `${(totalMl / 236.6).toFixed(1)} glasses` },
            ],
            notes: 'Baseline 33 ml/kg plus +350 ml per 30 minutes of moderate exercise.',
          };
        },
      };

    case 'calc-electric-vehicle-charging-cost':
      return {
        fields: [
          { key: 'a', label: 'Battery Capacity (kWh)', defaultVal: 75 },
          { key: 'b', label: 'Charge Added (% of pack)', defaultVal: 60 },
          { key: 'c', label: 'Electricity Rate ($/kWh)', defaultVal: 0.16, step: '0.01' },
          { key: 'd', label: 'Charger Efficiency (%)', defaultVal: 90 },
        ],
        compute: ({ a, b, c, d }) => {
          const delivered = (a * b) / 100;
          const drawn = delivered / Math.max(0.5, d / 100);
          const cost = drawn * c;
          return {
            headlineLabel: 'Estimated Charging Session Cost',
            headlineValue: fmtCurrency(cost),
            metrics: [
              { label: 'Battery Added', value: `${delivered.toFixed(1)} kWh` },
              { label: 'Wall Meter Draw', value: `${drawn.toFixed(1)} kWh` },
              { label: 'Est. Cost / 100 Miles', value: fmtCurrency(28 * c) },
            ],
            notes: 'Accounts for Level-2 AC-to-DC onboard charger conversion loss.',
          };
        },
      };

    case 'calc-credit-card-minimum-payment-trap':
      return {
        fields: [
          { key: 'a', label: 'Card Balance ($)', defaultVal: 4500 },
          { key: 'b', label: 'Card APR (%)', defaultVal: 22.9, step: '0.5' },
          { key: 'c', label: 'Min Payment % of Balance', defaultVal: 2.5, step: '0.5' },
        ],
        compute: ({ a, b, c }) => {
          let bal = a, months = 0, totalInt = 0;
          const mr = b / 100 / 12;
          while (bal > 0.01 && months < 480) {
            const interest = bal * mr;
            const minPay = Math.max(25, bal * (c / 100));
            const pay = Math.min(bal + interest, minPay);
            if (pay <= interest) { months = 480; break; }
            totalInt += interest;
            bal = bal + interest - pay;
            months += 1;
          }
          return {
            headlineLabel: 'Payoff Time Paying Only Minimums',
            headlineValue: months >= 480 ? '40+ years (Debt Trap)' : `${months} months (${(months / 12).toFixed(1)} yrs)`,
            metrics: [
              { label: 'Total Interest Paid', value: fmtCurrency(totalInt) },
              { label: 'Total Repaid', value: fmtCurrency(a + totalInt) },
            ],
            notes: 'Uses $25 floor minimum payment or specified % of declining balance.',
          };
        },
      };

    case 'calc-blood-alcohol-content-bac-clearing':
      return {
        fields: [
          { key: 'a', label: 'Standard Drinks Consumed (14g alc each)', defaultVal: 3 },
          { key: 'b', label: 'Body Weight (lbs)', defaultVal: 165 },
          { key: 'c', label: 'Hours Since First Drink', defaultVal: 2, step: '0.5' },
          { key: 'd', label: 'Widmark r (0.68 Male / 0.55 Female)', defaultVal: 0.68, step: '0.01' },
        ],
        compute: ({ a, b, c, d }) => {
          const gramsAlc = a * 14;
          const weightG = b * 453.592;
          const peak = (gramsAlc / (weightG * d)) * 100;
          const current = Math.max(0, peak - c * 0.015);
          const hrsToZero = current / 0.015;
          return {
            headlineLabel: 'Estimated Current BAC',
            headlineValue: `${current.toFixed(3)}%`,
            metrics: [
              { label: 'Hours to ~0.00%', value: `${hrsToZero.toFixed(1)} hrs` },
              { label: 'Legal Drive Threshold (0.08%)', value: current >= 0.08 ? 'Above Limit — Do Not Drive' : 'Below 0.08% Est.' },
            ],
            notes: 'Informational Widmark approximation only. Never rely on calculators to determine fitness to drive.',
          };
        },
      };

    case 'calc-compound-annual-growth-rate-cagr':
      return {
        fields: [
          { key: 'a', label: 'Starting Value ($)', defaultVal: 10000 },
          { key: 'b', label: 'Ending Value ($)', defaultVal: 26500 },
          { key: 'c', label: 'Duration (Years)', defaultVal: 5, step: '0.5' },
        ],
        compute: ({ a, b, c }) => {
          const cagr = (Math.pow(Math.max(0.0001, b) / Math.max(0.0001, a), 1 / Math.max(0.1, c)) - 1) * 100;
          const totalGain = ((b - a) / Math.max(0.0001, a)) * 100;
          return {
            headlineLabel: 'Compound Annual Growth Rate (CAGR)',
            headlineValue: `${cagr.toFixed(2)}% / yr`,
            metrics: [
              { label: 'Cumulative Return', value: `${totalGain.toFixed(2)}%` },
              { label: 'Net Change', value: fmtCurrency(b - a) },
            ],
            notes: 'Formula: ((Ending / Beginning) ^ (1 / Years)) - 1.',
          };
        },
      };

    // ================= CONVERTERS (20) =================
    case 'conv-data-bandwidth-transfer-time':
      return {
        fields: [
          { key: 'a', label: 'File Size (GB)', defaultVal: 25 },
          { key: 'b', label: 'Connection Speed (Mbps)', defaultVal: 300 },
        ],
        compute: ({ a, b }) => {
          const mbPerSec = b / 8;
          const totalSec = (a * 1024) / Math.max(0.01, mbPerSec);
          const mins = Math.floor(totalSec / 60);
          const secs = Math.round(totalSec % 60);
          return {
            headlineLabel: 'Estimated Download Time',
            headlineValue: `${mins}m ${secs}s`,
            metrics: [
              { label: 'Max Throughput', value: `${mbPerSec.toFixed(2)} MB/s` },
              { label: 'Total Megabytes', value: `${(a * 1024).toLocaleString()} MB` },
            ],
            notes: 'Uses binary MiB/GiB conversion at theoretical line saturation.',
          };
        },
      };

    case 'conv-torque-energy-force-scientific':
      return {
        fields: [{ key: 'a', label: 'Torque / Energy Input (N·m or Joules)', defaultVal: 100 }],
        compute: ({ a }) => ({
          headlineLabel: 'Foot-Pounds Equivalent',
          headlineValue: `${(a * 0.737562).toFixed(3)} ft·lbf`,
          metrics: [
            { label: 'Inch-Pounds', value: `${(a * 8.85075).toFixed(2)} in·lbf` },
            { label: 'Kilowatt-Hours (Energy)', value: `${(a / 3_600_000).toExponential(4)} kWh` },
            { label: 'Calories (therm)', value: `${(a / 4.184).toFixed(2)} cal` },
          ],
          notes: '1 N·m = 0.737562 ft·lbf; 1 J = 1 N·m.',
        }),
      };

    case 'conv-atmospheric-pressure-bar-psi-kpa':
      return {
        fields: [{ key: 'a', label: 'Pressure in PSI', defaultVal: 35 }],
        compute: ({ a }) => ({
          headlineLabel: 'Bar / kPa Equivalent',
          headlineValue: `${(a * 0.0689476).toFixed(3)} bar (${(a * 6.89476).toFixed(2)} kPa)`,
          metrics: [
            { label: 'Atmospheres (atm)', value: `${(a * 0.068046).toFixed(4)} atm` },
            { label: 'Pascals (Pa)', value: `${Math.round(a * 6894.76).toLocaleString()} Pa` },
            { label: 'mmHg / Torr', value: `${(a * 51.7149).toFixed(1)} mmHg` },
          ],
          notes: 'Standard international conversion factors from pound-force per square inch.',
        }),
      };

    case 'conv-cooking-metric-cup-tablespoon-gram':
      return {
        fields: [{ key: 'a', label: 'US Cups', defaultVal: 1.5, step: '0.25' }],
        compute: ({ a }) => ({
          headlineLabel: 'Metric Volume',
          headlineValue: `${(a * 236.588).toFixed(1)} ml`,
          metrics: [
            { label: 'Tablespoons (US)', value: `${(a * 16).toFixed(1)} tbsp` },
            { label: 'Teaspoons (US)', value: `${(a * 48).toFixed(1)} tsp` },
            { label: 'AP Flour (est. weight)', value: `${Math.round(a * 120)} g` },
            { label: 'Granulated Sugar', value: `${Math.round(a * 200)} g` },
          ],
          notes: '1 US cup = 236.588 ml; dry weights use standard baker densities.',
        }),
      };

    case 'conv-fuel-economy-mpg-liters-100km':
      return {
        fields: [{ key: 'a', label: 'US Miles Per Gallon (MPG)', defaultVal: 32 }],
        compute: ({ a }) => {
          const l100 = 235.215 / Math.max(0.1, a);
          return {
            headlineLabel: 'Metric Consumption',
            headlineValue: `${l100.toFixed(2)} L / 100km`,
            metrics: [
              { label: 'Kilometers / Liter', value: `${(a * 0.425144).toFixed(2)} km/L` },
              { label: 'UK Imperial MPG', value: `${(a * 1.20095).toFixed(2)} mpg (UK)` },
            ],
            notes: 'Uses exact US vs UK gallon and mile metric definitions.',
          };
        },
      };

    case 'conv-screen-ppi-aspect-ratio-dimensions':
      return {
        fields: [
          { key: 'a', label: 'Horizontal Resolution (px)', defaultVal: 2560 },
          { key: 'b', label: 'Vertical Resolution (px)', defaultVal: 1440 },
          { key: 'c', label: 'Diagonal Size (inches)', defaultVal: 27 },
        ],
        compute: ({ a, b, c }) => {
          const diagPx = Math.hypot(a, b);
          const ppi = diagPx / Math.max(1, c);
          const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
          const g = gcd(Math.round(a), Math.round(b)) || 1;
          return {
            headlineLabel: 'Pixel Density',
            headlineValue: `${ppi.toFixed(1)} PPI`,
            metrics: [
              { label: 'Aspect Ratio', value: `${Math.round(a / g)}:${Math.round(b / g)}` },
              { label: 'Dot Pitch', value: `${(25.4 / Math.max(1, ppi)).toFixed(3)} mm` },
              { label: 'Total Megapixels', value: `${((a * b) / 1_000_000).toFixed(2)} MP` },
            ],
            notes: 'Computed via Pythagorean diagonal resolution divided by physical diagonal.',
          };
        },
      };

    case 'conv-typography-px-rem-em-pt-scale':
      return {
        fields: [
          { key: 'a', label: 'Size in Pixels (px)', defaultVal: 18 },
          { key: 'b', label: 'Root Base Font Size (px)', defaultVal: 16 },
        ],
        compute: ({ a, b }) => ({
          headlineLabel: 'REM / EM Value',
          headlineValue: `${(a / Math.max(1, b)).toFixed(4)} rem`,
          metrics: [
            { label: 'Points (pt @ 96dpi)', value: `${(a * 0.75).toFixed(2)} pt` },
            { label: 'Picas (pc)', value: `${(a / 16).toFixed(3)} pc` },
            { label: 'Tailwind Scale Approx', value: `~${(a / 4).toFixed(1)} spacing units` },
          ],
          notes: 'CSS assumes 1 inch = 96px = 72pt.',
        }),
      };

    case 'conv-sound-decibel-acoustic-spl-watts':
      return {
        fields: [{ key: 'a', label: 'Gain / Level Change (dB)', defaultVal: 10 }],
        compute: ({ a }) => ({
          headlineLabel: 'Linear Power Ratio',
          headlineValue: `${Math.pow(10, a / 10).toFixed(3)}x power`,
          metrics: [
            { label: 'Voltage / SPL Amplitude Ratio', value: `${Math.pow(10, a / 20).toFixed(3)}x` },
            { label: 'Perceived Loudness Factor', value: `~${Math.pow(2, a / 10).toFixed(2)}x` },
          ],
          notes: '+10 dB equals 10x power, ~3.16x amplitude, and ~2x perceived human loudness.',
        }),
      };

    case 'conv-radiation-sieverts-grays-roentgen':
      return {
        fields: [{ key: 'a', label: 'Dose in Millisieverts (mSv)', defaultVal: 2.4 }],
        compute: ({ a }) => ({
          headlineLabel: 'Microsieverts / Rem Equivalent',
          headlineValue: `${(a * 1000).toLocaleString()} µSv`,
          metrics: [
            { label: 'Sieverts (Sv)', value: `${(a / 1000).toFixed(6)} Sv` },
            { label: 'Millirem (mrem)', value: `${(a * 100).toFixed(1)} mrem` },
            { label: 'Chest X-Ray Equiv (~0.1 mSv)', value: `${(a / 0.1).toFixed(0)}x` },
          ],
          notes: '1 mSv = 100 mrem = 1,000 µSv.',
        }),
      };

    case 'conv-luminous-flux-lux-lumens-candela':
      return {
        fields: [
          { key: 'a', label: 'Luminous Flux (Lumens)', defaultVal: 800 },
          { key: 'b', label: 'Illuminated Area (m²)', defaultVal: 10 },
        ],
        compute: ({ a, b }) => ({
          headlineLabel: 'Illuminance (Lux)',
          headlineValue: `${(a / Math.max(0.01, b)).toFixed(1)} lx`,
          metrics: [
            { label: 'Foot-Candles (fc)', value: `${((a / Math.max(0.01, b)) * 0.092903).toFixed(2)} fc` },
            { label: 'Isotropic Candela', value: `${(a / (4 * Math.PI)).toFixed(2)} cd` },
          ],
          notes: '1 lux = 1 lumen / m².',
        }),
      };

    case 'conv-viscosity-kinematic-dynamic-poise':
      return {
        fields: [
          { key: 'a', label: 'Dynamic Viscosity (cP / mPa·s)', defaultVal: 100 },
          { key: 'b', label: 'Fluid Density (g/cm³)', defaultVal: 0.9, step: '0.05' },
        ],
        compute: ({ a, b }) => ({
          headlineLabel: 'Kinematic Viscosity',
          headlineValue: `${(a / Math.max(0.01, b)).toFixed(2)} cSt`,
          metrics: [
            { label: 'Pascal-Seconds (Pa·s)', value: `${(a / 1000).toFixed(4)} Pa·s` },
            { label: 'Poise (P)', value: `${(a / 100).toFixed(3)} P` },
          ],
          notes: 'Water at 20°C ≈ 1.00 cP ≈ 1.00 cSt.',
        }),
      };

    case 'conv-astronomical-light-years-parsecs-au':
      return {
        fields: [{ key: 'a', label: 'Distance in Light-Years (ly)', defaultVal: 4.24 }],
        compute: ({ a }) => ({
          headlineLabel: 'Parsecs & Astronomical Units',
          headlineValue: `${(a / 3.26156).toFixed(4)} pc`,
          metrics: [
            { label: 'Astronomical Units (AU)', value: `${Math.round(a * 63241.1).toLocaleString()} AU` },
            { label: 'Kilometers', value: `${(a * 9.4607e12).toExponential(3)} km` },
          ],
          notes: '1 parsec = 3.26156 light-years; 1 ly ≈ 63,241 AU.',
        }),
      };

    case 'conv-shoe-size-international-standards':
      return {
        fields: [{ key: 'a', label: 'US Men Shoe Size', defaultVal: 10, step: '0.5' }],
        compute: ({ a }) => ({
          headlineLabel: 'EU & UK Conversion',
          headlineValue: `EU ${Math.round(a + 33)} | UK ${(a - 1).toFixed(1)}`,
          metrics: [
            { label: 'US Women Equiv', value: `${(a + 1.5).toFixed(1)}` },
            { label: 'Mondopoint (cm)', value: `${(22 + (a - 3.5) * 0.846).toFixed(1)} cm` },
          ],
          notes: 'Standardized Brannock footwear conversion approximation.',
        }),
      };

    case 'conv-wire-gauge-awg-to-diameter-amps':
      return {
        fields: [{ key: 'a', label: 'American Wire Gauge (AWG 0 - 30)', defaultVal: 12 }],
        compute: ({ a }) => {
          const n = Math.max(0, Math.min(40, Math.round(a)));
          const diamMm = 0.127 * Math.pow(92, (36 - n) / 39);
          const areaMm2 = Math.PI * Math.pow(diamMm / 2, 2);
          return {
            headlineLabel: `AWG ${n} Conductor Geometry`,
            headlineValue: `${diamMm.toFixed(3)} mm (${areaMm2.toFixed(2)} mm²)`,
            metrics: [
              { label: 'Diameter (inches)', value: `${(diamMm / 25.4).toFixed(4)} in` },
              { label: 'Copper Resistance', value: `${(17.24 / areaMm2).toFixed(2)} Ω/km` },
            ],
            notes: 'Follows ASTM B258 standard geometric AWG diameter formula.',
          };
        },
      };

    case 'conv-angle-radians-degrees-gradians':
      return {
        fields: [{ key: 'a', label: 'Angle in Degrees (°)', defaultVal: 45 }],
        compute: ({ a }) => ({
          headlineLabel: 'Radians & Gradians',
          headlineValue: `${((a * Math.PI) / 180).toFixed(5)} rad`,
          metrics: [
            { label: 'Gradians (gon)', value: `${((a * 10) / 9).toFixed(3)} gon` },
            { label: 'Turns / Revolutions', value: `${(a / 360).toFixed(5)} rev` },
            { label: 'Arcminutes', value: `${(a * 60).toLocaleString()} '` },
          ],
          notes: '180° = π radians = 200 gradians.',
        }),
      };

    case 'conv-clothing-dress-shirt-international':
      return {
        fields: [{ key: 'a', label: 'Collar Size (US Inches)', defaultVal: 15.5, step: '0.5' }],
        compute: ({ a }) => {
          const cm = a * 2.54;
          const alpha = a < 15 ? 'S' : a < 16 ? 'M' : a < 17 ? 'L' : 'XL';
          return {
            headlineLabel: 'EU / Metric Collar Size',
            headlineValue: `${Math.round(cm)} cm (${alpha})`,
            metrics: [
              { label: 'Exact Centimeters', value: `${cm.toFixed(1)} cm` },
              { label: 'Chest Suit Size Est.', value: `US ${Math.round(a * 2 + 7)} / EU ${Math.round(a * 2 + 17)}` },
            ],
            notes: 'Standardized dress-shirt collar metric equivalence.',
          };
        },
      };

    case 'conv-paper-sizes-iso-a-b-c-ansi-architect':
      return {
        fields: [{ key: 'a', label: 'ISO A-Series Index (0 = A0 .. 6 = A6)', defaultVal: 4 }],
        compute: ({ a }) => {
          const idx = Math.max(0, Math.min(8, Math.round(a)));
          let w = 841, h = 1189;
          for (let i = 0; i < idx; i++) {
            const nextH = w;
            const nextW = Math.floor(h / 2);
            w = nextW; h = nextH;
          }
          return {
            headlineLabel: `ISO A${idx} Dimensions`,
            headlineValue: `${w} × ${h} mm`,
            metrics: [
              { label: 'Inches', value: `${(w / 25.4).toFixed(2)}" × ${(h / 25.4).toFixed(2)}"` },
              { label: 'Pixels @ 300 DPI', value: `${Math.round((w / 25.4) * 300)} × ${Math.round((h / 25.4) * 300)} px` },
            ],
            notes: 'Follows ISO 216 √2 aspect-ratio halving standard.',
          };
        },
      };

    case 'conv-scientific-engineering-notation-prefixes':
      return {
        fields: [{ key: 'a', label: 'Numeric Value', defaultVal: 1250000 }],
        compute: ({ a }) => ({
          headlineLabel: 'Scientific Notation',
          headlineValue: a.toExponential(4),
          metrics: [
            { label: 'Mega (M, 10^6)', value: `${(a / 1e6).toFixed(6)} M` },
            { label: 'Kilo (k, 10^3)', value: `${(a / 1e3).toFixed(4)} k` },
            { label: 'Milli (m, 10^-3)', value: `${(a * 1e3).toExponential(3)} m` },
          ],
          notes: 'SI decimal multiplier prefixes from nano to giga.',
        }),
      };

    case 'conv-thermal-conductivity-heat-flux':
      return {
        fields: [{ key: 'a', label: 'Conductivity (W / m·K)', defaultVal: 1.4, step: '0.1' }],
        compute: ({ a }) => ({
          headlineLabel: 'Imperial BTU Equivalent',
          headlineValue: `${(a * 0.577789).toFixed(4)} BTU/(hr·ft·°F)`,
          metrics: [
            { label: 'BTU·in / (hr·ft²·°F)', value: `${(a * 6.93347).toFixed(3)}` },
            { label: 'R-Value per Inch', value: `${(1 / Math.max(0.001, a * 6.93347)).toFixed(2)}` },
          ],
          notes: '1 W/(m·K) ≈ 6.9335 BTU·in/(hr·ft²·°F).',
        }),
      };

    case 'conv-roman-numerals-to-arabic-converter':
    default:
      return {
        fields: [{ key: 'a', label: 'Arabic Number (1 - 3999)', defaultVal: 2026 }],
        compute: ({ a }) => {
          let n = Math.max(1, Math.min(3999, Math.round(a)));
          const table: [number, string][] = [
            [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
            [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
          ];
          let roman = '';
          for (const [val, sym] of table) {
            while (n >= val) { roman += sym; n -= val; }
          }
          return {
            headlineLabel: 'Roman Numeral Output',
            headlineValue: roman,
            metrics: [{ label: 'Input Integer', value: String(Math.max(1, Math.min(3999, Math.round(a)))) }],
            notes: 'Standard subtractive Roman numeral encoding (I to MMMCMXCIX).',
          };
        },
      };
  }
}

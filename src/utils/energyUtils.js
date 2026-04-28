// ============================================================
// DATA SIMULATION & CALCULATION UTILITIES
// ============================================================

export function generateSimulatedData() {
  const hours = [];
  for (let h = 0; h < 24; h++) {
    const timeStr = `${String(h).padStart(2, '0')}:00`;
    let total;

    // Simulate realistic usage patterns
    if (h >= 0 && h < 5) {
      total = +(Math.random() * 0.4 + 0.3).toFixed(3); // night: low
    } else if (h >= 5 && h < 8) {
      total = +(Math.random() * 0.6 + 0.6).toFixed(3); // morning ramp
    } else if (h >= 8 && h < 11) {
      total = +(Math.random() * 0.5 + 0.8).toFixed(3); // morning
    } else if (h >= 11 && h < 18) {
      total = +(Math.random() * 1.0 + 1.2).toFixed(3); // afternoon peak (AC high)
    } else if (h >= 18 && h < 22) {
      total = +(Math.random() * 0.8 + 1.0).toFixed(3); // evening
    } else {
      total = +(Math.random() * 0.5 + 0.5).toFixed(3); // late night
    }

    // Distribute appliances
    let acPct, fridgePct, tvPct;
    if (h >= 11 && h < 18) {
      // High AC afternoon
      acPct = Math.random() * 0.15 + 0.45; // 45–60% AC
    } else if (h >= 18 && h < 22) {
      acPct = Math.random() * 0.1 + 0.3; // 30–40% AC evening
    } else {
      acPct = Math.random() * 0.1 + 0.1; // 10–20% AC at night/morning
    }

    fridgePct = Math.random() * 0.05 + 0.18; // fridge fairly constant ~18-23%
    const remaining = 1 - acPct - fridgePct;
    const tvShare = h >= 17 && h < 23 ? 0.55 : 0.3;
    tvPct = remaining * tvShare;
    const othersPct = remaining - tvPct;

    hours.push({
      time: timeStr,
      total_kwh: total,
      appliances: {
        AC: +(total * acPct).toFixed(3),
        Fridge: +(total * fridgePct).toFixed(3),
        TV: +(total * tvPct).toFixed(3),
        Others: +(total * othersPct).toFixed(3),
      },
    });
  }
  return hours;
}

export function distributeByTotal(totalDailyKwh) {
  // Distribute totalDailyKwh across 24h with realistic proportions
  const rawWeights = [];
  for (let h = 0; h < 24; h++) {
    let w;
    if (h >= 11 && h < 18) w = 2.0 + Math.random() * 0.5;
    else if (h >= 18 && h < 22) w = 1.5 + Math.random() * 0.3;
    else if (h >= 5 && h < 11) w = 1.0 + Math.random() * 0.3;
    else w = 0.4 + Math.random() * 0.2;
    rawWeights.push(w);
  }
  const totalW = rawWeights.reduce((a, b) => a + b, 0);

  const hours = [];
  for (let h = 0; h < 24; h++) {
    const frac = rawWeights[h] / totalW;
    const total = +(totalDailyKwh * frac).toFixed(3);
    const acPct = (h >= 11 && h < 18) ? 0.50 : (h >= 18 && h < 22) ? 0.35 : 0.15;
    const fridgePct = 0.20;
    const rem = 1 - acPct - fridgePct;
    const tvShare = (h >= 17 && h < 23) ? 0.55 : 0.3;
    const tvPct = rem * tvShare;
    const othersPct = rem - tvPct;

    hours.push({
      time: `${String(h).padStart(2, '0')}:00`,
      total_kwh: total,
      appliances: {
        AC: +(total * acPct).toFixed(3),
        Fridge: +(total * fridgePct).toFixed(3),
        TV: +(total * tvPct).toFixed(3),
        Others: +(total * othersPct).toFixed(3),
      },
    });
  }
  return hours;
}

export function distributeByAppliances(appliances) {
  // appliances: { AC, Fridge, TV, Others } as daily totals
  const dailyTotal = appliances.AC + appliances.Fridge + appliances.TV + appliances.Others;
  if (dailyTotal <= 0) return null;

  const hours = [];
  for (let h = 0; h < 24; h++) {
    let acFrac, fridgeFrac, tvFrac, othersFrac;
    if (h >= 11 && h < 18) {
      acFrac = 0.09; fridgeFrac = 0.042; tvFrac = 0.025; othersFrac = 0.025;
    } else if (h >= 18 && h < 22) {
      acFrac = 0.06; fridgeFrac = 0.042; tvFrac = 0.08; othersFrac = 0.05;
    } else if (h >= 5 && h < 11) {
      acFrac = 0.02; fridgeFrac = 0.042; tvFrac = 0.02; othersFrac = 0.04;
    } else {
      acFrac = 0.01; fridgeFrac = 0.042; tvFrac = 0.005; othersFrac = 0.01;
    }

    const AC = +(appliances.AC * acFrac).toFixed(3);
    const Fridge = +(appliances.Fridge * fridgeFrac).toFixed(3);
    const TV = +(appliances.TV * tvFrac).toFixed(3);
    const Others = +(appliances.Others * othersFrac).toFixed(3);
    const total = +(AC + Fridge + TV + Others).toFixed(3);

    hours.push({
      time: `${String(h).padStart(2, '0')}:00`,
      total_kwh: total,
      appliances: { AC, Fridge, TV, Others },
    });
  }
  return hours;
}

export function computeMetrics(hourlyData) {
  const totalDailyKwh = +hourlyData.reduce((s, d) => s + d.total_kwh, 0).toFixed(3);
  const monthlyKwh = +(totalDailyKwh * 30).toFixed(2);
  const bill = +(monthlyKwh * 8).toFixed(2);
  const dailyCO2 = +(totalDailyKwh * 0.82).toFixed(3);
  const monthlyCO2 = +(monthlyKwh * 0.82).toFixed(2);

  const peakEntry = hourlyData.reduce((max, d) => d.total_kwh > max.total_kwh ? d : max, hourlyData[0]);
  const peakHour = parseInt(peakEntry.time.split(':')[0]);

  const totalAC = +hourlyData.reduce((s, d) => s + d.appliances.AC, 0).toFixed(3);
  const totalFridge = +hourlyData.reduce((s, d) => s + d.appliances.Fridge, 0).toFixed(3);
  const totalTV = +hourlyData.reduce((s, d) => s + d.appliances.TV, 0).toFixed(3);
  const totalOthers = +hourlyData.reduce((s, d) => s + d.appliances.Others, 0).toFixed(3);

  const acPct = totalDailyKwh > 0 ? ((totalAC / totalDailyKwh) * 100) : 0;

  const pieData = [
    { name: 'AC', value: +totalAC.toFixed(3), color: '#3b82f6' },
    { name: 'Fridge', value: +totalFridge.toFixed(3), color: '#10d97e' },
    { name: 'TV', value: +totalTV.toFixed(3), color: '#a78bfa' },
    { name: 'Others', value: +totalOthers.toFixed(3), color: '#f59e0b' },
  ];

  return { totalDailyKwh, monthlyKwh, bill, dailyCO2, monthlyCO2, peakHour, acPct, pieData };
}

export function generateInsights(metrics) {
  const { totalDailyKwh, bill, acPct, peakHour } = metrics;
  const insights = [];

  if (acPct > 40) {
    insights.push({
      type: 'warning',
      icon: '❄️',
      title: 'High AC Usage Detected',
      desc: `AC accounts for ${acPct.toFixed(1)}% of your total energy. Consider raising thermostat by 2°C to save up to 10% on AC costs.`,
    });
  }

  if (peakHour >= 12 && peakHour <= 17) {
    insights.push({
      type: 'info',
      icon: '☀️',
      title: 'Afternoon Peak Hours',
      desc: `Your peak usage is at ${String(peakHour).padStart(2, '0')}:00 — during high-tariff afternoon hours. Shifting heavy loads to early morning can reduce your bill.`,
    });
  }

  if (totalDailyKwh > 30) {
    const savings = +(bill * 0.10).toFixed(2);
    insights.push({
      type: 'danger',
      icon: '⚡',
      title: 'High Energy Consumption',
      desc: `Daily usage of ${totalDailyKwh} kWh is above recommended levels. A 10% reduction could save you ₹${savings.toLocaleString('en-IN')}/month.`,
    });
  }

  if (totalDailyKwh <= 15) {
    insights.push({
      type: 'success',
      icon: '✅',
      title: 'Efficient Energy Usage',
      desc: `Your daily consumption of ${totalDailyKwh} kWh is well within efficient range. Keep it up!`,
    });
  }

  if (peakHour < 6 || peakHour >= 22) {
    insights.push({
      type: 'success',
      icon: '🌙',
      title: 'Off-Peak Usage Pattern',
      desc: `Your peak usage falls in off-peak hours (${String(peakHour).padStart(2, '0')}:00), which may attract lower tariff rates in time-of-use plans.`,
    });
  }

  if (acPct > 0 && acPct <= 20) {
    insights.push({
      type: 'success',
      icon: '🌿',
      title: 'Balanced Appliance Load',
      desc: `AC usage is well-distributed at ${acPct.toFixed(1)}%. Your appliance mix is energy-efficient.`,
    });
  }

  return insights;
}

export function computeSimulator(metrics, reductionPct) {
  const factor = 1 - reductionPct / 100;
  const newKwh = +(metrics.totalDailyKwh * factor).toFixed(3);
  const newMonthly = +(newKwh * 30).toFixed(2);
  const newBill = +(newMonthly * 8).toFixed(2);
  const newCO2 = +(newKwh * 0.82).toFixed(3);
  const savedBill = +(metrics.bill - newBill).toFixed(2);
  const savedCO2 = +(metrics.monthlyCO2 - (newCO2 * 30)).toFixed(2);

  return { newKwh, newMonthly, newBill, newCO2, savedBill, savedCO2 };
}

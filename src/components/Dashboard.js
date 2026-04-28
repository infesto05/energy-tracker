import React from 'react';

function StatCard({ label, value, unit, sub, subVal, colorClass, icon }) {
  return (
    <div className={`stat-card ${colorClass}`}>
      <div className="stat-card-top">
        <span className="stat-card-label">{label}</span>
        <div className={`stat-card-icon ${colorClass}`}>{icon}</div>
      </div>
      <div className={`stat-card-value ${colorClass}`}>
        {value}
        <span style={{ fontSize: '16px', fontWeight: 500, marginLeft: 4, letterSpacing: 0 }}>{unit}</span>
      </div>
      <div className="stat-card-sub">
        {sub}: <span>{subVal}</span>
      </div>
    </div>
  );
}

export default function Dashboard({ metrics }) {
  const { totalDailyKwh, monthlyKwh, bill, dailyCO2, monthlyCO2 } = metrics;

  return (
    <div>
      <div className="section-label">Live Metrics</div>
      <div className="stat-cards">
        <StatCard
          label="Daily Energy Usage"
          value={totalDailyKwh.toFixed(2)}
          unit="kWh"
          sub="Monthly"
          subVal={`${monthlyKwh.toFixed(1)} kWh`}
          colorClass="blue"
          icon="⚡"
        />
        <StatCard
          label="Estimated Monthly Bill"
          value={`₹${bill.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
          unit=""
          sub="Rate"
          subVal={`₹8/kWh × ${monthlyKwh.toFixed(0)} kWh`}
          colorClass="green"
          icon="💸"
        />
        <StatCard
          label="Carbon Footprint"
          value={dailyCO2.toFixed(2)}
          unit="kg CO₂"
          sub="Monthly"
          subVal={`${monthlyCO2.toFixed(1)} kg CO₂`}
          colorClass="purple"
          icon="🌍"
        />
      </div>
    </div>
  );
}

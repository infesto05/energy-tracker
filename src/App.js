import React, { useState, useMemo } from 'react';
import './styles.css';
import {
  generateSimulatedData,
  computeMetrics,
  generateInsights,
} from './utils/energyUtils';
import Dashboard from './components/Dashboard';
import Charts from './components/Charts';
import Insights from './components/Insights';
import Simulator from './components/Simulator';
import UserInput from './components/UserInput';

const INITIAL_DATA = generateSimulatedData();

export default function App() {
  const [hourlyData, setHourlyData] = useState(INITIAL_DATA);
  const [usingSample, setUsingSample] = useState(true);
  const [reduction, setReduction] = useState(10);

  const metrics = useMemo(() => computeMetrics(hourlyData), [hourlyData]);
  const insights = useMemo(() => generateInsights(metrics), [metrics]);

  const handleApply = (newData) => {
    setHourlyData(newData);
    setUsingSample(false);
  };

  const handleReset = () => {
    setHourlyData(generateSimulatedData());
    setUsingSample(true);
  };

  return (
    <div className="app">
      {/* HEADER */}
      <header className="app-header">
        <div className="header-left">
          <div className="header-icon">⚡</div>
          <div>
            <div className="header-title">Intelligent Energy Monitor</div>
            <div className="header-subtitle">Real-time consumption analysis & smart insights</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '7px 14px',
            background: 'rgba(59,130,246,0.08)',
            border: '1px solid rgba(59,130,246,0.2)',
            borderRadius: 8,
            fontSize: 12,
            color: '#8892aa',
          }}>
            <span style={{ fontFamily: 'DM Mono, monospace', color: '#3b82f6', fontWeight: 600 }}>
              {metrics.totalDailyKwh.toFixed(2)} kWh
            </span>
            &nbsp;today
          </div>
          <div className="header-badge">
            <span className="dot" />
            {usingSample ? 'Simulated' : 'Custom Data'}
          </div>
        </div>
      </header>

      {/* STAT CARDS */}
      <Dashboard metrics={metrics} />

      {/* CHARTS */}
      <Charts hourlyData={hourlyData} metrics={metrics} />

      {/* INSIGHTS */}
      <Insights insights={insights} />

      {/* BOTTOM: INPUT + SIMULATOR */}
      <div className="section-label">Configuration & Simulation</div>
      <div className="bottom-grid">
        <UserInput
          usingSample={usingSample}
          onApply={handleApply}
          onReset={handleReset}
        />
        <Simulator
          metrics={metrics}
          reduction={reduction}
          setReduction={setReduction}
        />
      </div>
    </div>
  );
}

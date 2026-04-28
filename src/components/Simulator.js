import React from 'react';
import { computeSimulator } from '../utils/energyUtils';

export default function Simulator({ metrics, reduction, setReduction }) {
  const sim = computeSimulator(metrics, reduction);

  return (
    <div className="panel">
      <div className="panel-title">What-If Simulator</div>
      <div className="panel-desc">
        Drag the slider to see how reducing your energy usage affects your bill and carbon output in real time.
      </div>

      <div className="slider-section">
        <div className="slider-label-row">
          <span className="slider-label">Usage Reduction</span>
          <span className="slider-pct">{reduction}%</span>
        </div>
        <div className="slider-track">
          <div className="slider-fill" style={{ width: `${(reduction / 30) * 100}%` }} />
          <input
            type="range"
            min={0}
            max={30}
            step={1}
            value={reduction}
            onChange={e => setReduction(Number(e.target.value))}
          />
        </div>
        <div className="slider-range-labels">
          <span>0%</span>
          <span>10%</span>
          <span>20%</span>
          <span>30%</span>
        </div>
      </div>

      <div className="simulator-value-row">
        <div className="sim-val-box">
          <div className="sim-val-label">New Daily Usage</div>
          <div className="sim-val-number blue">{sim.newKwh.toFixed(2)}</div>
          <div className="sim-val-sub">kWh/day (was {metrics.totalDailyKwh.toFixed(2)})</div>
        </div>
        <div className="sim-val-box">
          <div className="sim-val-label">New Monthly Bill</div>
          <div className="sim-val-number purple">
            ₹{sim.newBill.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <div className="sim-val-sub">
            was ₹{metrics.bill.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
        </div>
        <div className="sim-val-box">
          <div className="sim-val-label">Daily CO₂ Output</div>
          <div className="sim-val-number warning">{sim.newCO2.toFixed(3)}</div>
          <div className="sim-val-sub">kg CO₂/day (was {metrics.dailyCO2.toFixed(3)})</div>
        </div>
        <div className="sim-val-box">
          <div className="sim-val-label">CO₂ Saved/Month</div>
          <div className="sim-val-number green">{sim.savedCO2 > 0 ? sim.savedCO2.toFixed(2) : '0.00'}</div>
          <div className="sim-val-sub">kg CO₂ reduced</div>
        </div>
      </div>

      <div className="savings-banner">
        <div className="savings-icon">💰</div>
        <div>
          <div className="savings-label">Monthly Savings Potential</div>
          <div className="savings-amount">
            ₹{sim.savedBill > 0 ? sim.savedBill.toLocaleString('en-IN', { maximumFractionDigits: 0 }) : '0'}
          </div>
        </div>
      </div>
    </div>
  );
}

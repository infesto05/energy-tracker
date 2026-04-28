import React, { useState } from 'react';
import { distributeByTotal, distributeByAppliances } from '../utils/energyUtils';

export default function UserInput({ usingSample, onApply, onReset }) {
  const [mode, setMode] = useState('total'); // 'total' | 'appliances'
  const [totalKwh, setTotalKwh] = useState('');
  const [appliances, setAppliances] = useState({ AC: '', Fridge: '', TV: '', Others: '' });
  const [error, setError] = useState('');

  const handleApply = () => {
    setError('');
    if (mode === 'total') {
      const val = parseFloat(totalKwh);
      if (isNaN(val) || val <= 0 || val > 500) {
        setError('Please enter a valid kWh value (0–500).');
        return;
      }
      const data = distributeByTotal(val);
      onApply(data);
    } else {
      const ac = parseFloat(appliances.AC) || 0;
      const fridge = parseFloat(appliances.Fridge) || 0;
      const tv = parseFloat(appliances.TV) || 0;
      const others = parseFloat(appliances.Others) || 0;
      const total = ac + fridge + tv + others;
      if (total <= 0) {
        setError('Please enter at least one appliance value.');
        return;
      }
      const data = distributeByAppliances({ AC: ac, Fridge: fridge, TV: tv, Others: others });
      if (!data) {
        setError('Invalid appliance values.');
        return;
      }
      onApply(data);
    }
  };

  const handleReset = () => {
    setTotalKwh('');
    setAppliances({ AC: '', Fridge: '', TV: '', Others: '' });
    setError('');
    onReset();
  };

  const updateAppliance = (key, val) => {
    setAppliances(prev => ({ ...prev, [key]: val }));
  };

  return (
    <div className="panel">
      <div className="panel-title">Data Input</div>
      <div className="panel-desc">
        {usingSample
          ? 'Currently using simulated data. Enter your own values to get personalized insights.'
          : 'Using your custom data. All metrics are based on your inputs.'}
      </div>

      <div className="input-mode-tabs">
        <button
          className={`mode-tab ${mode === 'total' ? 'active' : ''}`}
          onClick={() => { setMode('total'); setError(''); }}
        >
          Total kWh
        </button>
        <button
          className={`mode-tab ${mode === 'appliances' ? 'active' : ''}`}
          onClick={() => { setMode('appliances'); setError(''); }}
        >
          By Appliance
        </button>
      </div>

      {mode === 'total' ? (
        <div className="input-group">
          <label className="input-label">Daily Energy Usage (kWh)</label>
          <input
            className="input-field"
            type="number"
            min="0"
            max="500"
            step="0.1"
            placeholder="e.g. 28.5"
            value={totalKwh}
            onChange={e => setTotalKwh(e.target.value)}
          />
          <div style={{ fontSize: 11, color: '#4a5270', marginTop: 6 }}>
            Enter your total daily electricity consumption
          </div>
        </div>
      ) : (
        <div>
          <div className="input-label" style={{ marginBottom: 10 }}>Daily Usage per Appliance (kWh)</div>
          <div className="appliance-grid">
            {[
              { key: 'AC', label: '❄️ Air Conditioner', placeholder: 'e.g. 8.0' },
              { key: 'Fridge', label: '🧊 Refrigerator', placeholder: 'e.g. 2.5' },
              { key: 'TV', label: '📺 Television', placeholder: 'e.g. 1.5' },
              { key: 'Others', label: '🔌 Others', placeholder: 'e.g. 5.0' },
            ].map(({ key, label, placeholder }) => (
              <div className="input-group" key={key}>
                <label className="input-label">{label}</label>
                <input
                  className="input-field"
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder={placeholder}
                  value={appliances[key]}
                  onChange={e => updateAppliance(key, e.target.value)}
                />
              </div>
            ))}
          </div>
          {(parseFloat(appliances.AC) || 0) +
           (parseFloat(appliances.Fridge) || 0) +
           (parseFloat(appliances.TV) || 0) +
           (parseFloat(appliances.Others) || 0) > 0 && (
            <div style={{ fontSize: 12, color: '#10d97e', marginTop: 8, fontFamily: 'DM Mono, monospace' }}>
              Total: {(
                (parseFloat(appliances.AC) || 0) +
                (parseFloat(appliances.Fridge) || 0) +
                (parseFloat(appliances.TV) || 0) +
                (parseFloat(appliances.Others) || 0)
              ).toFixed(2)} kWh/day
            </div>
          )}
        </div>
      )}

      {error && (
        <div style={{ fontSize: 12, color: '#ef4444', marginTop: 8, padding: '8px 12px', background: 'rgba(239,68,68,0.08)', borderRadius: 6, border: '1px solid rgba(239,68,68,0.2)' }}>
          ⚠️ {error}
        </div>
      )}

      <button className="apply-btn" onClick={handleApply}>
        Apply & Recalculate
      </button>
      {!usingSample && (
        <button className="reset-btn" onClick={handleReset}>
          ↩ Reset to Sample Data
        </button>
      )}
    </div>
  );
}

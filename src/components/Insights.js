import React from 'react';

export default function Insights({ insights }) {
  return (
    <div>
      <div className="section-label">Smart Insights</div>
      {insights.length === 0 ? (
        <div className="no-insights">
          No insights generated yet. Enter your energy data to get personalized recommendations.
        </div>
      ) : (
        <div className="insights-grid">
          {insights.map((ins, i) => (
            <div key={i} className={`insight-card ${ins.type}`}>
              <div className="insight-icon">{ins.icon}</div>
              <div>
                <div className="insight-title">{ins.title}</div>
                <div className="insight-desc">{ins.desc}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

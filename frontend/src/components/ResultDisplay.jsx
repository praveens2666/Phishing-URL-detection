export default function ResultDisplay({ result }) {
  if (result.status === 'error') {
    return (
      <div className="my-3 animate-fadeInUp">
        <div className="text-sm text-neon-red text-glow-red flex items-center gap-2">
          <span>✖</span>
          <span>{result.message}</span>
        </div>
      </div>
    );
  }

  const statusConfig = {
    safe: {
      icon: '✔',
      cardClass: 'result-safe',
      labelClass: 'text-neon-green text-glow-green',
      barColor: 'bg-neon-green',
      barGlow: 'shadow-[0_0_8px_rgba(0,255,65,0.5)]',
    },
    suspicious: {
      icon: '⚠',
      cardClass: 'result-suspicious',
      labelClass: 'text-neon-yellow text-glow-yellow',
      barColor: 'bg-neon-yellow',
      barGlow: 'shadow-[0_0_8px_rgba(255,204,0,0.5)]',
    },
    phishing: {
      icon: '✖',
      cardClass: 'result-phishing',
      labelClass: 'text-neon-red text-glow-red',
      barColor: 'bg-neon-red',
      barGlow: 'shadow-[0_0_8px_rgba(255,51,51,0.5)]',
    },
  };

  const config = statusConfig[result.status] || statusConfig.suspicious;

  return (
    <div className="my-4 animate-fadeInUp">
      {/* Main result card */}
      <div className={`result-card rounded-md p-4 ${config.cardClass}`}>
        {/* Verdict header */}
        <div className="flex items-center gap-3 mb-3">
          <span className={`text-2xl ${config.labelClass}`}>{config.icon}</span>
          <div>
            <div className={`text-lg font-bold tracking-wider ${config.labelClass}`}>
              {result.verdict}
            </div>
            <div className="text-xs text-text-dim mt-0.5 break-all">
              Target: {result.url}
            </div>
          </div>
        </div>

        {/* Risk score bar */}
        <div className="mb-4">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-text-dim">Risk Score</span>
            <span className={config.labelClass}>{result.riskScore}/100</span>
          </div>
          <div className="h-1.5 bg-terminal-border rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${config.barColor} ${config.barGlow}`}
              style={{ width: `${result.riskScore}%` }}
            />
          </div>
        </div>

        {/* Confidence */}
        <div className="flex items-center gap-2 mb-4 text-xs">
          <span className="text-text-dim">Confidence:</span>
          <span className={`font-semibold ${config.labelClass}`}>{result.confidence}%</span>
        </div>

        {/* URL Details Grid */}
        <div className="mb-4">
          <div className="text-xs text-neon-cyan text-glow-cyan font-semibold mb-2 tracking-wider">
            ── URL ANALYSIS ──
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            <DetailItem label="Protocol" value={result.details.protocol} 
              valueClass={result.details.protocol === 'HTTPS' ? 'text-neon-green' : 'text-neon-red'} />
            <DetailItem label="URL Length" value={`${result.details.urlLength} chars`} />
            <DetailItem label="Domain" value={result.details.hostname} />
            <DetailItem label="Dot Count" value={result.details.dotCount} />
            <DetailItem label="Path Depth" value={result.details.pathDepth} />
            <DetailItem label="IP-Based" value={result.details.hasIP ? 'Yes' : 'No'}
              valueClass={result.details.hasIP ? 'text-neon-red' : 'text-neon-green'} />
            <DetailItem label="Subdomains" value={result.details.hasSubdomains ? 'Yes' : 'No'}
              valueClass={result.details.hasSubdomains ? 'text-neon-yellow' : 'text-neon-green'} />
            <DetailItem label="Suspicious TLD" value={result.details.hasSuspiciousTLD ? 'Yes' : 'No'}
              valueClass={result.details.hasSuspiciousTLD ? 'text-neon-red' : 'text-neon-green'} />
            <DetailItem label="Suspect Keywords" value={result.details.suspiciousKeywords} 
              valueClass={result.details.suspiciousKeywords > 0 ? 'text-neon-yellow' : 'text-neon-green'} />
          </div>
        </div>

        {/* Indicators */}
        {result.indicators && result.indicators.length > 0 && (
          <div>
            <div className="text-xs text-neon-cyan text-glow-cyan font-semibold mb-2 tracking-wider">
              ── INDICATORS ──
            </div>
            <div className="space-y-1">
              {result.indicators.map((ind, i) => (
                <IndicatorLine key={i} indicator={ind} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DetailItem({ label, value, valueClass = 'text-text-primary' }) {
  return (
    <div className="bg-terminal-bg/60 rounded px-2.5 py-1.5">
      <div className="text-[10px] text-text-muted uppercase tracking-wider">{label}</div>
      <div className={`text-xs font-medium truncate ${valueClass}`}>{String(value)}</div>
    </div>
  );
}

function IndicatorLine({ indicator }) {
  const config = {
    safe: { icon: '✔', class: 'text-neon-green' },
    warning: { icon: '⚠', class: 'text-neon-yellow' },
    danger: { icon: '✖', class: 'text-neon-red' },
    info: { icon: 'ℹ', class: 'text-neon-blue' },
  }[indicator.type] || { icon: '•', class: 'text-text-dim' };

  return (
    <div className={`flex items-start gap-2 text-xs ${config.class}`}>
      <span className="shrink-0 mt-0.5">{config.icon}</span>
      <span>{indicator.text}</span>
    </div>
  );
}

export default function TerminalLine({ line }) {
  const { type, content, color } = line;

  // Color mapping
  const colorClass = {
    green: 'text-neon-green text-glow-green',
    red: 'text-neon-red text-glow-red',
    yellow: 'text-neon-yellow text-glow-yellow',
    cyan: 'text-neon-cyan text-glow-cyan',
    blue: 'text-neon-blue text-glow-blue',
    purple: 'text-neon-purple text-glow-purple',
    white: 'text-text-primary',
    dim: 'text-text-dim',
    'neon-green': 'text-neon-green',
  }[color] || '';

  if (type === 'ascii') {
    return (
      <div className="ascii-art animate-fadeInUp mb-2">
        {content}
      </div>
    );
  }

  if (type === 'command') {
    return (
      <div className="flex items-start gap-0 text-sm mt-3 mb-1 animate-fadeInUp">
        <span className="text-neon-green text-glow-green font-semibold shrink-0">
          user@phishing-checker
        </span>
        <span className="text-neon-blue text-glow-blue shrink-0">:</span>
        <span className="text-neon-cyan text-glow-cyan shrink-0">~</span>
        <span className="text-text-primary shrink-0">$ </span>
        <span className="text-text-primary">{content}</span>
      </div>
    );
  }

  if (type === 'error') {
    return (
      <div className="text-sm text-neon-red text-glow-red my-1 animate-fadeInUp flex items-center gap-2">
        <span className="text-neon-red">✖</span>
        <span>{content}</span>
      </div>
    );
  }

  if (type === 'loading') {
    return (
      <div className="text-sm text-neon-yellow text-glow-yellow my-1 animate-pulse-slow flex items-center gap-2">
        <span className="animate-blink">▶</span>
        <span>{content}</span>
      </div>
    );
  }

  if (type === 'progress') {
    return (
      <div className="progress-bar my-2 w-64">
        <div 
          className="progress-bar-fill" 
          style={{ width: '100%', transition: 'width 1.5s ease' }}
        />
      </div>
    );
  }

  if (type === 'history-item') {
    return (
      <div className="text-sm text-text-primary my-0.5 animate-fadeInUp font-mono">
        {content}
      </div>
    );
  }

  // Default: boot, help, about, stats, etc.
  return (
    <div className={`text-sm my-0.5 animate-fadeInUp font-mono ${colorClass} ${
      !color && type === 'boot' ? 'text-text-dim' : ''
    } ${!color && !type ? 'text-text-primary' : ''}`}>
      {content === '' ? '\u00A0' : content}
    </div>
  );
}

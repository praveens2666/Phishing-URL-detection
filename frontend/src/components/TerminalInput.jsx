import { useState, forwardRef, useEffect } from 'react';

const TerminalInput = forwardRef(function TerminalInput(
  { onSubmit, onHistoryNav, disabled },
  ref
) {
  const [value, setValue] = useState('');

  // Auto-focus on mount
  useEffect(() => {
    if (ref?.current) {
      ref.current.focus();
    }
  }, [ref]);

  const handleKeyDown = (e) => {
    if (disabled) return;

    if (e.key === 'Enter') {
      e.preventDefault();
      onSubmit(value);
      setValue('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const historyValue = onHistoryNav('up');
      if (historyValue !== undefined) setValue(historyValue);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const historyValue = onHistoryNav('down');
      if (historyValue !== undefined) setValue(historyValue);
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      onSubmit('clear');
      setValue('');
    }
  };

  return (
    <div className="flex items-center gap-0 text-sm mt-3">
      <span className="text-neon-green text-glow-green font-semibold shrink-0">
        user@phishing-checker
      </span>
      <span className="text-neon-blue text-glow-blue shrink-0">:</span>
      <span className="text-neon-cyan text-glow-cyan shrink-0">~</span>
      <span className="text-text-primary shrink-0">$ </span>
      <div className="relative flex-1">
        <input
          ref={ref}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          className="terminal-input"
          placeholder={disabled ? 'processing...' : 'type a command...'}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck="false"
          id="terminal-input"
        />
        {/* Blinking cursor overlay (visible when input is empty) */}
        {value === '' && !disabled && (
          <span className="absolute left-0 top-0 text-neon-green animate-blink pointer-events-none">
            █
          </span>
        )}
      </div>
    </div>
  );
});

export default TerminalInput;

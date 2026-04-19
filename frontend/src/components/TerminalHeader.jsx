export default function TerminalHeader({ onClear }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 bg-terminal-surface border-b border-terminal-border select-none">
      {/* Traffic light dots */}
      <div className="flex items-center gap-2">
        <div className="terminal-dot bg-[#ff5f57]" />
        <div className="terminal-dot bg-[#ffbd2e]" />
        <div className="terminal-dot bg-[#28c840]" />
      </div>

      {/* Title */}
      <div className="flex items-center gap-2 text-xs text-text-dim font-mono">
        <svg className="w-3.5 h-3.5 text-neon-green" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span>phish-guard@terminal</span>
        <span className="text-text-muted">—</span>
        <span className="text-text-muted">bash</span>
      </div>

      {/* Clear button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClear();
        }}
        className="flex items-center gap-1.5 px-3 py-1 text-xs text-text-dim 
                   bg-terminal-bg/50 border border-terminal-border rounded 
                   hover:text-neon-green hover:border-neon-green/30 
                   transition-all duration-200 cursor-pointer
                   hover:shadow-[0_0_8px_rgba(0,255,65,0.15)]"
        title="Clear Terminal"
      >
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
        Clear
      </button>
    </div>
  );
}

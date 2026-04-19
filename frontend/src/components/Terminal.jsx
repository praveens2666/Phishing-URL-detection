import { useState, useRef, useEffect, useCallback } from 'react';
import TerminalHeader from './TerminalHeader';
import TerminalLine from './TerminalLine';
import TerminalInput from './TerminalInput';
import ResultDisplay from './ResultDisplay';
import { checkPhishing } from '../utils/phishingApi';
import {
  ASCII_BANNER,
  BOOT_MESSAGES,
  HELP_TEXT,
  ABOUT_TEXT,
  updateStats,
  getStatsText,
} from '../utils/commands';

export default function Terminal() {
  const [lines, setLines] = useState([]);
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isBooting, setIsBooting] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom
  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [lines, scrollToBottom]);

  // Boot sequence
  useEffect(() => {
    const timers = [];

    // First show ASCII banner
    timers.push(setTimeout(() => {
      setLines([{ type: 'ascii', content: ASCII_BANNER }]);
    }, 200));

    // Then show boot messages one by one
    BOOT_MESSAGES.forEach((msg, i) => {
      timers.push(setTimeout(() => {
        setLines(prev => [...prev, {
          type: 'boot',
          content: msg.text,
          color: msg.text.includes('operational') ? 'green' : 
                 msg.text.includes('═') ? 'cyan' :
                 msg.text.includes('PHISH GUARD') ? 'green' :
                 msg.text.includes('Powered') ? 'dim' :
                 msg.text.includes('Type') ? 'yellow' :
                 'dim'
        }]);
      }, msg.delay + 500));
    });

    // Finish boot
    timers.push(setTimeout(() => {
      setIsBooting(false);
    }, BOOT_MESSAGES[BOOT_MESSAGES.length - 1].delay + 800));

    return () => timers.forEach(clearTimeout);
  }, []);

  // Focus input on click anywhere
  const handleTerminalClick = useCallback(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  // Add a line to the terminal
  const addLine = useCallback((line) => {
    setLines(prev => [...prev, line]);
  }, []);

  const addLines = useCallback((newLines) => {
    setLines(prev => [...prev, ...newLines]);
  }, []);

  // Process command
  const processCommand = useCallback(async (input) => {
    const trimmed = input.trim();
    if (!trimmed) return;

    // Add command echo
    addLine({ type: 'command', content: trimmed });

    // Add to history
    setCommandHistory(prev => [...prev, trimmed]);
    setHistoryIndex(-1);

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1).join(' ');

    switch (cmd) {
      case 'check': {
        if (!args) {
          addLine({ type: 'error', content: 'Usage: check <url>' });
          addLine({ type: 'dim', content: 'Example: check https://example.com' });
          break;
        }

        setIsProcessing(true);

        // Loading animation
        addLine({ type: 'loading', content: 'Analyzing URL...' });
        addLine({ type: 'progress', content: '' });

        try {
          const result = await checkPhishing(args);
          updateStats(result.status);

          // Remove loading lines and add result
          setLines(prev => {
            const filtered = prev.filter(l => l.type !== 'loading' && l.type !== 'progress');
            return [...filtered, { type: 'result', content: result }];
          });
        } catch (error) {
          setLines(prev => {
            const filtered = prev.filter(l => l.type !== 'loading' && l.type !== 'progress');
            return [...filtered, { type: 'error', content: `Analysis failed: ${error.message}` }];
          });
        }

        setIsProcessing(false);
        break;
      }

      case 'help':
        addLines(HELP_TEXT.map(text => ({
          type: 'help',
          content: text,
          color: text.includes('═') || text.includes('╔') || text.includes('╚') || text.includes('╠') ? 'cyan' :
                 text.includes('AVAILABLE') ? 'green' :
                 text.includes('USAGE') ? 'yellow' :
                 text.includes('check') || text.includes('help') || text.includes('clear') ||
                 text.includes('about') || text.includes('history') || text.includes('banner') ||
                 text.includes('stats') ? 'white' : 'dim'
        })));
        break;

      case 'clear':
        setLines([]);
        break;

      case 'about':
        addLines(ABOUT_TEXT.map(text => ({
          type: 'about',
          content: text,
          color: text.includes('─') || text.includes('┌') || text.includes('└') || text.includes('├') ? 'cyan' :
                 text.includes('PHISH GUARD') ? 'green' :
                 text.includes('►') ? 'yellow' :
                 text.includes('•') ? 'neon-green' :
                 text.includes('©') ? 'dim' : 'white'
        })));
        break;

      case 'history': {
        if (commandHistory.length === 0) {
          addLine({ type: 'dim', content: 'No commands in history.' });
        } else {
          addLine({ type: 'info', content: '── Command History ──', color: 'cyan' });
          commandHistory.forEach((cmd, i) => {
            addLine({ type: 'history-item', content: `  ${String(i + 1).padStart(3)}  ${cmd}` });
          });
          addLine({ type: 'dim', content: `  Total: ${commandHistory.length} commands` });
        }
        break;
      }

      case 'banner':
        addLine({ type: 'ascii', content: ASCII_BANNER });
        break;

      case 'stats':
        addLines(getStatsText().map(text => ({
          type: 'stats',
          content: text,
          color: text.includes('─') || text.includes('┌') || text.includes('└') || text.includes('├') ? 'cyan' :
                 text.includes('STATISTICS') ? 'green' :
                 text.includes('✔') ? 'green' :
                 text.includes('⚠') ? 'yellow' :
                 text.includes('✖') ? 'red' : 'white'
        })));
        break;

      default:
        addLine({ 
          type: 'error', 
          content: `Command not found: ${cmd}` 
        });
        addLine({ 
          type: 'dim', 
          content: 'Type "help" to see available commands.' 
        });
    }
  }, [commandHistory, addLine, addLines]);

  // Handle up/down arrow for history navigation
  const handleHistoryNav = useCallback((direction) => {
    if (commandHistory.length === 0) return '';

    let newIndex;
    if (direction === 'up') {
      newIndex = historyIndex === -1 
        ? commandHistory.length - 1 
        : Math.max(0, historyIndex - 1);
    } else {
      newIndex = historyIndex === -1 
        ? -1 
        : Math.min(commandHistory.length - 1, historyIndex + 1);
      if (newIndex === commandHistory.length) newIndex = -1;
    }

    setHistoryIndex(newIndex);
    return newIndex === -1 ? '' : commandHistory[newIndex];
  }, [commandHistory, historyIndex]);

  // Clear terminal
  const handleClear = useCallback(() => {
    setLines([]);
  }, []);

  return (
    <div 
      className="scanline-overlay w-full h-full flex flex-col bg-terminal-bg"
      onClick={handleTerminalClick}
    >
      {/* Terminal window */}
      <div className="terminal-window flex flex-col h-full rounded-none md:rounded-lg md:m-2 overflow-hidden">
        {/* Header bar */}
        <TerminalHeader onClear={handleClear} />

        {/* Terminal body */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 md:p-6 bg-terminal-bg"
        >
          {/* Lines */}
          {lines.map((line, index) => (
            line.type === 'result' ? (
              <ResultDisplay key={index} result={line.content} />
            ) : (
              <TerminalLine key={index} line={line} />
            )
          ))}

          {/* Loading indicator */}
          {isProcessing && (
            <div className="flex items-center gap-2 text-neon-green text-sm mt-2 animate-pulse-slow">
              <span className="loading-dots">
                <span>●</span><span>●</span><span>●</span>
              </span>
              <span>Processing...</span>
            </div>
          )}

          {/* Input line */}
          {!isBooting && (
            <TerminalInput
              ref={inputRef}
              onSubmit={processCommand}
              onHistoryNav={handleHistoryNav}
              disabled={isProcessing}
            />
          )}
        </div>
      </div>
    </div>
  );
}

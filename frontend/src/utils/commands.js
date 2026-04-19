/**
 * Terminal command definitions and helpers
 */

export const ASCII_BANNER = `
 ██████╗ ██╗  ██╗██╗███████╗██╗  ██╗     ██████╗ ██╗   ██╗ █████╗ ██████╗ ██████╗ 
 ██╔══██╗██║  ██║██║██╔════╝██║  ██║    ██╔════╝ ██║   ██║██╔══██╗██╔══██╗██╔══██╗
 ██████╔╝███████║██║███████╗███████║    ██║  ███╗██║   ██║███████║██████╔╝██║  ██║
 ██╔═══╝ ██╔══██║██║╚════██║██╔══██║    ██║   ██║██║   ██║██╔══██║██╔══██╗██║  ██║
 ██║     ██║  ██║██║███████║██║  ██║    ╚██████╔╝╚██████╔╝██║  ██║██║  ██║██████╔╝
 ╚═╝     ╚═╝  ╚═╝╚═╝╚══════╝╚═╝  ╚═╝     ╚═════╝  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═════╝ `;

export const BOOT_MESSAGES = [
  { text: '[BOOT] Initializing Phishing Detection System...', delay: 0 },
  { text: '[BOOT] Loading neural network models...', delay: 400 },
  { text: '[BOOT] Loading URL feature extractor v3.1...', delay: 800 },
  { text: '[BOOT] Connecting to threat intelligence database...', delay: 1200 },
  { text: '[BOOT] Loading phishing signature database (31,842 entries)...', delay: 1600 },
  { text: '[BOOT] Calibrating heuristic analysis engine...', delay: 2000 },
  { text: '[BOOT] All systems operational.', delay: 2400 },
  { text: '', delay: 2600 },
  { text: '═══════════════════════════════════════════════════════════════', delay: 2700 },
  { text: '  PHISH GUARD — Phishing URL Detection Terminal v2.0.0', delay: 2800 },
  { text: '  Powered by Machine Learning & Heuristic Analysis', delay: 2900 },
  { text: '  Type "help" for available commands', delay: 3000 },
  { text: '═══════════════════════════════════════════════════════════════', delay: 3100 },
  { text: '', delay: 3200 },
];

export const HELP_TEXT = [
  '',
  '╔══════════════════════════════════════════════════════════╗',
  '║              AVAILABLE COMMANDS                         ║',
  '╠══════════════════════════════════════════════════════════╣',
  '║                                                         ║',
  '║  check <url>    Analyze a URL for phishing threats       ║',
  '║  help           Display this help menu                   ║',
  '║  clear          Clear the terminal screen                ║',
  '║  about          About this detection system              ║',
  '║  history        Show command history                     ║',
  '║  banner         Display the ASCII banner                 ║',
  '║  stats          Show system statistics                   ║',
  '║                                                         ║',
  '╠══════════════════════════════════════════════════════════╣',
  '║  USAGE EXAMPLE:                                         ║',
  '║  $ check https://suspicious-site.xyz/login              ║',
  '║  $ check google.com                                     ║',
  '╚══════════════════════════════════════════════════════════╝',
  '',
];

export const ABOUT_TEXT = [
  '',
  '┌──────────────────────────────────────────────────────────┐',
  '│         PHISH GUARD — Detection System v2.0.0           │',
  '├──────────────────────────────────────────────────────────┤',
  '│                                                          │',
  '│  A machine-learning powered phishing URL detection       │',
  '│  system that analyzes URLs using 31 extracted features    │',
  '│  to determine if a link is legitimate or malicious.      │',
  '│                                                          │',
  '│  ► Model: Gradient Boosting Classifier                   │',
  '│  ► Features: 31 URL-based features                       │',
  '│  ► Dataset: 11,000+ labeled URLs                         │',
  '│  ► Accuracy: ~97% on test set                            │',
  '│                                                          │',
  '│  ANALYSIS METHODS:                                       │',
  '│  • URL structure analysis (length, depth, chars)         │',
  '│  • Protocol verification (HTTPS/HTTP)                    │',
  '│  • Domain reputation checks                              │',
  '│  • Suspicious keyword detection                          │',
  '│  • IP-based URL detection                                │',
  '│  • TLD analysis                                          │',
  '│  • Subdomain enumeration                                 │',
  '│                                                          │',
  '│  Built for educational purposes.                         │',
  '│  © 2026 Phishing Detection Research Project              │',
  '└──────────────────────────────────────────────────────────┘',
  '',
];

export const STATS = {
  urlsScanned: 0,
  phishingDetected: 0,
  safeUrls: 0,
  suspiciousUrls: 0,
  uptime: Date.now()
};

export function updateStats(status) {
  STATS.urlsScanned++;
  if (status === 'phishing') STATS.phishingDetected++;
  else if (status === 'safe') STATS.safeUrls++;
  else if (status === 'suspicious') STATS.suspiciousUrls++;
}

export function getStatsText() {
  const uptimeMs = Date.now() - STATS.uptime;
  const uptimeMin = Math.floor(uptimeMs / 60000);
  const uptimeSec = Math.floor((uptimeMs % 60000) / 1000);
  
  return [
    '',
    '┌──────────────────────────────────────┐',
    '│         SESSION STATISTICS           │',
    '├──────────────────────────────────────┤',
    `│  URLs Scanned:     ${String(STATS.urlsScanned).padStart(6)}           │`,
    `│  ✔ Safe:           ${String(STATS.safeUrls).padStart(6)}           │`,
    `│  ⚠ Suspicious:     ${String(STATS.suspiciousUrls).padStart(6)}           │`,
    `│  ✖ Phishing:       ${String(STATS.phishingDetected).padStart(6)}           │`,
    `│  Uptime:       ${String(uptimeMin).padStart(3)}m ${String(uptimeSec).padStart(2)}s           │`,
    '└──────────────────────────────────────┘',
    '',
  ];
}

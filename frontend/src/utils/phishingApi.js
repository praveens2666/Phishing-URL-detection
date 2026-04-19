/**
 * Phishing URL Detection API
 * 
 * Tries to call the Flask ML backend first (/api/check).
 * Falls back to client-side heuristic analysis if the backend is unavailable.
 */

// ═══════════════════════════════════════════════════════
//  BACKEND API CALL (Real ML Model)
// ═══════════════════════════════════════════════════════

const API_URL = '/api/check';

/**
 * Main entry point — call this from the terminal.
 * Tries backend first, falls back to heuristic.
 */
export async function checkPhishing(url) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.message || `Server returned ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.warn('Backend unavailable, using client-side heuristic:', error.message);
    // Fallback to client-side analysis
    return await checkPhishingHeuristic(url);
  }
}


// ═══════════════════════════════════════════════════════
//  CLIENT-SIDE HEURISTIC FALLBACK
// ═══════════════════════════════════════════════════════

const SUSPICIOUS_KEYWORDS = [
  'login', 'signin', 'verify', 'account', 'update', 'secure',
  'banking', 'confirm', 'password', 'credential', 'suspend',
  'unusual', 'alert', 'notification', 'limited', 'restore',
  'recover', 'unlock', 'authenticate', 'wallet', 'payment',
  'invoice', 'prize', 'winner', 'reward', 'gift', 'free',
  'urgent', 'immediate', 'action', 'required', 'expire',
  'click', 'here', 'now', 'verify-your', 'confirm-your'
];

const SUSPICIOUS_TLDS = [
  '.xyz', '.top', '.pw', '.cc', '.tk', '.ml', '.ga',
  '.cf', '.gq', '.buzz', '.work', '.click', '.link',
  '.icu', '.monster', '.rest', '.surf'
];

async function checkPhishingHeuristic(url) {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));

  try {
    return analyzeUrl(url);
  } catch (error) {
    return {
      status: 'error',
      message: `Analysis failed: ${error.message}`,
      url
    };
  }
}

function analyzeUrl(url) {
  let normalizedUrl = url.trim();
  if (!normalizedUrl.match(/^https?:\/\//i)) {
    normalizedUrl = 'http://' + normalizedUrl;
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(normalizedUrl);
  } catch {
    return { status: 'error', message: 'Invalid URL format', url };
  }

  const indicators = [];
  let riskScore = 0;

  const urlLength = normalizedUrl.length;
  const hostname = parsedUrl.hostname;
  const protocol = parsedUrl.protocol;
  const path = parsedUrl.pathname;
  const hasHttps = protocol === 'https:';
  const dotCount = hostname.split('.').length - 1;
  const hasIP = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname);
  const hasSubdomains = dotCount > 2;
  const hasAtSymbol = normalizedUrl.includes('@');
  const hasDoubleSlash = normalizedUrl.indexOf('//') > 7;
  const suspiciousKeywords = SUSPICIOUS_KEYWORDS.filter(kw =>
    normalizedUrl.toLowerCase().includes(kw)
  );
  const hasSuspiciousTLD = SUSPICIOUS_TLDS.some(tld => hostname.endsWith(tld));
  const pathDepth = path.split('/').filter(Boolean).length;
  const hasLongSubdomain = hostname.split('.').some(part => part.length > 25);
  const specialCharCount = (normalizedUrl.match(/[%&=\?\#\+]/g) || []).length;

  // Scoring
  if (!hasHttps) {
    riskScore += 15;
    indicators.push({ type: 'warning', text: 'No HTTPS encryption detected' });
  } else {
    indicators.push({ type: 'safe', text: 'HTTPS encryption present' });
  }

  if (urlLength > 75) {
    riskScore += 15;
    indicators.push({ type: 'warning', text: `Suspiciously long URL (${urlLength} chars)` });
  } else if (urlLength > 54) {
    riskScore += 8;
    indicators.push({ type: 'warning', text: `Above-average URL length (${urlLength} chars)` });
  } else {
    indicators.push({ type: 'safe', text: `Normal URL length (${urlLength} chars)` });
  }

  if (hasIP) {
    riskScore += 25;
    indicators.push({ type: 'danger', text: 'Uses IP address instead of domain name' });
  }

  if (hasSubdomains) {
    riskScore += 12;
    indicators.push({ type: 'warning', text: `Multiple subdomains detected (${dotCount} levels)` });
  }

  if (hasAtSymbol) {
    riskScore += 20;
    indicators.push({ type: 'danger', text: 'Contains @ symbol (redirect risk)' });
  }

  if (hasDoubleSlash) {
    riskScore += 15;
    indicators.push({ type: 'warning', text: 'Contains redirect pattern (//)' });
  }

  if (suspiciousKeywords.length > 0) {
    riskScore += Math.min(suspiciousKeywords.length * 8, 30);
    indicators.push({
      type: 'warning',
      text: `Suspicious keywords: ${suspiciousKeywords.slice(0, 5).join(', ')}`
    });
  }

  if (hasSuspiciousTLD) {
    riskScore += 18;
    indicators.push({ type: 'warning', text: 'Uses commonly-abused TLD' });
  }

  if (hasLongSubdomain) {
    riskScore += 10;
    indicators.push({ type: 'warning', text: 'Unusually long subdomain detected' });
  }

  if (pathDepth > 4) {
    riskScore += 8;
    indicators.push({ type: 'warning', text: `Deep URL path (${pathDepth} levels)` });
  }

  if (specialCharCount > 5) {
    riskScore += 10;
    indicators.push({ type: 'warning', text: `Many special characters (${specialCharCount})` });
  }

  // Determine status
  let status, verdict, confidence;
  if (riskScore >= 50) {
    status = 'phishing';
    verdict = 'PHISHING DETECTED';
    confidence = Math.min(70 + (riskScore - 50) * 0.6, 98);
  } else if (riskScore >= 25) {
    status = 'suspicious';
    verdict = 'SUSPICIOUS URL';
    confidence = 50 + riskScore * 0.5;
  } else {
    status = 'safe';
    verdict = 'URL APPEARS SAFE';
    confidence = Math.max(85 - riskScore * 2, 60);
  }

  return {
    status,
    verdict,
    url: normalizedUrl,
    riskScore: Math.min(riskScore, 100),
    confidence: Math.round(confidence),
    details: {
      urlLength,
      protocol: hasHttps ? 'HTTPS' : 'HTTP',
      hostname,
      dotCount,
      pathDepth,
      hasIP,
      hasSubdomains,
      hasSuspiciousTLD,
      suspiciousKeywords: suspiciousKeywords.length
    },
    indicators
  };
}

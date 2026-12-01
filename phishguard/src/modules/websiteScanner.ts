import {
  DetectionIndicator,
  LocalUrlAnatomy,
  RiskLevel,
  WebsiteAnalysisResult,
  WebsiteStatus,
} from './types';

export interface WebsitePreset {
  id: string;
  label: string;
  url: string;
  note: string;
}

export const WEBSITE_PRESETS: WebsitePreset[] = [
  {
    id: 'safe-mdn',
    label: 'Safe Website URL',
    url: 'https://developer.mozilla.org/en-US/docs/Web/Security',
    note: 'Clean HTTPS domain, standard subdomain, readable path.',
  },
  {
    id: 'typosquat-xyz',
    label: 'Typosquatted Brand + Risky TLD',
    url: 'http://paypa1-security-verify.xyz/auth/login?redirect=https://evil.example',
    note: 'HTTP transport, character substitution (paypa1), .xyz TLD, and redirect query.',
  },
  {
    id: 'ip-subdomain-trap',
    label: 'Raw IP & Path Impersonation',
    url: 'http://198.51.100.42:8080/microsoft.com/office365/signin/verify-account',
    note: 'IP address host, non-standard port, and brand name placed inside path.',
  },
  {
    id: 'punycode-subdomain',
    label: 'Punycode / Subdomain Chain',
    url: 'https://login.apple.com.xn--account-verfy-xta.top/verify%2Fsession',
    note: 'Uses HTTPS, yet has Punycode IDN label and deceptive subdomain chain.',
  },
];

const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'rb.gy',
  'cutt.ly',
  'rebrand.ly',
  'shorturl.at',
  'tiny.cc',
  'lnkd.in',
]);

const HIGH_RISK_TLDS = new Set([
  'xyz',
  'top',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'click',
  'icu',
  'zip',
  'mov',
  'work',
  'cam',
  'buzz',
  'rest',
]);

const PROTECTED_BRANDS = [
  'paypal',
  'microsoft',
  'apple',
  'amazon',
  'google',
  'netflix',
  'chase',
  'wellsfargo',
  'bankofamerica',
  'citibank',
  'dhl',
  'fedex',
  'dropbox',
  'instagram',
  'facebook',
  'linkedin',
];

const TYPOSQUAT_PATTERNS = [
  { brand: 'paypal', variants: ['paypa1', 'paypai', 'peypal', 'paypol', 'papyal'] },
  { brand: 'microsoft', variants: ['micros0ft', 'rnicrosoft', 'micr0soft', 'mircosoft'] },
  { brand: 'amazon', variants: ['arnazon', 'amaz0n', 'amazom', 'amzon'] },
  { brand: 'google', variants: ['g00gle', 'gooogle', 'go0gle', 'g0ogle'] },
  { brand: 'apple', variants: ['app1e', 'appl3', 'aple'] },
  { brand: 'netflix', variants: ['netf1ix', 'netfiix', 'netfllx'] },
  { brand: 'chase', variants: ['ch4se', 'chas3'] },
  { brand: 'wellsfargo', variants: ['wellsfarg0', 'we11sfargo'] },
];

function normalizeHomoglyphs(input: string): string {
  return input
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w');
}

function getWebsiteStatus(score: number): WebsiteStatus {
  if (score >= 65) return 'High-Risk Phishing Pattern';
  if (score >= 40) return 'Suspicious Structure';
  if (score >= 15) return 'Caution Advised';
  return 'Low Risk Pattern';
}

function getRiskLevel(score: number): RiskLevel {
  if (score >= 80) return 'Critical';
  if (score >= 60) return 'High';
  if (score >= 35) return 'Medium';
  if (score >= 15) return 'Low';
  return 'Safe';
}

export function analyzeWebsite(rawInput: string): WebsiteAnalysisResult {
  const rawUrl = rawInput.trim();
  const indicators: DetectionIndicator[] = [];

  if (!rawUrl) {
    return {
      id: `url-${Date.now()}`,
      timestamp: new Date().toISOString(),
      rawUrl: '',
      normalizedUrl: '',
      anatomy: null,
      riskScore: 0,
      riskLevel: 'Safe',
      status: 'Low Risk Pattern',
      indicators: [],
      recommendations: ['Enter a valid URL (e.g., https://example.com) to inspect its structure locally.'],
      parseError: 'Please enter a website URL before running analysis.',
    };
  }

  const hasExplicitScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(rawUrl);
  const normalizedUrl = hasExplicitScheme ? rawUrl : `http://${rawUrl}`;

  let parsed: URL;
  try {
    parsed = new URL(normalizedUrl);
  } catch {
    return {
      id: `url-${Date.now()}`,
      timestamp: new Date().toISOString(),
      rawUrl,
      normalizedUrl,
      anatomy: null,
      riskScore: 55,
      riskLevel: 'Medium',
      status: 'Suspicious Structure',
      indicators: [
        {
          id: 'malformed-url',
          category: 'URL Syntax',
          title: 'Malformed or non-standard URL syntax',
          severity: 'high',
          points: 55,
          evidence: rawUrl,
          explanation:
            'The entered string could not be parsed as a standard web URL. Attackers sometimes use malformed syntax to confuse URL parsers or users.',
        },
      ],
      recommendations: [
        'Do not open malformed or obfuscated links.',
        'Verify the full domain spelling and scheme before visiting any site.',
      ],
      parseError: 'Invalid URL format detected; structural heuristics applied.',
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const labels = hostname.split('.').filter(Boolean);
  const isIpv4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname);
  const isIpv6 = hostname.startsWith('[') || hostname.includes(':');
  const isIpAddress = isIpv4 || isIpv6;
  const hasPunycode = labels.some((l) => l.startsWith('xn--'));

  const tld = !isIpAddress && labels.length >= 2 ? labels[labels.length - 1] : '(none)';
  const registeredDomain =
    !isIpAddress && labels.length >= 2 ? `${labels[labels.length - 2]}.${labels[labels.length - 1]}` : hostname;
  const subdomains =
    !isIpAddress && labels.length > 2 ? labels.slice(0, labels.length - 2).join('.') : '(none)';

  const queryParams: Array<{ key: string; value: string }> = [];
  parsed.searchParams.forEach((value, key) => {
    queryParams.push({ key, value });
  });

  const anatomy: LocalUrlAnatomy = {
    protocol: parsed.protocol.replace(':', ''),
    hostname,
    subdomains,
    registeredDomain,
    tld,
    port: parsed.port || '(default)',
    path: parsed.pathname || '/',
    queryParams,
    isIpAddress,
    hasPunycode,
    totalLength: rawUrl.length,
  };

  // 1. HTTP instead of HTTPS
  if (parsed.protocol === 'http:') {
    indicators.push({
      id: 'http-unencrypted',
      category: 'Transport Security',
      title: hasExplicitScheme
        ? 'Unencrypted HTTP protocol instead of HTTPS'
        : 'No HTTPS scheme specified (defaults to unencrypted HTTP)',
      severity: 'medium',
      points: 18,
      evidence: `${parsed.protocol}//${hostname}`,
      explanation:
        'Traffic over HTTP is unencrypted and vulnerable to interception. Note that while HTTPS encrypts connections, HTTPS alone NEVER proves a website is trustworthy.',
    });
  }

  // 2. IP addresses used instead of domain names
  if (isIpAddress) {
    indicators.push({
      id: 'ip-address-host',
      category: 'Host Identity',
      title: 'Raw IP address used instead of a registered domain name',
      severity: 'high',
      points: 30,
      evidence: hostname,
      explanation:
        'Public-facing legitimate login portals and services use recognizable domain names, whereas threat actors frequently host short-lived phishing pages on raw IP addresses.',
    });
  }

  // 3. URL shorteners
  if (URL_SHORTENERS.has(hostname)) {
    indicators.push({
      id: 'url-shortener',
      category: 'Destination Obfuscation',
      title: 'URL shortener conceals true destination domain',
      severity: 'medium',
      points: 20,
      evidence: hostname,
      explanation:
        'Shortened links mask the final landing page. Never enter credentials after following an unknown shortened link without checking the expanded URL first.',
    });
  }

  // 4. Suspicious domain names / TLDs / excessive hyphens
  if (!isIpAddress) {
    if (HIGH_RISK_TLDS.has(tld)) {
      indicators.push({
        id: 'risky-tld',
        category: 'Domain Structure',
        title: `High-abuse top-level domain (.${tld})`,
        severity: 'high',
        points: 18,
        evidence: registeredDomain,
        explanation: `Top-level domains like .${tld} are inexpensive and frequently abused for disposable phishing domains.`,
      });
    }

    const domainHyphens = (registeredDomain.match(/-/g) || []).length;
    if (domainHyphens >= 2) {
      indicators.push({
        id: 'hyphen-heavy-domain',
        category: 'Domain Structure',
        title: 'Multiple hyphens in registered domain name',
        severity: 'medium',
        points: 12,
        evidence: registeredDomain,
        explanation:
          'Domains combining multiple keywords with hyphens (e.g., brand-security-verify.com) are commonly used to mimic official portals.',
      });
    }
  }

  // 5. Excessively long URLs
  if (rawUrl.length > 110) {
    indicators.push({
      id: 'very-long-url',
      category: 'URL Length',
      title: `Excessively long URL (${rawUrl.length} characters)`,
      severity: 'medium',
      points: 14,
      evidence: `${rawUrl.length} chars`,
      explanation:
        'Very long URLs are often used to push the true domain or suspicious query strings off-screen on mobile browsers and preview bars.',
    });
  } else if (rawUrl.length > 75) {
    indicators.push({
      id: 'long-url',
      category: 'URL Length',
      title: `Long URL length (${rawUrl.length} characters)`,
      severity: 'low',
      points: 7,
      evidence: `${rawUrl.length} chars`,
      explanation: 'Moderately long URLs can obscure parameters or deceptive path segments.',
    });
  }

  // 6. Suspicious subdomains
  if (!isIpAddress && labels.length >= 4) {
    indicators.push({
      id: 'deep-subdomains',
      category: 'Subdomain Deception',
      title: `Deep subdomain chain (${labels.length - 2} subdomain levels)`,
      severity: 'medium',
      points: 16,
      evidence: `Subdomains: ${subdomains} -> Registered: ${registeredDomain}`,
      explanation: `Attackers place trusted brand names on the left side of the URL, while the real owner is always the registered domain on the right (${registeredDomain}).`,
    });
  }

  if (!isIpAddress && subdomains !== '(none)') {
    const brandInSubdomain = PROTECTED_BRANDS.find(
      (b) => subdomains.includes(b) && !registeredDomain.includes(b)
    );
    if (brandInSubdomain) {
      indicators.push({
        id: 'brand-in-subdomain',
        category: 'Subdomain Deception',
        title: `Brand name "${brandInSubdomain}" appears in subdomain, not registered domain`,
        severity: 'high',
        points: 26,
        evidence: `${subdomains}.${registeredDomain}`,
        explanation: `This URL tries to look like ${brandInSubdomain}, but the actual domain controller is "${registeredDomain}".`,
      });
    }
  }

  const pathLower = parsed.pathname.toLowerCase();
  const brandInPath = PROTECTED_BRANDS.find(
    (b) => pathLower.includes(b) && !registeredDomain.includes(b)
  );
  if (brandInPath) {
    indicators.push({
      id: 'brand-in-path',
      category: 'Path Deception',
      title: `Brand reference "${brandInPath}" embedded inside URL path`,
      severity: 'medium',
      points: 15,
      evidence: `${hostname}${parsed.pathname}`,
      explanation: `Placing a brand name in the folder path (/${brandInPath}/...) on an unrelated host is a common phishing disguise.`,
    });
  }

  // 7. Punycode IDN & brand typosquatting
  if (hasPunycode) {
    indicators.push({
      id: 'punycode-homograph',
      category: 'Homograph Risk',
      title: 'Internationalized (Punycode xn--) domain detected',
      severity: 'high',
      points: 24,
      evidence: hostname,
      explanation:
        'Punycode (xn--) domains can represent non-Latin characters that look identical to English letters (IDN homograph attacks).',
    });
  }

  for (const item of TYPOSQUAT_PATTERNS) {
    const hasVariant = item.variants.some((v) => hostname.includes(v));
    const normalizedHost = normalizeHomoglyphs(hostname);
    const matchesViaHomoglyph =
      normalizedHost.includes(item.brand) && !hostname.includes(item.brand);

    if (hasVariant || matchesViaHomoglyph) {
      indicators.push({
        id: `typosquat-${item.brand}`,
        category: 'Typosquatting',
        title: `Lookalike spelling mimicking "${item.brand}"`,
        severity: 'high',
        points: 28,
        evidence: hostname,
        explanation:
          'Substituted digits or visually similar letter pairs (such as 1 for l, 0 for o, or rn for m) are classic brand typosquatting techniques.',
      });
      break;
    }
  }

  // 8. Suspicious URL patterns (@ userinfo, custom ports, auth keywords)
  if (rawUrl.includes('@') || parsed.username || parsed.password) {
    indicators.push({
      id: 'at-userinfo-trick',
      category: 'URL Obfuscation',
      title: '"@" symbol userinfo credential trick in URL',
      severity: 'high',
      points: 28,
      evidence: rawUrl,
      explanation:
        'Browsers ignore text before the "@" symbol as a username and navigate to the domain after "@", allowing attackers to disguise the true host.',
    });
  }

  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    indicators.push({
      id: 'custom-port',
      category: 'Suspicious Pattern',
      title: `Non-standard network port (:${parsed.port}) specified`,
      severity: 'medium',
      points: 14,
      evidence: `Port :${parsed.port}`,
      explanation:
        'Standard consumer login pages do not expose custom ports like :8080 or :8443 in public links.',
    });
  }

  if (/(login|signin|verify|wallet|webscr|update-account|auth)/i.test(pathLower) && !isIpAddress) {
    if (parsed.protocol === 'http:' || indicators.length > 0) {
      indicators.push({
        id: 'sensitive-auth-path',
        category: 'Phishing Lure Path',
        title: 'Credential/verification keywords in path alongside structural risks',
        severity: 'low',
        points: 8,
        evidence: parsed.pathname,
        explanation:
          'Paths such as /login, /signin, or /verify-account are expected on real sites, but become strong phishing signals when combined with suspicious domains or HTTP.',
      });
    }
  }

  // 9. Unusual characters, suspicious parameters, and encoded redirects
  const hasEncodedSlashOrColon = /%2f|%3a|%25|%00/i.test(rawUrl);
  const hasNonAscii = /[^\x20-\x7E]/.test(rawUrl);
  const redirectKeys = ['redirect', 'url', 'next', 'dest', 'destination', 'return', 'continue', 'goto'];
  const suspiciousParamKeys = ['token', 'session', 'auth', 'reset', 'cmd', 'exec'];
  const matchedRedirects = queryParams.filter(
    (p) => redirectKeys.includes(p.key.toLowerCase()) && (p.value.includes('http') || p.value.includes('//'))
  );
  const matchedSensitiveParams = queryParams.filter((p) =>
    suspiciousParamKeys.includes(p.key.toLowerCase())
  );

  if (hasEncodedSlashOrColon || hasNonAscii) {
    indicators.push({
      id: 'unusual-encoding',
      category: 'Character Obfuscation',
      title: 'Percent-encoded path delimiters or non-ASCII characters in URL',
      severity: 'medium',
      points: 15,
      evidence: rawUrl,
      explanation:
        'Encoded slashes (%2F), double encoding (%25), or non-ASCII characters are frequently used to bypass naive filters or mimic legitimate characters.',
    });
  }

  if (matchedRedirects.length > 0) {
    indicators.push({
      id: 'open-redirect-param',
      category: 'Redirect Risk',
      title: 'URL contains external redirect query parameter',
      severity: 'medium',
      points: 15,
      evidence: `${matchedRedirects[0].key}=${matchedRedirects[0].value}`,
      explanation:
        'Attackers exploit open-redirect parameters (?redirect=https://...) on trusted domains to bounce users onto phishing pages.',
    });
  }

  if (matchedSensitiveParams.length > 0 && indicators.length > 0) {
    indicators.push({
      id: 'suspicious-query-param',
      category: 'URL Parameters',
      title: 'Sensitive session/token query parameter paired with structural risk',
      severity: 'low',
      points: 8,
      evidence: matchedSensitiveParams.map((p) => p.key).join(', '),
      explanation:
        'Phishing links often embed tracking tokens or session identifiers inside query parameters to pre-fill victim email addresses.',
    });
  }

  const rawScore = indicators.reduce((sum, i) => sum + i.points, 0);
  const riskScore = Math.min(100, rawScore);
  const status = getWebsiteStatus(riskScore);
  const riskLevel = getRiskLevel(riskScore);

  const recommendations: string[] = [
    'Important: Local JavaScript inspection only checks URL syntax and patterns—it cannot verify live website safety or domain reputation.',
    'Remember that HTTPS only encrypts transit; phishing websites routinely obtain valid SSL/TLS certificates.',
  ];

  if (riskScore >= 40) {
    recommendations.unshift('Avoid opening this URL or entering any credentials, payment details, or personal information.');
    recommendations.unshift('Navigate to the intended organization manually using a trusted bookmark or official search.');
  } else {
    recommendations.unshift('No major structural URL red flags were found locally, but always confirm the exact registered domain before signing in.');
  }

  return {
    id: `url-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    rawUrl,
    normalizedUrl,
    anatomy,
    riskScore,
    riskLevel,
    status,
    indicators,
    recommendations,
    isSampleDemo: false,
  };
}

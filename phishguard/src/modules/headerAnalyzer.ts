import {
  DetectionIndicator,
  HeaderAnalysisResult,
  HeaderAuthCheck,
  HeaderAuthStatus,
  RiskLevel,
} from './types';

export interface HeaderPreset {
  id: string;
  label: string;
  description: string;
  rawHeader: string;
}

export const HEADER_PRESETS: HeaderPreset[] = [
  {
    id: 'header-pass',
    label: 'Authenticated Corporate Header (PASS)',
    description: 'SPF, DKIM, and DMARC all report PASS with matching From, Reply-To, and Return-Path domains.',
    rawHeader: `From: "Northstar IT Operations" <it-operations@northstar-logistics.com>
Reply-To: it-operations@northstar-logistics.com
Return-Path: <bounce-104@northstar-logistics.com>
Subject: Scheduled intranet maintenance this Saturday 02:00 UTC
Received: from mail-outbound-01.northstar-logistics.com (198.51.100.24) by mx.company-mail.example with ESMTPS; Mon, 30 Nov 2026 09:14:22 +0000
Received: from internal-app.northstar-logistics.com (10.24.4.12) by mail-outbound-01.northstar-logistics.com; Mon, 30 Nov 2026 09:14:19 +0000
Authentication-Results: mx.company-mail.example;
 spf=pass (sender IP is 198.51.100.24) smtp.mailfrom=northstar-logistics.com;
 dkim=pass header.d=northstar-logistics.com header.s=selector1;
 dmarc=pass action=none header.from=northstar-logistics.com`,
  },
  {
    id: 'header-fail-mismatch',
    label: 'Spoofed Header & Reply-To Mismatch (FAIL)',
    description: 'SPF/DKIM/DMARC fail or softfail, plus Reply-To and Return-Path divert to unrelated external domains.',
    rawHeader: `From: "PayPal Resolution Center" <service@paypal.com>
Reply-To: resolution-desk@paypa1-support-desk.xyz
Return-Path: <mailer@promo-relay-44.top>
Subject: FINAL WARNING: Account verification required within 24 hours
Received: from unknown-vps-88.promo-relay-44.top (203.0.113.77) by mx.victim-inbox.example with SMTP; Mon, 30 Nov 2026 14:02:11 +0000
Authentication-Results: mx.victim-inbox.example;
 spf=softfail (domain promo-relay-44.top does not designate 203.0.113.77) smtp.mailfrom=promo-relay-44.top;
 dkim=fail (signature verification failed) header.d=paypal.com;
 dmarc=fail action=quarantine header.from=paypal.com`,
  },
  {
    id: 'header-partial',
    label: 'Missing / Incomplete Authentication Fields',
    description: 'Shows how PhishGuard reports UNAVAILABLE when Authentication-Results or DKIM/DMARC headers are omitted.',
    rawHeader: `From: Billing Notice <billing@vendor-portal.example>
Reply-To: urgent-payments@gmail.com
Subject: Updated Wire Instructions for Invoice #4421
Received: from mail.vendor-portal.example (192.0.2.50) by mx.example.org; Mon, 30 Nov 2026 16:40:00 +0000`,
  },
];

function unfoldHeaders(raw: string): Array<{ key: string; value: string }> {
  const normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = normalized.split('\n');
  const unfolded: string[] = [];

  for (const line of lines) {
    if (/^[ \t]+/.test(line) && unfolded.length > 0) {
      unfolded[unfolded.length - 1] += ' ' + line.trim();
    } else if (line.trim().length > 0) {
      unfolded.push(line);
    }
  }

  const parsed: Array<{ key: string; value: string }> = [];
  for (const line of unfolded) {
    const colonIdx = line.indexOf(':');
    if (colonIdx > 0) {
      const key = line.slice(0, colonIdx).trim().toLowerCase();
      const value = line.slice(colonIdx + 1).trim();
      parsed.push({ key, value });
    }
  }
  return parsed;
}

function extractEmailAndDomain(headerValue: string): { email: string; domain: string } {
  if (!headerValue) return { email: '', domain: '' };
  const angle = headerValue.match(/<\s*([^<>\s]+@[^<>\s]+)\s*>/);
  const candidate = angle ? angle[1] : (headerValue.match(/([^\s<>]+@[^\s<>]+)/) || [])[1] || '';
  const email = candidate.toLowerCase();
  const domain = email.includes('@') ? email.split('@')[1] : '';
  return { email, domain };
}

function parseAuthMechanism(
  authResultsCombined: string,
  receivedSpfLines: string[],
  dkimSigPresent: boolean,
  mechanism: 'SPF' | 'DKIM' | 'DMARC'
): HeaderAuthCheck {
  const mechLower = mechanism.toLowerCase();
  const regex = new RegExp(`\\b${mechLower}\\s*=\\s*(pass|fail|softfail|neutral|none|temperror|permerror)\\b`, 'i');
  const match = authResultsCombined.match(regex);

  if (match) {
    const rawState = match[1].toUpperCase();
    let status: HeaderAuthStatus = 'UNAVAILABLE';
    if (rawState === 'PASS') status = 'PASS';
    else if (rawState === 'FAIL' || rawState === 'PERMERROR') status = 'FAIL';
    else if (rawState === 'SOFTFAIL' || rawState === 'NEUTRAL' || rawState === 'TEMPERROR') status = 'SOFTFAIL';
    else if (rawState === 'NONE') status = 'NONE';

    return {
      mechanism,
      status,
      detail: `Reported as "${rawState}" in supplied Authentication-Results header.`,
    };
  }

  if (mechanism === 'SPF' && receivedSpfLines.length > 0) {
    const spfText = receivedSpfLines.join(' ');
    const spfMatch = spfText.match(/\b(pass|fail|softfail|neutral|none)\b/i);
    if (spfMatch) {
      const rawState = spfMatch[1].toUpperCase();
      const status: HeaderAuthStatus =
        rawState === 'PASS'
          ? 'PASS'
          : rawState === 'FAIL'
            ? 'FAIL'
            : rawState === 'SOFTFAIL' || rawState === 'NEUTRAL'
              ? 'SOFTFAIL'
              : 'NONE';
      return {
        mechanism: 'SPF',
        status,
        detail: `Reported as "${rawState}" in supplied Received-SPF header.`,
      };
    }
  }

  if (mechanism === 'DKIM' && dkimSigPresent) {
    return {
      mechanism: 'DKIM',
      status: 'UNAVAILABLE',
      detail:
        'A DKIM-Signature header is present, but no Authentication-Results verification outcome was supplied; cryptographic verification cannot run offline.',
    };
  }

  return {
    mechanism,
    status: 'UNAVAILABLE',
    detail: `No ${mechanism} result was found in the supplied header text (cannot be verified offline without live mail server records).`,
  };
}

function getRiskLevel(score: number): RiskLevel {
  if (score >= 80) return 'Critical';
  if (score >= 60) return 'High';
  if (score >= 35) return 'Medium';
  if (score >= 15) return 'Low';
  return 'Safe';
}

export function analyzeEmailHeaders(rawHeaderInput: string): HeaderAnalysisResult {
  const trimmed = rawHeaderInput.trim();
  const entries = unfoldHeaders(trimmed);

  const findFirst = (name: string) =>
    entries.find((e) => e.key === name.toLowerCase())?.value || '';
  const findAll = (name: string) =>
    entries.filter((e) => e.key === name.toLowerCase()).map((e) => e.value);

  const fromRaw = findFirst('from');
  const replyToRaw = findFirst('reply-to');
  const returnPathRaw = findFirst('return-path');
  const subjectRaw = findFirst('subject');
  const receivedHops = findAll('received');
  const authResultsList = findAll('authentication-results');
  const receivedSpfList = findAll('received-spf');
  const dkimSignatures = findAll('dkim-signature');

  const authenticationResultsRaw = authResultsList.join(' | ');
  const malformedWarning =
    entries.length === 0
      ? 'No valid "Header-Name: value" lines were detected. Paste raw RFC-5322 email headers (such as From, Reply-To, Return-Path, Authentication-Results).'
      : undefined;

  const fromParsed = extractEmailAndDomain(fromRaw);
  const replyToParsed = extractEmailAndDomain(replyToRaw);
  const returnPathParsed = extractEmailAndDomain(returnPathRaw);

  const authChecks: HeaderAuthCheck[] = [
    parseAuthMechanism(authenticationResultsRaw, receivedSpfList, dkimSignatures.length > 0, 'SPF'),
    parseAuthMechanism(authenticationResultsRaw, receivedSpfList, dkimSignatures.length > 0, 'DKIM'),
    parseAuthMechanism(authenticationResultsRaw, receivedSpfList, dkimSignatures.length > 0, 'DMARC'),
  ];

  const indicators: DetectionIndicator[] = [];
  const mismatches: string[] = [];

  if (!fromRaw) {
    indicators.push({
      id: 'hdr-missing-from',
      category: 'Header Completeness',
      title: 'Missing "From" header in supplied input',
      severity: 'medium',
      points: 15,
      evidence: '(no From header supplied)',
      explanation: 'A standard email header includes a From field identifying the claimed sender.',
    });
  }

  // Check From vs Reply-To mismatch
  if (fromParsed.domain && replyToParsed.domain && fromParsed.domain !== replyToParsed.domain) {
    const msg = `From domain (${fromParsed.domain}) differs from Reply-To domain (${replyToParsed.domain})`;
    mismatches.push(msg);
    indicators.push({
      id: 'hdr-replyto-mismatch',
      category: 'Sender Alignment',
      title: 'Reply-To domain does not match From domain',
      severity: 'high',
      points: 28,
      evidence: `From: ${fromParsed.email} · Reply-To: ${replyToParsed.email}`,
      explanation:
        'Attackers frequently spoof a familiar From address while setting Reply-To to an external mailbox they control so victim replies go straight to them.',
    });
  }

  // Check From vs Return-Path mismatch
  if (
    fromParsed.domain &&
    returnPathParsed.domain &&
    fromParsed.domain !== returnPathParsed.domain &&
    !returnPathParsed.domain.endsWith(`.${fromParsed.domain}`)
  ) {
    const msg = `From domain (${fromParsed.domain}) differs from Return-Path domain (${returnPathParsed.domain})`;
    mismatches.push(msg);
    indicators.push({
      id: 'hdr-returnpath-mismatch',
      category: 'Sender Alignment',
      title: 'Return-Path (envelope bounce) domain mismatches From domain',
      severity: 'medium',
      points: 18,
      evidence: `From: ${fromParsed.domain} · Return-Path: ${returnPathParsed.domain}`,
      explanation:
        'When the Return-Path envelope domain diverges from the visible From domain without aligned SPF/DKIM, it often indicates third-party spoofing infrastructure.',
    });
  }

  // Evaluate authentication checks
  for (const check of authChecks) {
    if (check.status === 'FAIL') {
      indicators.push({
        id: `hdr-${check.mechanism.toLowerCase()}-fail`,
        category: 'Email Authentication',
        title: `${check.mechanism} reported FAIL in supplied header`,
        severity: 'high',
        points: 25,
        evidence: `${check.mechanism}=FAIL`,
        explanation: `${check.mechanism} explicitly failed according to the supplied Authentication-Results header, which is a strong indicator of spoofing or unauthorized sending.`,
      });
    } else if (check.status === 'SOFTFAIL') {
      indicators.push({
        id: `hdr-${check.mechanism.toLowerCase()}-softfail`,
        category: 'Email Authentication',
        title: `${check.mechanism} reported SOFTFAIL / NEUTRAL`,
        severity: 'medium',
        points: 16,
        evidence: `${check.mechanism}=${check.status}`,
        explanation:
          'The sending server is not authorized by the domain policy, though the domain was configured in soft-failure transition mode.',
      });
    } else if (check.status === 'NONE') {
      indicators.push({
        id: `hdr-${check.mechanism.toLowerCase()}-none`,
        category: 'Email Authentication',
        title: `${check.mechanism} reported NONE`,
        severity: 'low',
        points: 8,
        evidence: `${check.mechanism}=NONE`,
        explanation: `No ${check.mechanism} policy record was present for the checked domain according to the supplied header.`,
      });
    }
  }

  // Check if all 3 auth results are UNAVAILABLE
  if (entries.length > 0 && authChecks.every((c) => c.status === 'UNAVAILABLE')) {
    indicators.push({
      id: 'hdr-auth-unavailable',
      category: 'Verification Visibility',
      title: 'Authentication-Results (SPF/DKIM/DMARC) unavailable in supplied header',
      severity: 'supporting',
      points: 10,
      evidence: 'No Authentication-Results header supplied',
      explanation:
        'Without Authentication-Results from the receiving mail server, authentication status cannot be confirmed from header text alone.',
    });
  }

  // Check Received chain for suspicious unauthenticated / high-abuse TLDs
  const riskyHop = receivedHops.find((hop) =>
    /\.(xyz|top|tk|ml|ga|cf|gq|click|icu)\b/i.test(hop)
  );
  if (riskyHop) {
    indicators.push({
      id: 'hdr-risky-relay',
      category: 'Mail Relay Chain',
      title: 'Received relay path includes a high-abuse TLD host',
      severity: 'medium',
      points: 14,
      evidence: riskyHop.slice(0, 140),
      explanation:
        'An intermediate mail relay in the Received headers uses a top-level domain commonly seen in disposable bulk-phishing servers.',
    });
  }

  const rawScore = indicators.reduce((sum, i) => sum + i.points, 0);
  const riskScore = Math.min(100, rawScore);
  const riskLevel = getRiskLevel(riskScore);

  const recommendations: string[] = [
    'Remember: Email headers are analyzed purely from the text you pasted—PhishGuard cannot query live DNS records or verify cryptographic DKIM signatures offline.',
  ];

  if (riskScore >= 60) {
    recommendations.unshift('Treat this message as likely spoofed. Do not reply—if you reply, it may route to an attacker-controlled Reply-To domain.');
    recommendations.unshift('Report the raw header and email to your security team or email administrator.');
  } else if (mismatches.length > 0 || authChecks.some((c) => c.status === 'UNAVAILABLE')) {
    recommendations.unshift('Verify the sender out-of-band before acting, especially when authentication fields are missing or Reply-To differs from From.');
  } else {
    recommendations.unshift('Supplied header fields show aligned domains and passing authentication outcomes. Still inspect message body links independently.');
  }

  return {
    id: `hdr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    fromAddress: fromRaw || '(Not supplied)',
    replyToAddress: replyToRaw || '(Not supplied)',
    returnPathAddress: returnPathRaw || '(Not supplied)',
    subject: subjectRaw || '(Not supplied)',
    receivedHops,
    authenticationResultsRaw: authenticationResultsRaw || '(Not supplied)',
    authChecks,
    mismatches,
    riskScore,
    riskLevel,
    indicators,
    recommendations,
    malformedWarning,
    isSampleDemo: false,
  };
}

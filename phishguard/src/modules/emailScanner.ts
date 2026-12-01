import { DetectionIndicator, EmailAnalysisResult, RiskLevel } from './types';

export interface EmailScanInput {
  sender: string;
  subject: string;
  content: string;
  linksText: string;
}

export interface EmailPreset {
  id: string;
  label: string;
  tierLabel: 'Safe Example' | 'Suspicious Example' | 'High-Risk Phishing Example';
  description: string;
  data: EmailScanInput;
}

export const EMAIL_PRESETS: EmailPreset[] = [
  {
    id: 'safe-email',
    label: 'Safe Email',
    tierLabel: 'Safe Example',
    description: 'Legitimate scheduled maintenance reminder with matching domain and no credential prompt.',
    data: {
      sender: 'it-operations@northstar-logistics.com',
      subject: 'Scheduled intranet maintenance this Saturday 02:00 UTC',
      content:
        'Hello team,\n\nOur infrastructure team will perform routine security patching on the internal employee portal this Saturday from 02:00 to 03:30 UTC. No action is required from your side.\n\nIf you experience access issues after 04:00 UTC, please open a ticket directly from your saved Helpdesk bookmark.\n\nBest regards,\nNorthstar IT Operations',
      linksText: 'https://status.northstar-logistics.com/maintenance-schedule',
    },
  },
  {
    id: 'suspicious-email',
    label: 'Suspicious Email',
    tierLabel: 'Suspicious Example',
    description: 'Generic webmail sender claiming vendor invoice urgency behind a shortened URL.',
    data: {
      sender: 'vendor-billing-desk@gmail.com',
      subject: 'Urgent action: Pending invoice review required today',
      content:
        'Dear Customer,\n\nYour recent vendor billing statement requires immediate action to avoid service interruption. Please review the updated summary using the link below today:\n\nhttps://bit.ly/3xSampleBillingCheck\n\nThank you,\nAccounts Billing Desk',
      linksText: 'https://bit.ly/3xSampleBillingCheck',
    },
  },
  {
    id: 'high-risk-phishing',
    label: 'High-Risk Phishing Email',
    tierLabel: 'High-Risk Phishing Example',
    description: 'Spoofed brand claim, typosquatted domain, 24-hour threat, credential/OTP prompt, and risky URL.',
    data: {
      sender: 'PayPal Security Team <security-notice@paypa1-support-desk.xyz>',
      subject: 'FINAL WARNING: Your PayPal account will be permanently suspended within 24 hours!',
      content:
        'Dear Customer,\n\nWe detected unauthorized access on your PayPal account. Failure to comply within 24 hours will result in permanent account closure and legal action.\n\nKindly verify immediately by confirming your login credentials, password, and one-time OTP verification code using the secure portal below:\n\nhttp://paypa1-verify-user.xyz/auth/login?redirect=confirm\n\nAlso inspect the attached statement_details.xlsm and enable macros if prompted.\n\nThank you,\nPayPal Resolution Center',
      linksText: 'http://paypa1-verify-user.xyz/auth/login?redirect=confirm',
    },
  },
];

const FREE_WEBMAIL_DOMAINS = new Set([
  'gmail.com',
  'yahoo.com',
  'hotmail.com',
  'outlook.com',
  'aol.com',
  'protonmail.com',
  'proton.me',
  'mail.ru',
  'yandex.com',
  'gmx.com',
  'icloud.com',
  'zoho.com',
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

interface KnownBrand {
  name: string;
  keywords: string[];
  officialDomains: string[];
}

const KNOWN_BRANDS: KnownBrand[] = [
  { name: 'PayPal', keywords: ['paypal'], officialDomains: ['paypal.com', 'paypal.me'] },
  { name: 'Microsoft', keywords: ['microsoft', 'office 365', 'microsoft 365', 'onedrive'], officialDomains: ['microsoft.com', 'office.com', 'live.com', 'outlook.com'] },
  { name: 'Apple', keywords: ['apple id', 'icloud', 'apple support'], officialDomains: ['apple.com', 'icloud.com'] },
  { name: 'Amazon', keywords: ['amazon', 'aws'], officialDomains: ['amazon.com', 'aws.amazon.com'] },
  { name: 'Google', keywords: ['google', 'gmail workspace'], officialDomains: ['google.com', 'accounts.google.com'] },
  { name: 'Netflix', keywords: ['netflix'], officialDomains: ['netflix.com'] },
  { name: 'Chase Bank', keywords: ['chase bank', 'jpmorgan chase'], officialDomains: ['chase.com'] },
  { name: 'Bank of America', keywords: ['bank of america'], officialDomains: ['bankofamerica.com'] },
  { name: 'Wells Fargo', keywords: ['wells fargo'], officialDomains: ['wellsfargo.com'] },
  { name: 'DHL', keywords: ['dhl express', 'dhl'], officialDomains: ['dhl.com'] },
  { name: 'FedEx', keywords: ['fedex'], officialDomains: ['fedex.com'] },
  { name: 'IRS', keywords: ['internal revenue service', 'irs'], officialDomains: ['irs.gov'] },
];

const BRAND_TYPOSQUAT_TARGETS = [
  { brand: 'paypal', variants: ['paypa1', 'paypai', 'paypaI', 'peypal', 'paypa-l', 'paypol', 'papyal'] },
  { brand: 'microsoft', variants: ['micros0ft', 'rnicrosoft', 'micr0soft', 'microsft', 'mircosoft'] },
  { brand: 'amazon', variants: ['arnazon', 'amaz0n', 'amazom', 'amzon', 'amazan'] },
  { brand: 'google', variants: ['g00gle', 'gooogle', 'go0gle', 'g0ogle', 'googIe'] },
  { brand: 'apple', variants: ['app1e', 'aple', 'appl3', 'appIe'] },
  { brand: 'netflix', variants: ['netf1ix', 'netfiix', 'netfllx', 'netfIix'] },
  { brand: 'wellsfargo', variants: ['wellsfarg0', 'we11sfargo', 'welsfargo'] },
  { brand: 'chase', variants: ['ch4se', 'chas3', 'chaase'] },
];

function extractEmailAddress(rawSender: string): { displayName: string; email: string; domain: string } {
  const trimmed = rawSender.trim();
  const angleMatch = trimmed.match(/^(.*?)<\s*([^<>\s]+@[^<>\s]+)\s*>$/);
  if (angleMatch) {
    const email = angleMatch[2].toLowerCase();
    const domain = email.split('@')[1] || '';
    return { displayName: angleMatch[1].trim().replace(/^["']|["']$/g, ''), email, domain };
  }
  const simpleMatch = trimmed.match(/([^\s<>]+@[^\s<>]+)/);
  if (simpleMatch) {
    const email = simpleMatch[1].toLowerCase();
    const domain = email.split('@')[1] || '';
    return { displayName: '', email, domain };
  }
  return { displayName: trimmed, email: '', domain: '' };
}

function extractUrls(text: string): string[] {
  const regex = /(?:https?:\/\/|www\.)[^\s<>"')]+/gi;
  const matches = text.match(regex) || [];
  const cleaned = matches.map((u) => u.replace(/[.,;!?]+$/, ''));
  return Array.from(new Set(cleaned));
}

function getRiskLevel(score: number): RiskLevel {
  if (score >= 80) return 'Critical';
  if (score >= 60) return 'High';
  if (score >= 35) return 'Medium';
  if (score >= 15) return 'Low';
  return 'Safe';
}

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

export function analyzeEmail(input: EmailScanInput): EmailAnalysisResult {
  const sender = input.sender.trim();
  const subject = input.subject.trim();
  const content = input.content.trim();
  const linksText = input.linksText.trim();

  const combinedText = `${subject}\n${content}`;
  const lowerCombined = combinedText.toLowerCase();
  const allUrls = Array.from(new Set([...extractUrls(content), ...extractUrls(linksText)]));

  linksText
    .split(/[\n,\s]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3 && s.includes('.') && !allUrls.includes(s))
    .forEach((s) => allUrls.push(s));

  const indicators: DetectionIndicator[] = [];
  const parsedSender = extractEmailAddress(sender);

  // 1. Suspicious sender addresses
  if (!parsedSender.email) {
    indicators.push({
      id: 'sender-invalid',
      category: 'Sender Integrity',
      title: 'Missing or malformed sender email address',
      severity: 'medium',
      points: 12,
      evidence: sender || '(empty sender)',
      explanation:
        'A valid sender email address could not be parsed. Attackers sometimes mask headers or omit standard address formatting.',
    });
  } else {
    const localPart = parsedSender.email.split('@')[0] || '';
    const tld = parsedSender.domain.split('.').pop() || '';
    const hyphenCount = (parsedSender.domain.match(/-/g) || []).length;
    const digitCount = (localPart.match(/\d/g) || []).length;

    if (HIGH_RISK_TLDS.has(tld)) {
      indicators.push({
        id: 'sender-risky-tld',
        category: 'Sender Integrity',
        title: `Sender uses high-abuse top-level domain (.${tld})`,
        severity: 'high',
        points: 18,
        evidence: parsedSender.email,
        explanation: `Legitimate financial and enterprise brands rarely send account alerts from low-cost disposable TLDs such as .${tld}.`,
      });
    }

    if (hyphenCount >= 2 || digitCount >= 4) {
      indicators.push({
        id: 'sender-obfuscated',
        category: 'Sender Integrity',
        title: 'Unusually complex or hyphenated sender address',
        severity: 'medium',
        points: 12,
        evidence: parsedSender.email,
        explanation:
          'Multiple hyphens in the domain or excessive digits in the mailbox name are common patterns in newly registered lookalike sender accounts.',
      });
    }

    const displayEmailMatch = parsedSender.displayName.match(/[^\s<>]+@[^\s<>]+/);
    if (displayEmailMatch && displayEmailMatch[0].toLowerCase() !== parsedSender.email) {
      indicators.push({
        id: 'sender-display-spoof',
        category: 'Sender Integrity',
        title: 'Display name disguises a different email address',
        severity: 'high',
        points: 22,
        evidence: `${parsedSender.displayName} -> ${parsedSender.email}`,
        explanation:
          'The sender placed a different email address inside the display name to trick recipients into overlooking the true sending address.',
      });
    }
  }

  // 2. Sender and claimed organization mismatches
  if (parsedSender.domain) {
    for (const brand of KNOWN_BRANDS) {
      const mentionsBrand =
        brand.keywords.some((kw) => lowerCombined.includes(kw)) ||
        brand.keywords.some((kw) => parsedSender.displayName.toLowerCase().includes(kw));

      if (mentionsBrand) {
        const matchesOfficial = brand.officialDomains.some(
          (d) => parsedSender.domain === d || parsedSender.domain.endsWith(`.${d}`)
        );
        if (!matchesOfficial) {
          const isFreeWebmail = FREE_WEBMAIL_DOMAINS.has(parsedSender.domain);
          indicators.push({
            id: `brand-mismatch-${brand.name}`,
            category: 'Brand & Domain Mismatch',
            title: `Claims to be ${brand.name}, but sender domain does not match`,
            severity: 'high',
            points: isFreeWebmail ? 26 : 24,
            evidence: `Claimed: ${brand.name} · Actual sender domain: ${parsedSender.domain}`,
            explanation: isFreeWebmail
              ? `The message references ${brand.name}, yet it was sent from a public webmail domain (${parsedSender.domain}) rather than an official ${brand.officialDomains[0]} domain.`
              : `The message claims to represent ${brand.name}, but originates from "${parsedSender.domain}", which is not an official ${brand.name} domain (${brand.officialDomains.join(', ')}).`,
          });
          break;
        }
      }
    }

    if (
      FREE_WEBMAIL_DOMAINS.has(parsedSender.domain) &&
      /(invoice|security alert|account suspended|hr department|it support|payroll|billing)/i.test(combinedText) &&
      !indicators.some((i) => i.id.startsWith('brand-mismatch-'))
    ) {
      indicators.push({
        id: 'free-webmail-business',
        category: 'Brand & Domain Mismatch',
        title: 'Official or billing alert sent from free public webmail',
        severity: 'medium',
        points: 16,
        evidence: parsedSender.email,
        explanation:
          'Business billing notices, security alerts, and HR communications sent from free webmail providers (like Gmail or Outlook.com) are a classic spoofing signal.',
      });
    }
  }

  // 3. Urgent or threatening language
  const urgencyPatterns = [
    'within 24 hours',
    'within 48 hours',
    'within 12 hours',
    'immediately',
    'urgent action',
    'immediate action',
    'account will be suspended',
    'permanently suspended',
    'permanently closed',
    'account closure',
    'unauthorized access',
    'unauthorized login',
    'final warning',
    'legal action',
    'failure to comply',
    'verify now',
    'suspended today',
    'limited time',
    'expire today',
  ];
  const matchedUrgency = urgencyPatterns.filter((p) => lowerCombined.includes(p));
  if (matchedUrgency.length > 0) {
    indicators.push({
      id: 'urgent-language',
      category: 'Social Engineering',
      title: 'High-pressure urgency or threatening consequences',
      severity: matchedUrgency.length >= 2 ? 'high' : 'medium',
      points: Math.min(20, 10 + matchedUrgency.length * 4),
      evidence: matchedUrgency.slice(0, 4).join(', '),
      explanation:
        'Attackers create artificial time pressure and fear of account loss or legal trouble so victims act before verifying the message independently.',
    });
  }

  // 4. Requests for passwords or personal information
  const credentialPatterns = [
    'password',
    'passcode',
    'pin',
    'otp',
    'one-time code',
    'verification code',
    'social security',
    'ssn',
    'credit card',
    'cvv',
    'bank account',
    'routing number',
    'login credentials',
    'confirm your identity',
    'update your billing',
    'date of birth',
  ];
  const matchedCreds = credentialPatterns.filter((p) => lowerCombined.includes(p));
  if (matchedCreds.length > 0) {
    indicators.push({
      id: 'credential-request',
      category: 'Credential Harvesting',
      title: 'Requests sensitive credentials, OTP codes, or personal data',
      severity: 'high',
      points: Math.min(25, 15 + matchedCreds.length * 4),
      evidence: matchedCreds.slice(0, 4).join(', '),
      explanation:
        'Legitimate organizations never ask users to submit passwords, PINs, full card numbers, or one-time verification codes via email links or replies.',
    });
  }

  // 5, 6, 7. Suspicious URLs, URL Shorteners, Misspelled brands
  const shortenerMatches: string[] = [];
  const suspiciousUrlMatches: string[] = [];
  const typosquatMatches: string[] = [];

  const checkDomainForTyposquat = (domain: string, sourceLabel: string) => {
    const cleanDomain = domain.toLowerCase();
    for (const target of BRAND_TYPOSQUAT_TARGETS) {
      const hasVariant = target.variants.some((v) => cleanDomain.includes(v));
      const normalized = normalizeHomoglyphs(cleanDomain);
      const looksLikeBrandViaSubstitution =
        normalized.includes(target.brand) && !cleanDomain.includes(target.brand);
      if (hasVariant || looksLikeBrandViaSubstitution) {
        typosquatMatches.push(`${sourceLabel}: ${domain} (mimics ${target.brand})`);
      }
    }
  };

  if (parsedSender.domain) {
    checkDomainForTyposquat(parsedSender.domain, 'Sender');
  }

  for (const rawUrl of allUrls) {
    const candidate = rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`;
    try {
      const parsed = new URL(candidate);
      const host = parsed.hostname.toLowerCase();
      const tld = host.split('.').pop() || '';

      if (URL_SHORTENERS.has(host)) {
        shortenerMatches.push(rawUrl);
      }

      const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
      const hasHttp = rawUrl.toLowerCase().startsWith('http://');
      const hasAtTrick = rawUrl.includes('@');
      const hasEncoded = /%2f|%3a|%00|%25/i.test(rawUrl);
      const hasRedirectParam = /[?&](redirect|url|next|return|dest)=/i.test(rawUrl);
      const tooManySubdomains = host.split('.').length >= 4;
      const riskyUrlTld = HIGH_RISK_TLDS.has(tld);

      if (isIp || hasHttp || hasAtTrick || hasEncoded || hasRedirectParam || tooManySubdomains || riskyUrlTld) {
        const reasons: string[] = [];
        if (isIp) reasons.push('raw IP host');
        if (hasHttp) reasons.push('unencrypted HTTP');
        if (hasAtTrick) reasons.push('@ obfuscation');
        if (hasEncoded) reasons.push('encoded chars');
        if (hasRedirectParam) reasons.push('redirect parameter');
        if (tooManySubdomains) reasons.push('deep subdomains');
        if (riskyUrlTld) reasons.push(`.${tld} TLD`);
        suspiciousUrlMatches.push(`${rawUrl} (${reasons.join(', ')})`);
      }

      checkDomainForTyposquat(host, 'Link');
    } catch {
      suspiciousUrlMatches.push(`${rawUrl} (malformed URL structure)`);
    }
  }

  if (suspiciousUrlMatches.length > 0) {
    indicators.push({
      id: 'suspicious-urls',
      category: 'URL Inspection',
      title: 'Suspicious URL structure detected in email links',
      severity: 'high',
      points: Math.min(24, 14 + suspiciousUrlMatches.length * 5),
      evidence: suspiciousUrlMatches[0],
      explanation:
        'Embedded links contain structural warning signs such as unencrypted HTTP, raw IP addresses, redirect parameters, excessive subdomains, or high-risk TLDs.',
    });
  }

  if (shortenerMatches.length > 0) {
    indicators.push({
      id: 'url-shorteners',
      category: 'URL Inspection',
      title: 'Link destination concealed behind URL shortener',
      severity: 'medium',
      points: 14,
      evidence: shortenerMatches.join(', '),
      explanation:
        'URL shorteners hide the actual destination domain until clicked, making it easy to disguise malicious landing pages in unsolicited emails.',
    });
  }

  if (typosquatMatches.length > 0) {
    indicators.push({
      id: 'typosquatting-domain',
      category: 'Domain Spoofing',
      title: 'Misspelled or lookalike brand name in domain',
      severity: 'high',
      points: 26,
      evidence: Array.from(new Set(typosquatMatches)).join(' | '),
      explanation:
        'Character substitutions (such as "1" for "l", "0" for "o", or "rn" for "m") are used to impersonate trusted brand domains visually.',
    });
  }

  // 8. Suspicious attachments mentioned in the email
  const attachmentExtRegex = /\b[\w-]+\.(exe|scr|bat|cmd|js|vbs|hta|iso|img|zip|rar|7z|xlsm|docm|pptm|html|htm)\b/gi;
  const attachmentExts = lowerCombined.match(attachmentExtRegex) || [];
  const macroMentions = [
    'enable macros',
    'enable content',
    'enable editing',
    'attached invoice',
    'open the attachment',
    'download the attached',
  ].filter((p) => lowerCombined.includes(p));

  if (attachmentExts.length > 0 || macroMentions.length > 0) {
    indicators.push({
      id: 'suspicious-attachment',
      category: 'Attachment Risk',
      title: 'High-risk file type or macro execution instruction mentioned',
      severity: attachmentExts.length > 0 ? 'high' : 'medium',
      points: attachmentExts.length > 0 ? 20 : 12,
      evidence: [...attachmentExts, ...macroMentions].slice(0, 3).join(', '),
      explanation:
        'Macro-enabled Office files (.xlsm, .docm), HTML forms, archives (.zip), and executables are primary vectors for malware delivery and credential theft.',
    });
  }

  // 9. Unexpected financial or payment requests
  const financialPatterns = [
    'wire transfer',
    'gift card',
    'bitcoin',
    'crypto',
    'usdt',
    'overdue invoice',
    'urgent payment',
    'refund pending',
    'claim your prize',
    'processing fee',
    'lottery',
    'won $',
    'inheritance',
  ];
  const matchedFinance = financialPatterns.filter((p) => lowerCombined.includes(p));
  if (matchedFinance.length > 0) {
    indicators.push({
      id: 'financial-request',
      category: 'Financial Bait',
      title: 'Unexpected payment, wire transfer, or prize claim language',
      severity: 'high',
      points: 18,
      evidence: matchedFinance.slice(0, 4).join(', '),
      explanation:
        'Urgent requests for wire transfers, cryptocurrency, gift cards, or small verification fees are hallmark indicators of BEC and financial scams.',
    });
  }

  // 10. Social engineering / linguistic supporting cues
  const grammarSignals: string[] = [];
  if (/\bdear (customer|user|valued member|sir\/madam|account holder)\b/i.test(combinedText)) {
    grammarSignals.push('generic impersonal greeting');
  }
  if (/!{2,}/.test(combinedText)) {
    grammarSignals.push('repeated exclamation marks');
  }
  if (/\b(kindly verify|do the needful|your good self|revert back)\b/i.test(combinedText)) {
    grammarSignals.push('unusual/non-standard corporate phrasing');
  }
  const allCapsWords = combinedText.match(/\b[A-Z]{5,}\b/g) || [];
  const filteredCaps = allCapsWords.filter((w) => !['HTTPS', 'FINAL', 'UTC'].includes(w));
  if (filteredCaps.length >= 2) {
    grammarSignals.push('excessive ALL-CAPS emphasis');
  }

  if (grammarSignals.length > 0) {
    indicators.push({
      id: 'grammar-supporting',
      category: 'Social Engineering (Supporting)',
      title: 'Impersonal greeting or urgency formatting cues',
      severity: 'supporting',
      points: Math.min(8, grammarSignals.length * 4),
      evidence: grammarSignals.join(', '),
      explanation:
        'Generic greetings, repeated punctuation, and unnatural phrasing are supporting social engineering clues rather than proof on their own.',
    });
  }

  const rawScore = indicators.reduce((sum, item) => sum + item.points, 0);
  const riskScore = Math.min(100, rawScore);
  const riskLevel = getRiskLevel(riskScore);

  const recommendations: string[] = [];
  if (riskScore >= 60) {
    recommendations.push('Do not click any links, reply to the sender, or download/open attachments.');
    recommendations.push('If this claims to be from an organization you use, open a new browser tab and log in via your own saved bookmark.');
    recommendations.push('Report the message to your IT security team or mark it as phishing in your email client.');
  } else if (riskScore >= 35) {
    recommendations.push('Treat this message with caution and verify the sender through an independent phone number or official website.');
    recommendations.push('Hover over links to inspect the true registered domain before clicking.');
  } else if (riskScore >= 15) {
    recommendations.push('Minor warning signals appeared. Confirm the sender identity if unexpected financial or account actions are requested.');
  } else {
    recommendations.push('No common heuristic phishing indicators were triggered, though you should always verify unexpected requests independently.');
  }

  if (indicators.some((i) => i.id === 'credential-request')) {
    recommendations.push('Never enter your password or one-time 2FA/OTP code from a link inside an email.');
  }

  // Privacy-safe summary: omit raw email body text so sensitive content is never persisted in localStorage
  const senderDomainLabel = parsedSender.domain || 'unknown-domain';
  const subjectLabel = subject ? subject.slice(0, 72) : '(No subject)';

  return {
    id: `email-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    sender: parsedSender.email || sender || 'Not specified',
    subject: subjectLabel,
    sanitizedSummary: `${subjectLabel} (${senderDomainLabel})`,
    extractedLinks: allUrls,
    riskScore,
    riskLevel,
    indicators,
    recommendations,
    isSampleDemo: false,
  };
}

import { QuizQuestion } from './types';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Phishing Emails',
    question:
      'An email displays "PayPal Security" as the sender name, but the address inside angle brackets is <alerts@paypa1-resolution.xyz>. Which part identifies the actual sender domain?',
    options: [
      'The display name "PayPal Security"',
      'The domain after the "@" symbol in the email address (paypa1-resolution.xyz)',
      'The organization name mentioned in the email signature',
      'The subject line prefix "[URGENT]"',
    ],
    correctIndex: 1,
    explanation:
      'Display names can be set to anything by the sender. Always inspect the actual email address and domain after the "@" symbol.',
  },
  {
    id: 'q2',
    topic: 'Fake Websites',
    question:
      'Which part of the URL "https://login.chase.com.account-verify.top/auth" represents the true registered domain controlling the website?',
    options: [
      'chase.com',
      'login.chase.com',
      'account-verify.top',
      '/auth',
    ],
    correctIndex: 2,
    explanation:
      'In a URL host, the true registered domain sits immediately to the left of the first single slash (account-verify.top). Everything to its left ("login.chase.com") is merely a subdomain created by the attacker.',
  },
  {
    id: 'q3',
    topic: 'HTTPS',
    question:
      'You open a link from an unexpected text message and notice a padlock icon (HTTPS) in the browser address bar. What does this guarantee?',
    options: [
      'The website has been verified as a legitimate business by your browser',
      'The website is completely free of phishing forms and malware',
      'Only that traffic between your browser and that server is encrypted in transit',
      'The domain owner passed a government background check',
    ],
    correctIndex: 2,
    explanation:
      'HTTPS only encrypts data in transit between you and whichever server hosts the site. Phishing sites routinely obtain free, valid TLS certificates so the padlock appears.',
  },
  {
    id: 'q4',
    topic: 'OTP Scams',
    question:
      'Someone claiming to be from your bank’s fraud team calls and asks you to read back the 6-digit SMS OTP code you just received to "cancel a suspicious charge." What is happening?',
    options: [
      'Standard bank verification for reversing wire transfers',
      'An attacker is trying to bypass 2FA and log into or authorize a transfer on your real account',
      'A carrier network check required by telecommunications regulations',
      'A harmless survey confirmation code',
    ],
    correctIndex: 1,
    explanation:
      'One-Time Passwords (OTPs) are authentication secrets meant only for you to enter into an official login session—never share them over the phone, email, or chat.',
  },
  {
    id: 'q5',
    topic: 'Attachment Security',
    question:
      'Why is an unsolicited email attachment named "Invoice_2026.pdf.exe" or "Statement.xlsm" dangerous?',
    options: [
      'PDF files are always encrypted with ransomware',
      'Double extensions disguise executable programs (.exe), and .xlsm spreadsheets can run malicious macros',
      'Operating systems automatically send .xlsm files to external servers',
      'File extensions do not affect what program opens a file',
    ],
    correctIndex: 1,
    explanation:
      'Attackers hide malware behind fake double extensions like ".pdf.exe" (since Windows often hides known extensions) or embed malicious VBA macros inside ".xlsm" and ".docm" files.',
  },
  {
    id: 'q6',
    topic: 'Suspicious URLs',
    question:
      'What happens when a browser visits the deceptive URL "https://google.com@198.51.100.44/login"?',
    options: [
      'It safely loads Google’s official login page',
      'It sends an email to google.com before opening the link',
      'Text before "@" is treated as userinfo, and the browser connects to 198.51.100.44',
      'The browser blocks all "@" characters automatically in every scenario',
    ],
    correctIndex: 2,
    explanation:
      'In URL syntax (scheme://userinfo@host/path), everything before "@" is treated as optional credentials/userinfo, while the actual destination host is what follows "@".',
  },
  {
    id: 'q7',
    topic: 'Social Engineering',
    question:
      'Which psychological tactic is most characteristic of Business Email Compromise (BEC) attacks targeting finance teams?',
    options: [
      'Sending a blank message with no request',
      'Impersonating an executive demanding an urgent, confidential wire transfer before end of day',
      'Offering free open-source software documentation',
      'Scheduling a public calendar invitation two months ahead',
    ],
    correctIndex: 1,
    explanation:
      'BEC combines authority bias (impersonating a CEO or CFO) with urgency and secrecy ("handle this before 4 PM without calling") to bypass normal payment approval controls.',
  },
  {
    id: 'q8',
    topic: 'Email Spoofing',
    question:
      'Which trio of email security standards helps receiving mail servers verify whether a message genuinely originated from the claimed domain?',
    options: [
      'HTTP, FTP, and Telnet',
      'SPF, DKIM, and DMARC',
      'PNG, SVG, and CSS',
      'DHCP, NAT, and ICMP',
    ],
    correctIndex: 1,
    explanation:
      'SPF (authorized sending IPs), DKIM (cryptographic message signature), and DMARC (policy alignment and reporting) work together to detect and block domain spoofing.',
  },
  {
    id: 'q9',
    topic: 'Password Security',
    question:
      'Why does reusing the same password across multiple websites amplify the damage of a single phishing incident?',
    options: [
      'Browsers delete saved passwords after 30 days',
      'Attackers run credential-stuffing attacks to compromise your banking, email, and work accounts with that stolen password',
      'Password reuse slows down HTTPS encryption',
      'Websites share passwords with each other automatically',
    ],
    correctIndex: 1,
    explanation:
      'If one site is breached or phished, automated credential-stuffing tools test that email/password pair across hundreds of financial, cloud, and corporate services.',
  },
  {
    id: 'q10',
    topic: 'Suspicious URLs',
    question:
      'Why should you be cautious when an email from an unknown sender uses a URL shortener such as bit.ly or rb.gy?',
    options: [
      'Shortened URLs cannot use HTTPS encryption',
      'Shorteners conceal the true destination domain until the redirect happens',
      'Shortened URLs expire within 10 seconds',
      'Shorteners automatically install browser extensions',
    ],
    correctIndex: 1,
    explanation:
      'URL shorteners hide the real target domain behind a generic redirect service, preventing you from spotting typosquatted or malicious domains at a glance.',
  },
  {
    id: 'q11',
    topic: 'Fake Websites',
    question:
      'What is an IDN homograph attack in a domain name (often shown in raw form starting with "xn--")?',
    options: [
      'Using an IPv6 address instead of IPv4',
      'Registering visually identical characters from non-Latin alphabets (like Cyrillic "а") to impersonate a brand',
      'Adding a port number like :443 to a URL',
      'Compressing HTML pages with gzip',
    ],
    correctIndex: 1,
    explanation:
      'Internationalized Domain Names allow Unicode characters. Attackers substitute characters from Cyrillic or Greek scripts that look identical to Latin letters, encoded in Punycode as "xn--".',
  },
  {
    id: 'q12',
    topic: 'Phishing Emails',
    question:
      'You receive an email claiming your payroll direct deposit failed and asking you to sign in via an attached HTML file ("payroll_update.html"). What is the safest action?',
    options: [
      'Open the HTML attachment offline to inspect it',
      'Reply to the email asking if it is real',
      'Do not open the attachment; navigate independently to your official HR/payroll portal via a trusted bookmark or verify with HR by phone',
      'Forward the attachment to coworkers to see if they received it too',
    ],
    correctIndex: 2,
    explanation:
      'Malicious HTML attachments render fake offline login pages locally in your browser and post stolen credentials to an attacker server. Always verify through an independent, trusted channel.',
  },
  {
    id: 'q13',
    topic: 'OTP Scams',
    question:
      'You unexpectedly receive six consecutive MFA "Approve Sign-In" push notifications on your phone while you are not trying to log in. What attack is underway?',
    options: [
      'DNS cache poisoning',
      'MFA fatigue (push bombing) attack—an attacker already has your password and hopes you tap Approve out of annoyance',
      'A routine overnight OS update',
      'ARP spoofing on your mobile carrier',
    ],
    correctIndex: 1,
    explanation:
      'In MFA fatigue attacks, attackers who already hold a stolen password flood the victim with push prompts. Never approve unsolicited prompts—deny them and change your password immediately.',
  },
  {
    id: 'q14',
    topic: 'Social Engineering',
    question:
      'How does "Spear Phishing" differ from traditional mass phishing?',
    options: [
      'Spear phishing only occurs via voice phone calls',
      'Spear phishing is customized using researched details about a specific person, role, or organization',
      'Spear phishing never includes links or attachments',
      'Spear phishing only targets home routers',
    ],
    correctIndex: 1,
    explanation:
      'Unlike generic mass blasts ("Dear Customer"), spear phishing leverages LinkedIn profiles, vendor names, or colleague details to make the lure highly believable to a specific target.',
  },
  {
    id: 'q15',
    topic: 'Password Security',
    question:
      'Which authentication method provides the strongest protection against real-time phishing proxy sites (AiTM)?',
    options: [
      'SMS text message codes',
      'Security questions such as "Mother’s maiden name"',
      'FIDO2 / WebAuthn passkeys or hardware security keys bound to the exact domain origin',
      'Email-based 4-digit codes',
    ],
    correctIndex: 2,
    explanation:
      'FIDO2/WebAuthn passkeys and hardware keys cryptographically verify the browser’s true domain origin, refusing to authenticate on lookalike phishing domains.',
  },
  {
    id: 'q16',
    topic: 'Attachment Security',
    question:
      'If you accidentally clicked a suspicious link and entered your work password on a fake page, what should you do FIRST?',
    options: [
      'Clear your browser history and hope nothing happens',
      'Change your password immediately from a clean session, revoke active sessions, and notify your IT/Security team',
      'Reply to the phishing email asking them to delete your data',
      'Turn off your monitor for 24 hours',
    ],
    correctIndex: 1,
    explanation:
      'Speed matters: changing the compromised password immediately, revoking active tokens/sessions, and alerting security limits lateral movement and account takeover.',
  },
  {
    id: 'q17',
    topic: 'Email Spoofing',
    question:
      'When inspecting raw email headers, the "From" field shows support@bank.example while the "Reply-To" field is set to helpdesk@mail-verify.xyz. What happens if a victim clicks Reply?',
    options: [
      'The reply goes safely to support@bank.example',
      'The reply is routed to helpdesk@mail-verify.xyz controlled by the attacker',
      'The email server rejects the reply automatically in all email clients',
      'The Reply-To header is ignored by mail clients',
    ],
    correctIndex: 1,
    explanation:
      'Email clients send replies to the Reply-To address when present. Attackers exploit Reply-To mismatches so victim responses bypass the spoofed organization completely.',
  },
  {
    id: 'q18',
    topic: 'Email Spoofing',
    question:
      'In an email Authentication-Results header, what does "DMARC=FAIL" indicate?',
    options: [
      'The recipient’s Wi-Fi connection dropped during download',
      'Neither SPF nor DKIM aligned with the domain shown in the visible From header under the domain owner’s DMARC policy',
      'The email contains an oversized image attachment',
      'The email was encrypted using TLS 1.3',
    ],
    correctIndex: 1,
    explanation:
      'DMARC checks both authentication (SPF/DKIM pass) and domain alignment with the visible From header. A FAIL outcome means the message failed domain alignment verification.',
  },
  {
    id: 'q19',
    topic: 'Social Engineering',
    question:
      'What is "Clone Phishing"?',
    options: [
      'Creating a duplicate backup of a database',
      'Taking a previously delivered legitimate email and resending it with a replaced malicious link or attachment',
      'Scanning QR codes on public transit posters',
      'Sending identical SMS spam to sequential phone numbers',
    ],
    correctIndex: 1,
    explanation:
      'Clone phishing copies a real receipt, meeting invite, or vendor notice and claims to be an "updated" version while swapping in a malicious file or URL.',
  },
  {
    id: 'q20',
    topic: 'Fake Websites',
    question:
      'How does a password manager help defend against lookalike phishing websites?',
    options: [
      'It blocks all incoming emails on your mail server',
      'It refuses to auto-fill your saved credentials unless the browser’s actual registered domain matches the saved site',
      'It replaces HTTPS with HTTP automatically',
      'It disables JavaScript on every webpage',
    ],
    correctIndex: 1,
    explanation:
      'Because password managers match strictly against the real domain origin rather than visual page branding, failing to auto-fill on a login page is an immediate warning sign of a fake site.',
  },
  {
    id: 'q21',
    topic: 'Suspicious URLs',
    question:
      'Why do phishing links sometimes use raw IPv4 addresses (like http://203.0.113.25/login) or overly long query strings?',
    options: [
      'To improve search engine optimization',
      'To bypass basic domain blacklists or push deceptive host details off narrow mobile screens',
      'Because domain names cannot support HTTPS',
      'To reduce webpage loading bandwidth',
    ],
    correctIndex: 1,
    explanation:
      'Raw IP hosts avoid domain registration checks, while long padding strings or redirect parameters push the true destination out of view on mobile URL bars.',
  },
  {
    id: 'q22',
    topic: 'Social Engineering',
    question:
      'You receive an SMS claiming a parcel could not be delivered and asking for a $1.50 redelivery fee via a shortened link. What type of attack is this?',
    options: [
      'Whaling',
      'Smishing (SMS phishing)',
      'SQL injection',
      'ARP poisoning',
    ],
    correctIndex: 1,
    explanation:
      'Smishing delivers phishing lures over SMS/text messaging, often impersonating couriers, toll agencies, or banks with urgent small-fee payment traps.',
  },
];

export function shuffleQuestionIds(questions: QuizQuestion[] = QUIZ_QUESTIONS): string[] {
  const ids = questions.map((q) => q.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}

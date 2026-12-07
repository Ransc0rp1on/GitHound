export interface SecurityCategory {
  slug: string;
  name: string;
  emoji: string;
  description: string;
  /** GitHub search query used as the "quick search" for this category. */
  query: string;
  topics: string[];
}

/** Security-focused categories that power GitHound's discovery experience. */
export const SECURITY_CATEGORIES: SecurityCategory[] = [
  {
    slug: "web-pentesting",
    name: "Web Pentesting",
    emoji: "🌐",
    description: "Web vulnerability scanners, fuzzers and DAST tools",
    query: "web vulnerability scanner OR fuzzer security",
    topics: ["web-security", "pentesting", "vulnerability-scanner", "dast"],
  },
  {
    slug: "api-security",
    name: "API Security",
    emoji: "🔌",
    description: "API testing, fuzzing and security tooling",
    query: "API security testing",
    topics: ["api-security", "api-fuzzing", "graphql-security"],
  },
  {
    slug: "cloud-security",
    name: "Cloud Security",
    emoji: "☁️",
    description: "AWS, Azure and GCP security tools",
    query: "cloud security AWS OR Azure OR GCP",
    topics: ["cloud-security", "aws-security", "azure-security", "gcp-security"],
  },
  {
    slug: "osint",
    name: "OSINT",
    emoji: "🕵️",
    description: "Reconnaissance and open-source intelligence",
    query: "OSINT reconnaissance",
    topics: ["osint", "reconnaissance", "intelligence"],
  },
  {
    slug: "red-teaming",
    name: "Red Teaming",
    emoji: "🔴",
    description: "C2 frameworks and offensive tooling",
    query: "red team C2 command and control",
    topics: ["red-team", "c2", "adversary-emulation"],
  },
  {
    slug: "blue-teaming",
    name: "Blue Teaming",
    emoji: "🔵",
    description: "Detection, monitoring and SIEM",
    query: "detection monitoring SIEM security",
    topics: ["blue-team", "detection-engineering", "siem", "threat-hunting"],
  },
  {
    slug: "bug-bounty",
    name: "Bug Bounty",
    emoji: "💰",
    description: "Automation and recon for bug bounty",
    query: "bug bounty automation",
    topics: ["bugbounty", "bug-bounty", "automation"],
  },
  {
    slug: "malware-analysis",
    name: "Malware Analysis",
    emoji: "🦠",
    description: "Reverse engineering and malware tooling",
    query: "malware analysis reverse engineering",
    topics: ["malware-analysis", "reverse-engineering", "sandbox"],
  },
  {
    slug: "ai-security",
    name: "AI Security",
    emoji: "🤖",
    description: "LLM security and AI pentesting",
    query: "LLM security AI pentesting",
    topics: ["llm-security", "ai-security", "prompt-injection"],
  },
];

export function getCategory(slug: string): SecurityCategory | undefined {
  return SECURITY_CATEGORIES.find((c) => c.slug === slug);
}

import { NextRequest, NextResponse } from 'next/server';
import type { RoleFocus } from '@/types/likhi';

const OCCUPATION_QUERIES: Record<RoleFocus, string> = {
  BA: 'ICT business analyst',
  PM: 'ICT project manager',
  BOTH: 'ICT business analysis project management'
};

const DOMAIN_IT_SKILLS: Record<string, string[]> = {
  Banking: ['KYC & Loan Origination', 'Core Banking API Mapping', 'Payment Settlement Flows'],
  Healthcare: ['Patient Intake & EHR Flows', 'Insurance Eligibility Rules', 'Clinical UAT & Privacy Controls'],
  Retail: ['Omnichannel Checkout Flows', 'Order & Inventory Sync', 'WMS & Fulfillment Mapping'],
  Telecom: ['OSS/BSS Order-to-Activate', 'Telecom Billing & Rating Rules', 'Subscriber Provisioning Flows']
};

const FALLBACK_SKILLS: Record<RoleFocus, string[]> = {
  BA: [
    'Analyse Business Requirements',
    'Business Requirements Techniques',
    'Analyse Business Processes',
    'Create Business Process Models',
    'Propose ICT Solutions',
    'User Stories & Acceptance Criteria',
    'SQL & Data Mapping',
    'UAT Coordination'
  ],
  PM: [
    'ICT Project Management',
    'WBS & Milestone Planning',
    'RAID Log & Risk Mitigation',
    'Agile & Scrum Delivery',
    'Change Request Governance',
    'Stakeholder Communication',
    'Dependency Management',
    'UAT & Go-Live Readiness'
  ],
  BOTH: [
    'Analyse Business Requirements',
    'ICT Project Management',
    'Create Business Process Models',
    'RAID & Change Control',
    'Agile Backlog & Sprint Planning',
    'Propose ICT Solutions',
    'UAT & Go-Live Readiness',
    'Executive Status Reporting'
  ]
};

function toTitleCase(input: string): string {
  return input
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\bIct\b/g, 'ICT')
    .replace(/\bBpmn\b/g, 'BPMN')
    .replace(/\bUat\b/g, 'UAT')
    .replace(/\bApi\b/g, 'API');
}

function getDomainSkills(domain: string): string[] {
  const d = domain.toLowerCase();
  if (d.includes('bank') || d.includes('fin')) return DOMAIN_IT_SKILLS.Banking;
  if (d.includes('health') || d.includes('med')) return DOMAIN_IT_SKILLS.Healthcare;
  if (d.includes('retail') || d.includes('comm')) return DOMAIN_IT_SKILLS.Retail;
  if (d.includes('tele')) return DOMAIN_IT_SKILLS.Telecom;
  return [];
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const rawRole = (searchParams.get('role') || 'BA').toUpperCase();
  const role: RoleFocus = rawRole === 'PM' || rawRole === 'BOTH' ? rawRole : 'BA';
  const domain = (searchParams.get('domain') || '').trim();
  const q = (searchParams.get('q') || '').trim();

  const domainSkills = domain && domain !== 'CUSTOM' ? getDomainSkills(domain) : [];

  try {
    // Query ESCO by exact ICT occupation so hardware/unrelated skills never pollute results
    const occSearchUrl = `https://ec.europa.eu/esco/api/search?type=occupation&language=en&limit=2&text=${encodeURIComponent(
      OCCUPATION_QUERIES[role]
    )}`;
    const searchRes = await fetch(occSearchUrl, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(2500),
      cache: 'no-store'
    });

    if (searchRes.ok) {
      const searchData = (await searchRes.json()) as {
        _embedded?: { results?: Array<{ _links?: { self?: { href?: string } } }> };
      };
      const occHref = searchData._embedded?.results?.[0]?._links?.self?.href;

      if (occHref) {
        const occRes = await fetch(occHref, {
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(2500),
          cache: 'no-store'
        });

        if (occRes.ok) {
          const occData = (await occRes.json()) as {
            _links?: {
              hasEssentialSkill?: Array<{ title?: string }>;
              hasOptionalSkill?: Array<{ title?: string }>;
            };
          };
          const rawSkills = [
            ...(occData._links?.hasEssentialSkill || []),
            ...(occData._links?.hasOptionalSkill || [])
          ]
            .map((item) => (item.title ? toTitleCase(item.title) : ''))
            .filter((t) => t.length >= 3 && t.length <= 50);

          const combined = Array.from(new Set([...domainSkills, ...rawSkills]));
          const filtered = q
            ? combined.filter((s) => s.toLowerCase().includes(q.toLowerCase()))
            : combined;

          const finalSkills = (filtered.length > 0 ? filtered : combined).slice(0, 8);
          if (finalSkills.length > 0) {
            return NextResponse.json({
              skills: finalSkills,
              source: 'online-esco',
              role,
              domain
            });
          }
        }
      }
    }
  } catch {
    // Graceful fallback if offline or ESCO times out
  }

  const fallbackPool = Array.from(new Set([...domainSkills, ...FALLBACK_SKILLS[role]]));
  const filteredFallback = q
    ? fallbackPool.filter((s) => s.toLowerCase().includes(q.toLowerCase()))
    : fallbackPool;

  return NextResponse.json({
    skills: (filteredFallback.length > 0 ? filteredFallback : fallbackPool).slice(0, 8),
    source: 'offline-fallback',
    role,
    domain
  });
}

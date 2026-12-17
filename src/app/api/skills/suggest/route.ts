import { NextRequest, NextResponse } from 'next/server';
import type { RoleFocus } from '@/types/likhi';

const ROLE_QUERIES: Record<RoleFocus, string> = {
  BA: 'business analyst requirements',
  PM: 'project management agile risk',
  BOTH: 'business analysis project management'
};

const FALLBACK_SKILLS: Record<RoleFocus, string[]> = {
  BA: [
    'Requirements Elicitation',
    'Stakeholder Interviews',
    'Real-Time Use Cases',
    'BRD & FRD Authoring',
    'User Stories & Acceptance Criteria',
    'BPMN Process Mapping',
    'Gap Analysis',
    'SQL & Data Mapping',
    'API & Integration Specs',
    'UAT Coordination'
  ],
  PM: [
    'Project Scope Management',
    'WBS & Milestone Planning',
    'RAID Log & Risk Mitigation',
    'Agile & Scrum Delivery',
    'Change Request Governance',
    'Stakeholder Communication',
    'Budget & Resource Tracking',
    'Dependency Management',
    'UAT & Release Readiness',
    'Steering Committee Reporting'
  ],
  BOTH: [
    'Requirements Elicitation',
    'Project Scope & WBS Planning',
    'Real-Time Use Cases & FRDs',
    'RAID & Change Control',
    'BPMN Process & Gap Analysis',
    'Agile Backlog & Sprint Planning',
    'API & NFR Trade-Offs',
    'UAT & Go-Live Readiness',
    'Executive Status Reporting',
    'Cross-Functional Alignment'
  ]
};

function toTitleCase(input: string): string {
  return input
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const rawRole = (searchParams.get('role') || 'BA').toUpperCase();
  const role: RoleFocus = rawRole === 'PM' || rawRole === 'BOTH' ? rawRole : 'BA';
  const domain = (searchParams.get('domain') || '').trim();
  const q = (searchParams.get('q') || '').trim();

  const searchText = [q || ROLE_QUERIES[role], domain && domain !== 'CUSTOM' ? domain.split('/')[0].trim() : '']
    .filter(Boolean)
    .join(' ');

  try {
    const escoUrl = `https://ec.europa.eu/esco/api/search?type=skill&language=en&limit=14&text=${encodeURIComponent(
      searchText
    )}`;
    const res = await fetch(escoUrl, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(2500),
      cache: 'no-store'
    });

    if (res.ok) {
      const data = (await res.json()) as {
        _embedded?: { results?: Array<{ title?: string }> };
      };
      const onlineSkills = (data._embedded?.results || [])
        .map((item) => (item.title ? toTitleCase(item.title) : ''))
        .filter((title) => title.length >= 3 && title.length <= 55);

      const uniqueOnline = Array.from(new Set(onlineSkills)).slice(0, 12);
      if (uniqueOnline.length > 0) {
        return NextResponse.json({
          skills: uniqueOnline,
          source: 'online-esco',
          role,
          query: searchText
        });
      }
    }
  } catch {
    // Graceful fallback if offline or ESCO times out
  }

  const fallback = FALLBACK_SKILLS[role].filter((s) =>
    q ? s.toLowerCase().includes(q.toLowerCase()) : true
  );

  return NextResponse.json({
    skills: fallback.length > 0 ? fallback : FALLBACK_SKILLS[role],
    source: 'offline-fallback',
    role,
    query: searchText
  });
}

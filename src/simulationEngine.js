/**
 * Stateful multi-agent simulation engine for LIKHI.
 * Produces realistic multi-channel workplace dialogue with productive
 * disagreement, cross-agent alignment, Socratic hints, and 80% checkpoint scoring.
 */

const {
  getScenarioForDomain,
  getTeamRoster,
  getAssignedTooling,
  getMilestones
} = require('./scenarios');

function nowTime() {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function createInitialArtifacts(scenario, roleFocus) {
  return {
    useCases: [
      {
        id: 'UC-001',
        title: `${scenario.projectTitle} — Core Flow`,
        version: 'v0.1',
        status: 'Draft',
        author: roleFocus === 'PM' ? 'Kavya Verma (Lead BA)' : 'You',
        actor: 'Primary End User / Operations Specialist',
        trigger: 'User initiates primary workflow request',
        preconditions: 'Authenticated session; master data active',
        mainFlow: '1. User submits request.\n2. System validates mandatory fields.\n3. System persists transaction and confirms.',
        alternateFlow: 'AF-1: Partial save as draft if optional docs are pending.',
        exceptionFlow: 'EF-1: Core API timeout (>5s) -> queue for retry & notify user.',
        nfrs: 'P95 latency < 2s; full audit trail logged.',
        changeNote: 'Initial draft seeded from kick-off.'
      }
    ],
    userStories: [
      {
        id: 'US-001',
        epic: 'Core Workflow',
        priority: 'Must',
        points: 5,
        version: 'v0.1',
        status: 'To Do',
        narrative: 'As an operations user, I want real-time validation on submission so that invalid requests are caught before downstream processing.',
        acceptanceCriteria: 'Given valid input, When submitted, Then system returns confirmation ID within 2s.\nGiven missing mandatory field, When submitted, Then inline error highlights field without data loss.'
      }
    ],
    raidLog: [
      {
        id: 'R-01',
        type: 'Risk',
        description: scenario.initialTension,
        impact: 'High',
        likelihood: 'High',
        mitigation: 'Pending architectural spike & MoSCoW scope alignment.',
        owner: roleFocus === 'BA' ? 'Rohan Deshmukh (PM)' : 'You',
        status: 'Open'
      },
      {
        id: 'D-01',
        type: 'Dependency',
        description: 'Downstream legacy/external API sandbox access required before Sprint 2 integration testing.',
        impact: 'High',
        likelihood: 'Medium',
        mitigation: 'Escalate sandbox credentials in Kick-Off MoM.',
        owner: 'Arjun Mehta (Solution Architect)',
        status: 'Pending'
      }
    ],
    changeRequests: [],
    moms: [
      {
        id: 'MOM-001',
        version: 'v0.1',
        title: 'Project Kick-Off & Scope Alignment',
        attendees: `${scenario.stakeholder.name}, Arjun Mehta, Priya Iyer, ${roleFocus === 'BA' ? 'Rohan Deshmukh' : 'Siddharth Kapoor'}, You`,
        decisions: 'DEC-01: Delivery model locked to ' + scenario.deliveryModel + '.',
        actions: 'ACT-01: Validate API latency constraints and MoSCoW Must-Haves (Owner: You, Due: End of Milestone 1).'
      }
    ],
    rtm: [
      {
        reqId: 'REQ-001',
        brdRef: 'BRD-1.1',
        useCaseId: 'UC-001',
        storyId: 'US-001',
        priority: 'Must',
        testCaseId: 'TC-001 (Pending QA)',
        crRef: '—',
        status: 'Draft'
      }
    ]
  };
}

function createInitialSession({ domain, roleFocus, targetSkills, experienceLevel, interviewerScale }) {
  const scenario = getScenarioForDomain(domain);
  const team = getTeamRoster(roleFocus, scenario);
  const tooling = getAssignedTooling(roleFocus);
  const milestones = getMilestones(roleFocus, experienceLevel);
  const pmOrDm = roleFocus === 'BA' ? 'Rohan Deshmukh (PM)' : 'Siddharth Kapoor (Delivery Manager)';

  const messages = [
    {
      id: 'msg-1',
      channel: 'live-meet',
      speaker: `Live Meet — Client Stakeholder (${scenario.stakeholder.name}, ${scenario.stakeholder.title}) | ${pmOrDm}`,
      time: nowTime(),
      text:
        experienceLevel === 'Interview-Focused'
          ? `Welcome to the ${domain} ${roleFocus} interview panel (${interviewerScale || 'Standard'}). Let's skip small talk and dive straight in: Tell me about a time you had to push back on a senior stakeholder's timeline or scope demand when technical constraints didn't support it. What happened, and how did you document the trade-off?`
          : `Alright everyone, thanks for joining the ${scenario.clientName} kick-off. Let's be direct: we need "${scenario.projectTitle}" live for ${scenario.region} within our target window. My ops team is drowning in manual handoffs, so I expect full automation in Phase 1—no stripped-down MVP that leaves my team doing double entry.`
    },
    {
      id: 'msg-2',
      channel: 'proj-delivery',
      speaker: 'Team Chat (#proj-delivery) — Arjun Mehta (Solution Architect)',
      time: nowTime(),
      text: `Flagging this early before we promise anything in the MoM: ${scenario.initialTension} If we don't nail down exception flows and async fallback rules right now, Phase 1 will blow past the release date.`
    },
    {
      id: 'msg-3',
      channel: 'email-inbox',
      speaker: 'Email — Priya Iyer (QA / UAT Lead)',
      time: nowTime(),
      text: `Subject: Kick-Off Risk — Unclear Acceptance Criteria & Edge Cases\n\nHi team,\nI've reviewed the preliminary brief for ${scenario.clientName}. Right now there are zero documented exception flows or NFR thresholds. I cannot sign off on UAT entry unless every Must-Have requirement has testable Given/When/Then criteria and an RTM mapping.\n\nRegards,\nPriya`
    },
    {
      id: 'msg-4',
      channel: 'mom-decisions',
      speaker: 'MoM / Decision Log — Project & Delivery Governance',
      time: nowTime(),
      text: `MOM-001 (v0.1 Draft) initialized. Assumed Delivery Model: ${scenario.deliveryModel}. Rationale: ${scenario.deliveryRationale} Open Action: Capture stakeholder constraints, resolve Architect vs. Client tension, and baseline Milestone 1 artifacts.`
    },
    {
      id: 'msg-5',
      channel: 'mentor-coaching',
      speaker: roleFocus === 'PM' ? 'Siddharth Kapoor (Delivery Manager) — Coaching' : 'Nandini Rao (Senior BA Mentor) — Coaching Debrief',
      time: nowTime(),
      text: `Welcome to Milestone 1 (${milestones[0].title}). Notice the tension already: ${scenario.stakeholder.name} wants everything fast, Arjun is pushing back on integration reality, and Priya is demanding testable criteria. Before you reply in #live-meet or update an artifact, ask yourself: what 2–3 clarifying questions will expose the real Must-Haves vs. Phase 2 Nice-to-Haves (MoSCoW)?`
    }
  ];

  return {
    id: `likhi-${Date.now()}`,
    createdAt: new Date().toISOString(),
    config: {
      domain,
      roleFocus,
      targetSkills,
      experienceLevel,
      interviewerScale: interviewerScale || null
    },
    scenario,
    team,
    tooling,
    milestones,
    currentMilestoneIndex: 0,
    checkpointHistory: [],
    artifacts: createInitialArtifacts(scenario, roleFocus),
    messages
  };
}

function generateAgentReplies(session, channel, userText) {
  const lower = userText.toLowerCase();
  const { scenario, config } = session;
  const replies = [];
  const pmOrDm = config.roleFocus === 'BA' ? 'Rohan Deshmukh (PM)' : 'Siddharth Kapoor (Delivery Manager)';

  if (channel === 'interview-panel' || config.experienceLevel === 'Interview-Focused') {
    const hasMetrics = /\d+|%|week|day|sla|latency/.test(lower);
    const hasFramework = /moscow|babok|pmbok|raid|use case|star|trade-off|exception|uat/.test(lower);
    replies.push({
      id: `msg-${Date.now()}-1`,
      channel: 'interview-panel',
      speaker: 'Interview Panel — Lead Assessor',
      time: nowTime(),
      text: hasMetrics && hasFramework
        ? `Good structure—you grounded your answer in concrete trade-offs and measurable impact. Follow-up: What if the client sponsor still refused your recommendation 48 hours before UAT sign-off? How would you escalate without burning the relationship?`
        : `That's a bit high-level. In a real ${config.experienceLevel} ${config.roleFocus} interview, the panel wants specifics: what exact artifact or metric did you use to resolve the conflict (e.g., MoSCoW matrix, RAID escalation, or exception-flow sign-off), and what was the measurable outcome?`
    });
    return replies;
  }

  if (channel === 'live-meet') {
    const asksQuestions = userText.includes('?');
    const mentionsMoscowOrScope = /moscow|phase 2|mvp|must|priority|trade-off|scope|cr|change request/.test(lower);

    replies.push({
      id: `msg-${Date.now()}-1`,
      channel: 'live-meet',
      speaker: `Live Meet — Client Stakeholder (${scenario.stakeholder.name})`,
      time: nowTime(),
      text: asksQuestions
        ? `Fair questions. Look, if I have to prioritize, day-one must-have is eliminating manual re-entry for our core 80% standard cases. Complex edge cases—like multi-party overrides—can have a manual fallback queue in Phase 1 *if* you guarantee they're logged and visible to ops supervisors.`
        : `Hold on—you're moving too fast to a solution without confirming our operational exceptions. Who handles a failed verification at 6 PM on a Friday? My team can't just stare at a generic error screen.`
    });

    replies.push({
      id: `msg-${Date.now()}-2`,
      channel: 'proj-delivery',
      speaker: 'Team Chat (#proj-delivery) — Arjun Mehta (Solution Architect)',
      time: nowTime(),
      text: mentionsMoscowOrScope
        ? `Thank you—routing complex overrides to an async supervisor queue in Phase 1 actually makes the API integration feasible within the window. I'll draft the sequence diagram once you log the exception flow in UC-001 (v0.2).`
        : `Just a heads-up in chat: if we don't explicitly split standard vs. exception flows in the spec right now, my team will end up building synchronous retries that will time out under load.`
    });
  } else if (channel === 'proj-delivery') {
    replies.push({
      id: `msg-${Date.now()}-1`,
      channel: 'proj-delivery',
      speaker: `Team Chat (#proj-delivery) — ${pmOrDm}`,
      time: nowTime(),
      text: `Aligned on the technical constraint. Make sure any scope adjustment or dependency is reflected in the RAID log and MoM (MOM-001) so we don't have silent scope creep before Sprint 1 locks.`
    });
  } else if (channel === 'email-inbox') {
    replies.push({
      id: `msg-${Date.now()}-1`,
      channel: 'email-inbox',
      speaker: 'Email — Priya Iyer (QA / UAT Lead)',
      time: nowTime(),
      text: `Thanks for the update. Please ensure the RTM links every Must-Have requirement to a Use Case ID, User Story ID, and Test Case ID—and bump the document version to v0.2 once you've added the exception scenarios.`
    });
  } else if (channel === 'steering-committee') {
    replies.push({
      id: `msg-${Date.now()}-1`,
      channel: 'steering-committee',
      speaker: `Steering Committee Review — ${scenario.sponsor.name} (${scenario.sponsor.title})`,
      time: nowTime(),
      text: `We appreciate transparency over surprises. Give me a clear RAG status, top 2 RAID items with owners, and the exact trade-off options (MoSCoW or timeline) so we can sign off today.`
    });
  } else {
    replies.push({
      id: `msg-${Date.now()}-1`,
      channel: 'mentor-coaching',
      speaker: config.roleFocus === 'PM' ? 'Siddharth Kapoor (Delivery Manager)' : 'Nandini Rao (Senior BA Mentor)',
      time: nowTime(),
      text: `Good thinking. Now translate that into concrete, versioned evidence in the right-hand Workbench (Use Case, RAID, MoM, or RTM) and run the **80% Milestone Checkpoint** when you're ready.`
    });
  }

  return replies;
}

function evaluateMilestoneCheckpoint(session) {
  const milestone = session.milestones[session.currentMilestoneIndex];
  const userMessages = session.messages.filter((m) => m.isUser);
  const combinedText = userMessages.map((m) => m.text.toLowerCase()).join(' ');

  let score = 35; // baseline for active participation
  const strengths = [];
  const gaps = [];

  // 1. Communication & Elicitation rigor (up to 20 pts)
  if (userMessages.length >= 2) {
    score += 10;
    strengths.push('Engaged across team channels to clarify requirements/constraints.');
  } else {
    gaps.push('Engage more deeply with stakeholders/team in Live Meet or Team Chat before submitting.');
  }
  if (combinedText.includes('?')) {
    score += 10;
    strengths.push('Used clarifying discovery questions instead of assuming defaults.');
  } else {
    gaps.push('Ask targeted Socratic/discovery questions to uncover hidden constraints and edge cases.');
  }

  // 2. Framework & Trade-off terminology (up to 15 pts)
  if (/moscow|must|should|could|won't|exception|nfr|latency|sla|raid|risk|dependency|cr|change request|uat|acceptance/.test(combinedText)) {
    score += 15;
    strengths.push('Applied established BA/PM concepts (MoSCoW, NFRs, RAID, exception handling, or UAT).');
  } else {
    gaps.push('Explicitly reference framework trade-offs (e.g., MoSCoW priority, NFRs, RAID, or CR impact).');
  }

  // 3. Artifact Versioning & Completeness (up to 30 pts)
  const { useCases, raidLog, moms, rtm } = session.artifacts;
  const hasUpdatedVersion = useCases.some((u) => u.version !== 'v0.1') || moms.some((m) => m.version !== 'v0.1');
  if (hasUpdatedVersion) {
    score += 15;
    strengths.push('Maintained explicit document version control (bumped beyond v0.1).');
  } else {
    gaps.push('Update at least one core artifact (Use Case or MoM) and bump its version (e.g., v0.1 -> v0.2 or v1.0).');
  }

  const hasDetailedRtmOrRaid = rtm.length >= 2 || raidLog.length >= 3 || useCases.length >= 2;
  if (hasDetailedRtmOrRaid) {
    score += 15;
    strengths.push('Expanded traceability/controls (RTM, RAID, or additional Use Cases).');
  } else {
    gaps.push('Add traceability or control entries (e.g., a new RTM row, RAID item, or Use Case) in the Workbench.');
  }

  score = Math.min(100, score);
  const passed = score >= milestone.passBar;

  const feedbackMsg = {
    id: `msg-${Date.now()}-eval`,
    channel: 'mentor-coaching',
    speaker: session.config.roleFocus === 'PM'
      ? 'Siddharth Kapoor (Delivery Manager) — Checkpoint Review'
      : 'Nandini Rao (Senior BA Mentor) — Checkpoint Review',
    time: nowTime(),
    text: passed
      ? `**Checkpoint PASSED (${score}% / 80% bar)** for **${milestone.title}**!\n\nStrengths:\n- ${strengths.join('\n- ')}\n\nAdvancing you to the next milestone.`
      : `**Checkpoint NOT PASSED (${score}% / 80% required)** for **${milestone.title}**.\n\nSpecific Gaps to Fix:\n- ${gaps.join('\n- ')}\n\n**Mentor Model:** In a real delivery, start by asking the stakeholder to separate Day-1 Must-Haves from Phase 2 items (MoSCoW), log the decision in MOM-001 (bump to v0.2), and add the corresponding exception flow or RAID/RTM row before submitting. Address the gaps above and retry!`
  };

  session.messages.push(feedbackMsg);
  session.checkpointHistory.push({
    milestoneId: milestone.id,
    title: milestone.title,
    score,
    passed,
    gaps,
    timestamp: new Date().toISOString()
  });

  if (passed && session.currentMilestoneIndex < session.milestones.length - 1) {
    session.currentMilestoneIndex += 1;
    const next = session.milestones[session.currentMilestoneIndex];
    session.messages.push({
      id: `msg-${Date.now()}-next`,
      channel: 'live-meet',
      speaker: `Live Meet — Team Sync (${next.id}: ${next.title})`,
      time: nowTime(),
      text: `Moving into **${next.id}: ${next.title}**. Objective: ${next.objective}`
    });
  }

  return { score, passed, strengths, gaps, milestone };
}

module.exports = {
  createInitialSession,
  generateAgentReplies,
  evaluateMilestoneCheckpoint
};

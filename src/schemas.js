/**
 * Shared JSON Schemas for LIKHI Session State, Artifact Version Control,
 * MoM, RAID/CR, and Milestone Rubric.
 */

const ARTIFACT_VERSION_SCHEMA = {
  versionPattern: /^v\d+\.\d+$/,
  statuses: ['Draft', 'In Review', 'Baselined', 'Updated Post-CR'],
  createVersionEntry({ version, status, author, changeSummary }) {
    return {
      version: version || 'v0.1',
      status: status || 'Draft',
      author: author || 'You',
      changeSummary: changeSummary || 'Initial draft',
      timestamp: new Date().toISOString()
    };
  }
};

const MILESTONE_RUBRIC_SCHEMA = {
  passBar: 80,
  criteria: [
    { id: 'elicitation', label: 'Stakeholder Elicitation & Discovery', maxPoints: 25 },
    { id: 'frameworks', label: 'Framework Rigor (BABOK/PMBOK/MoSCoW/NFRs)', maxPoints: 25 },
    { id: 'versionControl', label: 'Artifact Versioning & Scope/CR Hygiene', maxPoints: 25 },
    { id: 'traceability', label: 'Traceability & Controls (RTM / RAID / UAT)', maxPoints: 25 }
  ]
};

module.exports = {
  ARTIFACT_VERSION_SCHEMA,
  MILESTONE_RUBRIC_SCHEMA
};

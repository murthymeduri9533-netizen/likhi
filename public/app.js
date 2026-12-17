let state = {
  meta: null,
  selectedRole: '',
  session: null,
  activeChannel: 'live-meet',
  activeTab: 'useCases'
};

const CHANNEL_LABELS = {
  'live-meet': '# live-meet',
  'proj-delivery': '# proj-delivery',
  'email-inbox': 'Email Inbox',
  'mom-decisions': 'MoM & Decisions',
  'steering-committee': 'Steering Committee',
  'mentor-coaching': 'Mentor Coaching',
  'interview-panel': 'Interview Panel'
};

async function init() {
  const res = await fetch('/api/meta');
  state.meta = await res.json();
  renderOnboardingMeta();
  bindOnboardingEvents();
  bindWorkspaceEvents();
}

function renderOnboardingMeta() {
  const roleCards = document.getElementById('role-cards');
  roleCards.innerHTML = state.meta.roles
    .map(
      (r) => `
      <div class="role-card" data-role="${r.id}">
        <h4>${r.title}</h4>
        <p>${r.summary}</p>
        <div class="team-note">${r.teamNote}</div>
      </div>`
    )
    .join('');

  const expSelect = document.getElementById('exp-select');
  state.meta.experienceLevels.forEach((lvl) => {
    const opt = document.createElement('option');
    opt.value = lvl.id;
    opt.textContent = lvl.id;
    expSelect.appendChild(opt);
  });
}

function bindOnboardingEvents() {
  const domainSelect = document.getElementById('domain-select');
  const domainCustom = document.getElementById('domain-custom');
  domainSelect.addEventListener('change', () => {
    domainCustom.classList.toggle('hidden', domainSelect.value !== 'CUSTOM');
  });

  document.getElementById('role-cards').addEventListener('click', (e) => {
    const card = e.target.closest('.role-card');
    if (!card) return;
    state.selectedRole = card.dataset.role;
    document.querySelectorAll('.role-card').forEach((c) => c.classList.remove('selected'));
    card.classList.add('selected');
  });

  document.getElementById('skill-chips').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    const input = document.getElementById('skills-input');
    const val = chip.dataset.skill;
    input.value = input.value ? `${input.value}, ${val}` : val;
  });

  document.getElementById('exp-select').addEventListener('change', (e) => {
    const found = state.meta.experienceLevels.find((x) => x.id === e.target.value);
    document.getElementById('exp-desc').textContent = found ? found.description : '';
  });

  document.getElementById('onboarding-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errBox = document.getElementById('onboarding-error');
    errBox.classList.add('hidden');

    const domain =
      domainSelect.value === 'CUSTOM' ? domainCustom.value.trim() : domainSelect.value;
    const payload = {
      domain,
      roleFocus: state.selectedRole,
      targetSkills: document.getElementById('skills-input').value.trim(),
      experienceLevel: document.getElementById('exp-select').value
    };

    const res = await fetch('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      errBox.textContent = data.error;
      errBox.classList.remove('hidden');
      return;
    }

    state.session = data;
    if (data.config.experienceLevel === 'Interview-Focused') {
      state.activeChannel = 'interview-panel';
    }
    document.getElementById('onboarding-view').classList.add('hidden');
    document.getElementById('workspace-view').classList.remove('hidden');
    renderWorkspace();
  });
}

function bindWorkspaceEvents() {
  document.getElementById('channel-list').addEventListener('click', (e) => {
    const btn = e.target.closest('.channel-btn');
    if (!btn) return;
    state.activeChannel = btn.dataset.channel;
    document.querySelectorAll('.channel-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderFeed();
  });

  document.getElementById('artifact-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    state.activeTab = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderArtifacts();
  });

  document.getElementById('composer-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('composer-input');
    const text = input.value.trim();
    if (!text || !state.session) return;
    input.value = '';

    const res = await fetch(`/api/sessions/${state.session.id}/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel: state.activeChannel, text })
    });
    const data = await res.json();
    if (res.ok) {
      state.session = data.session;
      renderFeed();
    }
  });

  document.getElementById('hint-btn').addEventListener('click', () => {
    state.activeChannel = 'mentor-coaching';
    document.querySelectorAll('.channel-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.channel === 'mentor-coaching');
    });
    renderFeed();
  });

  document.getElementById('checkpoint-btn').addEventListener('click', async () => {
    if (!state.session) return;
    const res = await fetch(`/api/sessions/${state.session.id}/checkpoint`, { method: 'POST' });
    const data = await res.json();
    if (res.ok) {
      state.session = data.session;
      state.activeChannel = 'mentor-coaching';
      document.querySelectorAll('.channel-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.channel === 'mentor-coaching');
      });
      renderWorkspace();
    }
  });
}

function renderWorkspace() {
  const s = state.session;
  document.getElementById('role-pill').textContent = s.config.roleFocus;
  document.getElementById('scenario-title').textContent = `${s.scenario.clientName} — ${s.scenario.projectTitle}`;
  document.getElementById('delivery-model-badge').textContent = s.scenario.deliveryModel;

  document.getElementById('tooling-list').innerHTML = s.tooling
    .map((t) => `<li><strong>${t.tool}</strong><span>${t.purpose}</span></li>`)
    .join('');

  document.getElementById('team-list').innerHTML = s.team
    .map((m) => `<li><strong>${m.name}</strong><span>${m.role}</span></li>`)
    .join('');

  renderFeed();
  renderArtifacts();
}

function renderFeed() {
  const s = state.session;
  const label = CHANNEL_LABELS[state.activeChannel] || state.activeChannel;
  document.getElementById('active-channel-title').textContent = label;
  document.getElementById('composer-channel-label').textContent = label;

  const ms = s.milestones[s.currentMilestoneIndex];
  document.getElementById('milestone-banner').textContent =
    `Milestone ${ms.id}: ${ms.title} (Pass Bar: ${ms.passBar}%)`;

  const msgs = s.messages.filter((m) => m.channel === state.activeChannel);
  const feed = document.getElementById('message-feed');
  feed.innerHTML = msgs.length
    ? msgs
        .map(
          (m) => `
      <div class="msg-card ${m.isUser ? 'user-msg' : ''}">
        <div class="msg-meta">
          <span class="msg-speaker">${m.speaker}</span>
          <span class="msg-time">${m.time}</span>
        </div>
        <div class="msg-body">${m.text}</div>
      </div>`
        )
        .join('')
    : `<p class="muted-note">No messages in ${label} yet. Start the conversation below.</p>`;
  feed.scrollTop = feed.scrollHeight;
}

function renderArtifacts() {
  const s = state.session;
  const container = document.getElementById('artifact-content');
  const tab = state.activeTab;
  const items = s.artifacts[tab] || [];

  const cardsHtml = items
    .map((item) => {
      const id = item.id || item.reqId;
      const ver = item.version ? `<span class="ver-badge">${item.version}</span>` : '';
      const summary =
        item.title || item.narrative || item.description || `${item.brdRef} -> ${item.useCaseId} -> ${item.storyId}`;
      const extra = item.exceptionFlow || item.mitigation || item.decisions || item.testCaseId || item.impact || '';
      return `
        <div class="artifact-card">
          <div class="artifact-card-head">
            <strong>${id}</strong>
            ${ver}
          </div>
          <div>${summary}</div>
          ${extra ? `<p class="muted-note">${extra}</p>` : ''}
        </div>`;
    })
    .join('');

  container.innerHTML = `
    ${cardsHtml || '<p class="muted-note">No entries yet.</p>'}
    <form id="artifact-add-form" class="artifact-form">
      <strong>Add / Bump Version (${tab})</strong>
      <input id="art-id" type="text" placeholder="ID (e.g., UC-001 to update, or UC-002 to add)" required />
      <input id="art-ver" type="text" placeholder="Version (e.g., v0.2, v1.0, v1.1)" value="v0.2" />
      <textarea id="art-desc" rows="2" placeholder="Description / Flows / Decision / RTM mapping" required></textarea>
      <button type="submit" class="btn-primary">Save Artifact</button>
    </form>
  `;

  document.getElementById('artifact-add-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('art-id').value.trim();
    const version = document.getElementById('art-ver').value.trim() || 'v0.2';
    const desc = document.getElementById('art-desc').value.trim();

    let item = { id, version, title: desc, description: desc, narrative: desc, decisions: desc };
    if (tab === 'rtm') {
      item = {
        reqId: id,
        brdRef: 'BRD-1.2',
        useCaseId: 'UC-001',
        storyId: 'US-001',
        priority: 'Must',
        testCaseId: desc,
        crRef: '—',
        status: 'Reviewed'
      };
    }

    const res = await fetch(`/api/sessions/${state.session.id}/artifacts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: tab, item })
    });
    const data = await res.json();
    if (res.ok) {
      state.session.artifacts = data.artifacts;
      renderArtifacts();
    }
  });
}

init();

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
  'mentor-coaching': 'Mentor & Checkpoint',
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

  document.getElementById('exp-select').addEventListener('change', (e) => {
    const val = e.target.value;
    const found = state.meta.experienceLevels.find((x) => x.id === val);
    document.getElementById('exp-desc').textContent = found ? found.description : '';
    document.getElementById('interview-scale-box').classList.toggle('hidden', val !== 'Interview-Focused');
  });

  document.getElementById('onboarding-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errBox = document.getElementById('onboarding-error');
    errBox.classList.add('hidden');

    const domain =
      domainSelect.value === 'CUSTOM' ? domainCustom.value.trim() : domainSelect.value;
    const checkedSkills = Array.from(
      document.querySelectorAll('#skill-checkboxes input[type="checkbox"]:checked')
    ).map((cb) => cb.value);
    const customSkills = document.getElementById('skills-input').value.trim();
    if (customSkills) checkedSkills.push(customSkills);

    const expLevel = document.getElementById('exp-select').value;
    const scaleRadio = document.querySelector('input[name="interviewScale"]:checked');

    const payload = {
      domain,
      roleFocus: state.selectedRole,
      targetSkills: checkedSkills.join(', '),
      experienceLevel: expLevel,
      interviewerScale: scaleRadio ? scaleRadio.value : null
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
      if (document.getElementById('tts-auto-toggle').checked && window.LikhiTTS) {
        const meetReply = (data.replies || []).find((r) => r.channel === 'live-meet');
        if (meetReply) window.LikhiTTS.speak(meetReply.text, meetReply.personaId);
      }
    }
  });

  document.getElementById('tts-stop-btn').addEventListener('click', () => {
    if (window.LikhiTTS) window.LikhiTTS.stop();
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

  const latest = s.checkpointHistory[s.checkpointHistory.length - 1];
  const bar = document.getElementById('checkpoint-bar');
  const lbl = document.getElementById('checkpoint-label');
  if (latest) {
    bar.style.width = `${latest.score}%`;
    bar.style.background = latest.passed ? 'var(--accent)' : 'var(--warn)';
    lbl.textContent = `Latest: ${latest.score}% (${latest.passed ? 'PASSED' : 'Retry needed — 80% bar'})`;
  } else {
    bar.style.width = '0%';
    lbl.textContent = 'Latest Score: Not evaluated (80% required)';
  }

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
          <span class="msg-speaker">${m.speaker}
            ${!m.isUser ? `<button type="button" class="speak-btn" data-msg-id="${m.id}">Speak</button>` : ''}
          </span>
          <span class="msg-time">${m.time}</span>
        </div>
        <div class="msg-body">${m.text}</div>
      </div>`
        )
        .join('')
    : `<p class="muted-note">No messages in ${label} yet. Start the conversation below.</p>`;

  feed.querySelectorAll('.speak-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const msg = msgs.find((m) => m.id === btn.dataset.msgId);
      if (msg && window.LikhiTTS) window.LikhiTTS.speak(msg.text, msg.personaId);
    });
  });

  feed.scrollTop = feed.scrollHeight;
}

function renderArtifacts() {
  const s = state.session;
  const container = document.getElementById('artifact-content');
  const tab = state.activeTab;

  if (tab === 'processFlow') {
    const flow = s.artifacts.processFlow;
    container.innerHTML = `
      <div class="artifact-card">
        <strong>${flow.title}</strong>
        <div style="margin-top:8px">
          ${flow.nodes
            .map(
              (n) => `
            <div class="flow-node ${n.type}">
              <strong>Step ${n.step} (${n.lane})</strong>
              <div>${n.label}</div>
            </div>`
            )
            .join('')}
        </div>
      </div>`;
    return;
  }

  if (tab === 'userStories') {
    const stories = s.artifacts.userStories || [];
    const cols = ['To Do', 'In Progress', 'In Review', 'Done'];
    container.innerHTML = `
      <div class="kanban-grid">
        ${cols
          .map((col) => {
            const items = stories.filter((st) => (st.status || 'To Do') === col);
            return `
              <div class="kanban-col">
                <h4>${col} (${items.length})</h4>
                ${items
                  .map(
                    (st) => `
                  <div class="artifact-card">
                    <div class="artifact-card-head"><strong>${st.id}</strong><span class="ver-badge">${st.version || 'v0.1'}</span></div>
                    <div>${st.narrative}</div>
                  </div>`
                  )
                  .join('') || '<span class="muted-note">Empty</span>'}
              </div>`;
          })
          .join('')}
      </div>
      ${renderArtifactForm(tab)}`;
    bindArtifactForm(tab);
    return;
  }

  const items = s.artifacts[tab] || [];
  const cardsHtml = items
    .map((item) => {
      const id = item.id || item.reqId || item.deliverable;
      const ver = item.version ? `<span class="ver-badge">${item.version}</span>` : '';
      const summary =
        item.title ||
        item.description ||
        (item.brdRef ? `${item.brdRef} -> ${item.useCaseId} -> ${item.storyId}` : `R: ${item.R} | A: ${item.A} | C: ${item.C} | I: ${item.I}`);
      const extra = item.exceptionFlow || item.mitigation || item.decisions || item.testCaseId || item.impact || '';
      const hist = Array.isArray(item.versionHistory)
        ? `<div class="ver-history">History: ${item.versionHistory.map((h) => `${h.version} (${h.status})`).join(' -> ')}</div>`
        : '';
      return `
        <div class="artifact-card">
          <div class="artifact-card-head"><strong>${id}</strong>${ver}</div>
          <div>${summary}</div>
          ${extra ? `<p class="muted-note">${extra}</p>` : ''}
          ${hist}
        </div>`;
    })
    .join('');

  container.innerHTML = `${cardsHtml || '<p class="muted-note">No entries yet.</p>'}${tab !== 'raciMatrix' ? renderArtifactForm(tab) : ''}`;
  if (tab !== 'raciMatrix') bindArtifactForm(tab);
}

function renderArtifactForm(tab) {
  return `
    <form id="artifact-add-form" class="artifact-form">
      <strong>Add / Bump Version (${tab})</strong>
      <input id="art-id" type="text" placeholder="ID (e.g., UC-001 to update, or UC-002 to add)" required />
      <input id="art-ver" type="text" placeholder="Version (e.g., v0.2, v1.0, v1.1)" value="v0.2" />
      <input id="art-summary" type="text" placeholder="Change summary (e.g., Added async fallback flow)" />
      <textarea id="art-desc" rows="2" placeholder="Description / Flows / Decision / RTM mapping" required></textarea>
      <button type="submit" class="btn-primary">Save Artifact</button>
    </form>`;
}

function bindArtifactForm(tab) {
  const form = document.getElementById('artifact-add-form');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('art-id').value.trim();
    const version = document.getElementById('art-ver').value.trim() || 'v0.2';
    const changeSummary = document.getElementById('art-summary').value.trim() || 'Updated via Workbench';
    const desc = document.getElementById('art-desc').value.trim();

    let item = { id, version, status: 'In Review', changeSummary, title: desc, description: desc, narrative: desc, decisions: desc };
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

const assert = require('assert');
const { server } = require('../server');

async function run() {
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    // 1. Strict 4-gate onboarding rejection when incomplete
    const badRes = await fetch(`${base}/api/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domain: 'Banking / Financial Services' })
    });
    assert.strictEqual(badRes.status, 400, 'Should reject incomplete onboarding');

    // 2. Valid onboarding creates session
    const okRes = await fetch(`${base}/api/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        domain: 'Banking / Financial Services',
        roleFocus: 'BA',
        targetSkills: 'Real-time use cases, MoSCoW prioritization, RTM',
        experienceLevel: '3+ Years Experienced'
      })
    });
    assert.strictEqual(okRes.status, 201, 'Should create session');
    const session = await okRes.json();
    assert.ok(session.id, 'Session ID exists');
    assert.ok(session.messages.length >= 4, 'Initial multi-channel messages seeded');

    // 3. Send message in live-meet
    const msgRes = await fetch(`${base}/api/sessions/${session.id}/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channel: 'live-meet',
        text: 'Can we prioritize the Day-1 Must-Have flows using MoSCoW and route complex overrides to an async queue?'
      })
    });
    assert.strictEqual(msgRes.status, 200);

    // 4. Update artifact version + add RTM row
    await fetch(`${base}/api/sessions/${session.id}/artifacts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'useCases',
        item: { ...session.artifacts.useCases[0], version: 'v0.2', status: 'In Review' }
      })
    });
    await fetch(`${base}/api/sessions/${session.id}/artifacts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'rtm',
        item: {
          reqId: 'REQ-002',
          brdRef: 'BRD-1.2',
          useCaseId: 'UC-001',
          storyId: 'US-001',
          priority: 'Must',
          testCaseId: 'TC-002',
          crRef: '—',
          status: 'Reviewed'
        }
      })
    });

    // 5. Evaluate 80% checkpoint
    const evalRes = await fetch(`${base}/api/sessions/${session.id}/checkpoint`, { method: 'POST' });
    assert.strictEqual(evalRes.status, 200);
    const evalData = await evalRes.json();
    assert.ok(evalData.result.score >= 80, `Expected >= 80%, got ${evalData.result.score}%`);
    assert.strictEqual(evalData.result.passed, true);

    console.log(`ALL SMOKE TESTS PASSED (Checkpoint score: ${evalData.result.score}%)`);
  } finally {
    server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

const routes = [
  { hash: '#/dashboard', label: 'Dashboard Overview', render: renderDashboard },
  { hash: '#/logs', label: 'Verification Log', render: renderLogs },
  { hash: '#/enrollment', label: 'Node Enrollment', render: renderEnrollment }
];

const nav = document.getElementById('nav');
const view = document.getElementById('view');
const search = document.getElementById('globalSearch');

function badge(status) {
  const kind = status === 'ACTIVE' || status === 'ACCEPT' ? 'ok' : status === 'INTERRUPTED' || status === 'REJECT' ? 'bad' : 'warn';
  return `<span class="badge ${kind}">${status}</span>`;
}

async function fetchNodes() {
  const q = encodeURIComponent(search.value.trim());
  const res = await fetch(`/api/nodes?search=${q}`);
  if (!res.ok) throw new Error('Failed to fetch nodes');
  return res.json();
}

async function fetchLogs() {
  const q = encodeURIComponent(search.value.trim());
  const res = await fetch(`/api/logs?search=${q}&page=1&limit=50`);
  if (!res.ok) throw new Error('Failed to fetch logs');
  const body = await res.json();
  return body.items || [];
}

function renderError(message) {
  view.innerHTML = `<div class="card"><h3>API Error</h3><p>${message}</p></div>`;
}

async function renderDashboard() {
  try {
    const nodes = await fetchNodes();
    const admitted = nodes.reduce((a, b) => a + (b.admitted || 0), 0);
    const rejected = nodes.reduce((a, b) => a + (b.rejected || 0), 0);

    view.innerHTML = `
      <h2>Dashboard Overview</h2>
      <div class="cards">
        <article class="card"><h3>Visible Nodes</h3><strong>${nodes.length}</strong></article>
        <article class="card"><h3>Active</h3><strong>${nodes.filter(n => n.status === 'ACTIVE').length}</strong></article>
        <article class="card"><h3>Interrupted</h3><strong>${nodes.filter(n => n.status === 'INTERRUPTED').length}</strong></article>
        <article class="card"><h3>Admitted</h3><strong>${admitted.toLocaleString()}</strong></article>
        <article class="card"><h3>Rejected</h3><strong>${rejected}</strong></article>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>node_id</th><th>owner</th><th>session_id</th><th>status</th><th>last_seen</th></tr></thead>
          <tbody>
            ${nodes.map(n => `<tr><td>${n.node_id}</td><td>${n.owner}</td><td>${n.session_id}</td><td>${badge(n.status)}</td><td>${new Date(n.last_seen).toLocaleString()}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (err) {
    renderError(err.message);
  }
}

async function renderLogs() {
  try {
    const logs = await fetchLogs();
    view.innerHTML = `
      <h2>Verification Log</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>record_id</th><th>node_id</th><th>admission</th><th>reason</th><th>seq</th><th>owner</th></tr></thead>
          <tbody>
            ${logs.map(l => `<tr><td>${l.id}</td><td>${l.node_id}</td><td>${badge(l.admission)}</td><td>${l.reason ?? '-'}</td><td>${l.seq}</td><td>${l.owner}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (err) {
    renderError(err.message);
  }
}

function renderEnrollment() {
  view.innerHTML = `
    <h2>Node Enrollment</h2>
    <p>Create enrollment records via Flask API.</p>
    <form id="enrollForm" class="card" style="max-width:520px;display:grid;gap:10px;">
      <label>Node ID <input required name="node" placeholder="NODE-XX-999" /></label>
      <label>Owner <input required name="owner" placeholder="Research Team" /></label>
      <label>Sensor Type <input required name="type" placeholder="temperature" /></label>
      <button type="submit">Create Enrollment Receipt</button>
      <small id="receipt"></small>
    </form>
  `;

  document.getElementById('enrollForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);

    const payload = {
      node_id: form.get('node'),
      owner: form.get('owner'),
      sensor_type: form.get('type')
    };

    const receiptEl = document.getElementById('receipt');
    try {
      const res = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Enrollment failed');
      receiptEl.textContent = `Created ${body.receipt_id} at ${new Date(body.enrolled_at).toLocaleString()}`;
      e.target.reset();
    } catch (err) {
      receiptEl.textContent = err.message;
    }
  });
}

function renderNav() {
  nav.innerHTML = routes.map(r => `<button class="nav-link" data-hash="${r.hash}">${r.label}</button>`).join('');
  nav.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      location.hash = btn.dataset.hash;
    });
  });
}

function renderRoute() {
  if (!location.hash) location.hash = '#/dashboard';
  const route = routes.find(r => r.hash === location.hash) || routes[0];
  [...nav.children].forEach(b => b.classList.toggle('active', b.dataset.hash === route.hash));
  route.render();
}

document.getElementById('themeToggle').addEventListener('click', () => {
  document.documentElement.classList.toggle('light');
});

search.addEventListener('input', renderRoute);
window.addEventListener('hashchange', renderRoute);

renderNav();
renderRoute();

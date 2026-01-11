const API = "http://localhost:5000/api";

/* Volunteer Registration */
const form = document.getElementById("volunteerForm");

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = new FormData(form);

    await fetch(`${API}/auth/register-volunteer`, {
      method: "POST",
      body: data
    });

    alert("Registered successfully! Waiting for admin approval.");
    form.reset();
  });
}

/* Need Help Request */
const reqForm = document.getElementById('requestForm');
if (reqForm) {
  reqForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
      name: document.getElementById('reqName').value,
      phone: document.getElementById('reqPhone').value,
      address: document.getElementById('reqAddress').value,
      description: document.getElementById('reqDescription').value
    };

    const res = await fetch(`${API}/requests`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const msg = document.getElementById('requestMsg');
    const data = await res.json();
    if (res.ok) {
      msg.textContent = data.message || 'Request submitted';
      reqForm.reset();
    } else {
      msg.textContent = data.error || 'Failed to submit request';
    }
  });
}

/* Admin List */
const list = document.getElementById("volunteerList");

// Fetch and populate admin stats and pending volunteer list
async function loadAdminData() {
  try {
    const [statsRes, listRes] = await Promise.all([
      fetch(`${API}/admin/stats`),
      fetch(`${API}/admin/pending-volunteers`)
    ]);

    if (statsRes.ok) {
      const stats = await statsRes.json();
      const totalUsersEl = document.getElementById("totalUsers");
      const activeRequestsEl = document.getElementById("activeRequests");
      const pendingVolunteersEl = document.getElementById("pendingVolunteers");

      if (totalUsersEl) totalUsersEl.textContent = stats.totalUsers || 0;
      if (activeRequestsEl) activeRequestsEl.textContent = stats.activeRequests || 0;
      if (pendingVolunteersEl) pendingVolunteersEl.textContent = stats.pendingVolunteers || 0;
    }

    if (listRes.ok) {
      const data = await listRes.json();
      if (list) {
        list.innerHTML = "";
        data.forEach(v => {
          const li = document.createElement("li");
          li.innerHTML = `
            ${v.name} (${v.gender}, ${v.age})
            <button onclick="approve('${v._id}')">Approve</button>
          `;
          list.appendChild(li);
        });
      }
    }
  } catch (err) {
    console.error("Failed to load admin data", err);
  }
}

// Admin auth and CSV import
const adminLoginForm = document.getElementById('adminLoginForm');
const adminArea = document.getElementById('adminArea');

function setToken(token) {
  if (token) localStorage.setItem('adminToken', token);
  else localStorage.removeItem('adminToken');
}

function getToken() {
  return localStorage.getItem('adminToken');
}

async function adminLogin(e) {
  e.preventDefault();
  const email = document.getElementById('adminEmail').value;
  const password = document.getElementById('adminPassword').value;
  const res = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  const data = await res.json();
  const msg = document.getElementById('adminMessage');
  if (res.ok && data.token) {
    setToken(data.token);
    msg.textContent = 'Logged in';
    adminArea.style.display = 'block';
    document.getElementById('adminLogin').style.display = 'none';
    loadAdminData();
  } else {
    msg.textContent = data.error || 'Login failed';
  }
}

if (adminLoginForm) adminLoginForm.addEventListener('submit', adminLogin);

async function authFetch(url, opts = {}) {
  const token = getToken();
  opts.headers = opts.headers || {};
  if (token) opts.headers['Authorization'] = `Bearer ${token}`;
  return fetch(url, opts);
}

if (list || document.getElementById('totalUsers')) {
  // show admin area if token exists
  if (getToken()) {
    adminArea.style.display = 'block';
    document.getElementById('adminLogin').style.display = 'none';
    loadAdminData();
  }
}

// Wire import button
const importBtn = document.getElementById('importBtn');
if (importBtn) {
  importBtn.addEventListener('click', async () => {
    const fileEl = document.getElementById('csvFile');
    const resultEl = document.getElementById('importResult');
    if (!fileEl.files.length) return resultEl.textContent = 'Select a CSV file';
    const form = new FormData();
    form.append('file', fileEl.files[0]);
    const res = await authFetch(`${API}/admin/import-users`, { method: 'POST', body: form });
    const data = await res.json();
    if (res.ok) resultEl.textContent = data.message || 'Imported';
    else resultEl.textContent = data.error || 'Import failed';
    loadAdminData();
  });
}

function approve(id) {
  fetch(`${API}/admin/approve/${id}`, { method: "POST" })
    .then(() => location.reload());
}

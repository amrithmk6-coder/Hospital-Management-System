/* Hospital Management System - Vanilla JS frontend (fetch API) */
const API = '/api/v1/patients';

const el = id => document.getElementById(id);
const patientModal = new bootstrap.Modal(el('patientModal'));
const deleteModal = new bootstrap.Modal(el('deleteModal'));
const toast = new bootstrap.Toast(el('appToast'), { delay: 3500 });

let deleteTarget = null;

/* ---------- helpers ---------- */
function showToast(message, type = 'success') {
  const t = el('appToast');
  t.className = 'toast align-items-center border-0 ' + type;
  el('toastMsg').textContent = message;
  toast.show();
}

function esc(value) {
  const d = document.createElement('div');
  d.textContent = value ?? '';
  return d.innerHTML;
}

function todayISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

/** fetch wrapper: handles 204 No Content and surfaces JSON error messages. */
async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (res.status === 204) return null;
  let data = null;
  try { data = await res.json(); } catch (e) { /* empty body */ }
  if (!res.ok) {
    throw new Error((data && data.message) || `Request failed (HTTP ${res.status})`);
  }
  return data;
}

/* ---------- rendering ---------- */
function genderBadge(g) {
  const cls = g === 'Male' ? 'g-male' : g === 'Female' ? 'g-female' : 'g-other';
  return `<span class="gender-badge ${cls}">${esc(g)}</span>`;
}

function renderTable(list, title) {
  el('tableTitle').innerHTML = `<i class="bi bi-table me-1"></i> ${esc(title)}`;
  el('rowCount').textContent = `${list.length} record${list.length === 1 ? '' : 's'}`;
  el('emptyState').classList.toggle('d-none', list.length > 0);

  el('patientBody').innerHTML = list.map(p => `
    <tr>
      <td>${p.patientId}</td>
      <td class="fw-semibold">${esc(p.patientName)}</td>
      <td>${p.age}</td>
      <td>${genderBadge(p.gender)}</td>
      <td>${esc(p.admissionDate)}</td>
      <td>${esc(p.ailment)}</td>
      <td>${esc(p.assignedDoctor)}</td>
      <td class="text-end">
        <button class="btn btn-sm btn-outline-teal btn-icon" data-action="edit" data-id="${p.patientId}" title="Edit"><i class="bi bi-pencil-square"></i></button>
        <button class="btn btn-sm btn-outline-danger btn-icon" data-action="delete" data-id="${p.patientId}" data-name="${esc(p.patientName)}" title="Delete"><i class="bi bi-trash3"></i></button>
      </td>
    </tr>`).join('');
}

async function loadSummary() {
  try {
    const [all, summary] = await Promise.all([api(API), api(`${API}/reports/doctor-summary`)]);
    el('statTotal').textContent = all.length;
    el('statDoctors').textContent = summary.length;
    el('doctorSummary').innerHTML = summary.length
      ? summary.map(s => `<button type="button" class="doc-chip" data-doctor="${esc(s.doctor)}">${esc(s.doctor)}<b>${s.count}</b></button>`).join('')
      : '<span class="text-muted small">No data yet</span>';
  } catch (e) { showToast(e.message, 'error'); }
}

async function loadAll() {
  try {
    renderTable(await api(API), 'All Patients');
    loadSummary();
  } catch (e) { showToast(e.message, 'error'); }
}

/* ---------- reports ---------- */
async function runReport(path, params, title) {
  try {
    const qs = new URLSearchParams(params).toString();
    renderTable(await api(`${API}/reports/${path}?${qs}`), title);
  } catch (e) { showToast(e.message, 'error'); }
}

el('btnRepDates').addEventListener('click', () => {
  const start = el('repStart').value, end = el('repEnd').value;
  if (!start || !end) return showToast('Select both start and end dates', 'info');
  if (start > end) return showToast('Start date must not be after end date', 'error');
  runReport('admissions', { start, end }, `Admissions: ${start} to ${end}`);
});

el('btnRepAilment').addEventListener('click', () => {
  const ailment = el('repAilment').value.trim();
  if (!ailment) return showToast('Enter an ailment keyword', 'info');
  runReport('ailment', { ailment }, `Ailment contains "${ailment}"`);
});

el('btnRepDoctor').addEventListener('click', () => {
  const doctor = el('repDoctor').value.trim();
  if (!doctor) return showToast('Enter a doctor name', 'info');
  runReport('doctor', { doctor }, `Patients of ${doctor}`);
});

el('btnClear').addEventListener('click', () => {
  ['repStart', 'repEnd', 'repAilment', 'repDoctor'].forEach(i => el(i).value = '');
  loadAll();
});

el('doctorSummary').addEventListener('click', e => {
  const chip = e.target.closest('[data-doctor]');
  if (!chip) return;
  el('repDoctor').value = chip.dataset.doctor;
  runReport('doctor', { doctor: chip.dataset.doctor }, `Patients of ${chip.dataset.doctor}`);
});

/* ---------- add / edit ---------- */
const form = el('patientForm');

function openForm(patient) {
  form.classList.remove('was-validated');
  el('formAlert').classList.add('d-none');
  form.reset();
  el('admissionDate').max = todayISO();
  el('patientId').value = patient ? patient.patientId : '';
  el('modalTitle').textContent = patient ? `Edit Patient #${patient.patientId}` : 'Add Patient';
  if (patient) {
    el('patientName').value = patient.patientName;
    el('age').value = patient.age;
    el('gender').value = patient.gender;
    el('admissionDate').value = patient.admissionDate;
    el('ailment').value = patient.ailment;
    el('assignedDoctor').value = patient.assignedDoctor;
  }
  patientModal.show();
}

el('btnAdd').addEventListener('click', () => openForm(null));

form.addEventListener('submit', async e => {
  e.preventDefault();
  form.classList.add('was-validated');
  if (!form.checkValidity()) return;

  const id = el('patientId').value;
  const payload = {
    patientName: el('patientName').value.trim(),
    age: Number(el('age').value),
    gender: el('gender').value,
    admissionDate: el('admissionDate').value,
    ailment: el('ailment').value.trim(),
    assignedDoctor: el('assignedDoctor').value.trim()
  };
  if (!payload.patientName || !payload.ailment || !payload.assignedDoctor) {
    form.classList.add('was-validated');
    return;
  }

  el('btnSave').disabled = true;
  try {
    await api(id ? `${API}/${id}` : API, {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(payload)
    });
    patientModal.hide();
    showToast(id ? 'Patient updated successfully' : 'Patient added successfully');
    loadAll();
  } catch (err) {
    const box = el('formAlert');
    box.textContent = err.message;
    box.classList.remove('d-none');
  } finally {
    el('btnSave').disabled = false;
  }
});

/* ---------- table actions: edit / delete ---------- */
el('patientBody').addEventListener('click', async e => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = btn.dataset.id;

  if (btn.dataset.action === 'edit') {
    try { openForm(await api(`${API}/${id}`)); }
    catch (err) { showToast(err.message, 'error'); }
  } else {
    deleteTarget = id;
    el('deleteName').textContent = btn.dataset.name;
    deleteModal.show();
  }
});

el('btnConfirmDelete').addEventListener('click', async () => {
  if (!deleteTarget) return;
  try {
    await api(`${API}/${deleteTarget}`, { method: 'DELETE' });
    deleteModal.hide();
    showToast('Patient deleted');
    deleteTarget = null;
    loadAll();
  } catch (err) {
    deleteModal.hide();
    showToast(err.message, 'error');
  }
});

/* ---------- init ---------- */
loadAll();

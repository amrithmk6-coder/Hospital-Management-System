/* Hospital Management System - Vanilla JS frontend (fetch API) */
const API = '/api/v1/patients';

/* ---------- dropdown options (edit these lists to add more) ---------- */
const DOCTORS = [
  'Dr. Anita Rao', 'Dr. Suresh Nayak', 'Dr. Kavya Hegde',
  'Dr. Rajesh Shetty', 'Dr. Meghana Pai', 'Dr. Vinay Kamath'
];
const AILMENTS = [
  'Type 2 Diabetes', 'Viral Fever', 'Hypertension', 'Migraine', 'Bronchitis',
  'Asthma', 'Typhoid', 'Dengue', 'Pneumonia', 'Gastritis', 'Fracture'
];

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

/* ---------- dropdown helpers ---------- */
function fillSelect(select, items, placeholder) {
  select.innerHTML = `<option value="">${placeholder}</option>` +
    items.map(i => `<option value="${esc(i)}">${esc(i)}</option>`).join('');
}

/** Select a value; if it is not in the list (older data), add it so nothing is lost. */
function setSelect(select, value) {
  if (value && ![...select.options].some(o => o.value === value)) {
    select.add(new Option(value, value));
  }
  select.value = value || '';
}

fillSelect(el('assignedDoctor'), DOCTORS, 'Select doctor...');
fillSelect(el('ailment'), AILMENTS, 'Select ailment...');
fillSelect(el('repDoctor'), DOCTORS, 'Select doctor...');
fillSelect(el('repAilment'), AILMENTS, 'Select ailment...');

/* ---------- Patient Name: only letters (and single spaces between words) ----------
   Invalid characters are blocked while typing, using event listeners. */
const nameInput = el('patientName');

// 1) Block a key before it is typed
nameInput.addEventListener('keypress', e => {
  if (e.ctrlKey || e.metaKey || e.key.length > 1) return;        // allow shortcuts, Enter, etc.
  const isLetter = /^[A-Za-z]$/.test(e.key);
  const isSpace = e.key === ' ';
  const v = nameInput.value;
  const badSpace = isSpace && (v.length === 0 || v.endsWith(' '));  // no leading / double space
  if (!isLetter && !(isSpace && !badSpace)) e.preventDefault();
});

// 2) Clean anything that still gets in (paste, drag and drop, mobile keyboards)
nameInput.addEventListener('input', () => {
  const cleaned = nameInput.value
    .replace(/[^A-Za-z ]/g, '')
    .replace(/^\s+/, '')
    .replace(/\s{2,}/g, ' ');
  if (cleaned !== nameInput.value) nameInput.value = cleaned;
});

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
  const ailment = el('repAilment').value;
  if (!ailment) return showToast('Select an ailment', 'info');
  runReport('ailment', { ailment }, `Ailment: ${ailment}`);
});

el('btnRepDoctor').addEventListener('click', () => {
  const doctor = el('repDoctor').value;
  if (!doctor) return showToast('Select a doctor', 'info');
  runReport('doctor', { doctor }, `Patients of ${doctor}`);
});

el('btnClear').addEventListener('click', () => {
  ['repStart', 'repEnd', 'repAilment', 'repDoctor'].forEach(i => el(i).value = '');
  loadAll();
});

el('doctorSummary').addEventListener('click', e => {
  const chip = e.target.closest('[data-doctor]');
  if (!chip) return;
  setSelect(el('repDoctor'), chip.dataset.doctor);
  runReport('doctor', { doctor: chip.dataset.doctor }, `Patients of ${chip.dataset.doctor}`);
});

/* ---------- add / edit ---------- */
const form = el('patientForm');

function openForm(patient) {
  form.classList.remove('was-validated');
  el('formAlert').classList.add('d-none');
  el('genderError').classList.remove('d-block');
  form.reset();
  el('admissionDate').max = todayISO();
  el('patientId').value = patient ? patient.patientId : '';
  el('modalTitle').textContent = patient ? `Edit Patient #${patient.patientId}` : 'Add Patient';
  if (patient) {
    el('patientName').value = patient.patientName;
    el('age').value = patient.age;
    const radio = document.querySelector(`input[name="gender"][value="${patient.gender}"]`);
    if (radio) radio.checked = true;
    el('admissionDate').value = patient.admissionDate;
    setSelect(el('ailment'), patient.ailment);
    setSelect(el('assignedDoctor'), patient.assignedDoctor);
  }
  patientModal.show();
}

el('btnAdd').addEventListener('click', () => openForm(null));

// hide the gender error as soon as one radio button is chosen
document.querySelectorAll('input[name="gender"]').forEach(r =>
  r.addEventListener('change', () => el('genderError').classList.remove('d-block')));

form.addEventListener('submit', async e => {
  e.preventDefault();
  nameInput.value = nameInput.value.trim();

  const genderRadio = document.querySelector('input[name="gender"]:checked');
  el('genderError').classList.toggle('d-block', !genderRadio);

  form.classList.add('was-validated');
  if (!form.checkValidity() || !genderRadio) return;

  const id = el('patientId').value;
  const payload = {
    patientName: nameInput.value,
    age: Number(el('age').value),
    gender: genderRadio.value,
    admissionDate: el('admissionDate').value,
    ailment: el('ailment').value,
    assignedDoctor: el('assignedDoctor').value
  };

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
// ==========================================================
// SIMPLIFIED SCRIPT (Page-only) — with Form Validation
// ==========================================================

const STORAGE_KEY = 'niwasi_simple_v1';
const App = {
  data: JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'),
  save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data)); },
  uid() { return 'n_' + Date.now() + '_' + Math.floor(Math.random() * 999); },
  calcExpiry(dateStr, days) {
    if (!dateStr || !days) return '';
    const d = new Date(dateStr);
    d.setDate(d.getDate() + Number(days));
    return d.toISOString().split('T')[0];
  }
};

// ==========================================================
// DOM ELEMENTS
// ==========================================================
const niwasiId = document.getElementById('niwasiId');
const niwasiName = document.getElementById('niwasiName');
const department = document.getElementById('department');
const complex = document.getElementById('complex');
const primaryPhone = document.getElementById('primaryPhone');
const primaryNetwork = document.getElementById('primaryNetwork');
const altContainer = document.getElementById('altContainer');
const btnAddAlt = document.getElementById('btnAddAlt');
const showRechargeBtn = document.getElementById('showRechargeBtn');
const addPlanInfo = document.getElementById('add-plan-info');
const rechargeNumber = document.getElementById('rechargeNumber');
const rechargeAmount = document.getElementById('rechargeAmount');
const rechargeDate = document.getElementById('rechargeDate');
const rechargeValidity = document.getElementById('rechargeValidity');
const rechargeExpiry = document.getElementById('rechargeExpiry');
const planNote = document.getElementById('planNote');
const paymentReceived = document.getElementById('paymentReceived');
const addRechargeBtn = document.getElementById('addRechargeBtn');
const stagedBox = document.getElementById('stagedBox');
const saveNiwasiBtn = document.getElementById('saveNiwasiBtn');
const clearFormBtn = document.getElementById('clearFormBtn');

let stagedRecharges = [];

// ==========================================================
// VALIDATION FUNCTION
// ==========================================================
function validateForm() {
  // Remove previous highlights
  [niwasiId, niwasiName, primaryPhone].forEach(el => el.classList.remove('error'));

  // Niwasi ID
  if (!niwasiId.value.trim()) {
    niwasiId.classList.add('error');
    alert("⚠️ Please enter Niwasi ID.");
    niwasiId.focus();
    return false;
  }

  // Niwasi Name
  if (!niwasiName.value.trim()) {
    niwasiName.classList.add('error');
    alert("⚠️ Please enter Niwasi Name.");
    niwasiName.focus();
    return false;
  }

  // Primary Phone
  if (!primaryPhone.value.trim()) {
    primaryPhone.classList.add('error');
    alert("⚠️ Please enter Primary Phone Number.");
    primaryPhone.focus();
    return false;
  }

  // Phone Format
  const phonePattern = /^[6-9]\d{9}$/;
  if (!phonePattern.test(primaryPhone.value.trim())) {
    primaryPhone.classList.add('error');
    alert("📞 Please enter a valid 10-digit phone number.");
    primaryPhone.focus();
    return false;
  }

  return true; // all good
}

// ==========================================================
// ADD ALTERNATE NUMBER
// ==========================================================
btnAddAlt.addEventListener('click', () => {
  const val = prompt('Enter alternate number:');
  if (!val) return;
  const span = document.createElement('span');
  span.className = 'chip';
  span.innerHTML = `${val} <button class='small'>&times;</button>`;
  span.querySelector('button').onclick = () => { span.remove(); refreshNumbers(); };
  altContainer.appendChild(span);
  refreshNumbers();
});

// ==========================================================
// REFRESH NUMBER LIST
// ==========================================================
function refreshNumbers() {
  const nums = [];
  if (primaryPhone.value.trim()) nums.push(primaryPhone.value.trim());
  altContainer.querySelectorAll('.chip').forEach(c => nums.push(c.textContent.trim().replace('×', '').trim()));
  rechargeNumber.innerHTML = '<option value="">Select number</option>';
  nums.forEach(n => {
    const o = document.createElement('option');
    o.value = n; o.textContent = n; rechargeNumber.appendChild(o);
  });
}
primaryPhone.addEventListener('input', refreshNumbers);

// ==========================================================
// SHOW RECHARGE DETAILS SECTION
// ==========================================================
showRechargeBtn.onclick = () => {
  if (!validateForm()) return; // validate before showing recharge section

  const personalInfo = {
    niwasiId: niwasiId.value,
    name: niwasiName.value,
    department: department.value,
    complex: complex.value,
    primary: { number: primaryPhone.value, network: primaryNetwork.value },
    alternates: Array.from(altContainer.querySelectorAll('.chip')).map(c => c.textContent.replace('×', '').trim())
  };
  alert('✅ Personal info saved!');
  console.log('🔹 Personal Info Saved:', personalInfo);

  addPlanInfo.style.display = 'block';
  rechargeNumber.disabled = false;
  showRechargeBtn.style.display = 'none';
  refreshNumbers();
};

// ==========================================================
// RECHARGE DATE / VALIDITY AUTO CALC
// ==========================================================
rechargeDate.onchange = rechargeValidity.oninput = () => {
  rechargeExpiry.value = App.calcExpiry(rechargeDate.value, rechargeValidity.value);
};

// ==========================================================
// ADD RECHARGE ENTRY
// ==========================================================
addRechargeBtn.onclick = () => {
  if (!rechargeNumber.value) return alert('Select number');
  const item = {
    id: App.uid(),
    number: rechargeNumber.value,
    amount: rechargeAmount.value,
    date: rechargeDate.value,
    validity: rechargeValidity.value,
    expiry: rechargeExpiry.value,
    note: planNote.value,
    paid: paymentReceived.value
  };
  stagedRecharges.push(item);
  renderStaged();
  rechargeAmount.value = '';
  rechargeDate.value = '';
  rechargeValidity.value = '';
  rechargeExpiry.value = '';
  planNote.value = '';
  paymentReceived.value = '';
};

// ==========================================================
// RENDER STAGED RECHARGES
// ==========================================================
function renderStaged() {
  if (!stagedRecharges.length) {
    stagedBox.innerHTML = '<div class="mini muted">No staged recharges</div>';
    return;
  }
  let html = '<table><tr><th>#</th><th>Number</th><th>Amt</th><th>Expiry</th><th>Note</th><th>Paid</th><th></th></tr>';
  stagedRecharges.forEach((r, i) => {
    html += `<tr><td>${i + 1}</td><td>${r.number}</td><td>${r.amount}</td><td>${r.expiry}</td><td>${r.note}</td><td>${r.paid}</td>
    <td><button class="blue-btn" data-i="${i}">Remove</button></td></tr>`;
  });
  html += '</table>';
  stagedBox.innerHTML = html;
  stagedBox.querySelectorAll('button[data-i]').forEach(btn => {
    btn.onclick = () => { stagedRecharges.splice(btn.dataset.i, 1); renderStaged(); };
  });
}

// ==========================================================
// SAVE NIWASI
// ==========================================================
saveNiwasiBtn.onclick = () => {
  if (!validateForm()) return;

  const alternates = Array.from(altContainer.querySelectorAll('.chip'))
    .map(c => c.textContent.replace('×', '').trim());

  const newRec = {
    id: App.uid(),
    niwasiId: niwasiId.value,
    name: niwasiName.value,
    department: department.value,
    complex: complex.value,
    primary: { number: primaryPhone.value, network: primaryNetwork.value },
    alternates,
    recharges: stagedRecharges,
    createdAt: new Date().toISOString()
  };

  alert('✅ Niwasi details saved!');
  console.log('💾 Full Niwasi Record:', newRec);

  App.data.push(newRec);
  App.save();
  // location.reload(); // keep off for testing
};

// ==========================================================
// CLEAR FORM
// ==========================================================
clearFormBtn.onclick = () => { location.reload(); };

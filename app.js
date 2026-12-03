// Optional: Paste your Razorpay public Test Key ID ('rzp_test_...') below to open the real Razorpay Checkout popup.
// NEVER put your Razorpay Key Secret in frontend code. Leave '' to use the built-in UPI QR Demo modal.
const RAZORPAY_KEY_ID = '';

const STORAGE_KEY = 'rnch_opd_queue_v1';
const syncChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('rnch_opd_sync') : null;

const todayISO = () => new Date().toISOString().split('T')[0];

function getDefaultQueue() {
  return [
    {
      id: 'RNCH-9011',
      tokenNum: 11,
      token: 'OPD-11',
      name: 'Rajeshwari Devi',
      phone: '9837011223',
      city: 'Bisalpur',
      visitType: 'New Patient',
      symptom: 'Spine / Back / Neck Pain',
      date: todayISO(),
      fee: 500,
      source: 'Online',
      payment: 'Paid Online',
      status: 'Completed'
    },
    {
      id: 'RNCH-9012',
      tokenNum: 12,
      token: 'OPD-12',
      name: 'Mohd. Irfan',
      phone: '9758123456',
      city: 'Pilibhit',
      visitType: 'New Patient',
      symptom: 'Head Injury / Trauma',
      date: todayISO(),
      fee: 500,
      source: 'Phone Call',
      payment: 'Paid Counter',
      status: 'With Doctor'
    },
    {
      id: 'RNCH-9013',
      tokenNum: 13,
      token: 'OPD-13',
      name: 'Suresh Verma',
      phone: '9412345678',
      city: 'Puranpur',
      visitType: 'Follow-up',
      symptom: 'Brain / Stroke / Paralysis',
      date: todayISO(),
      fee: 300,
      source: 'Online',
      payment: 'Paid Online',
      status: 'Waiting'
    },
    {
      id: 'RNCH-9014',
      tokenNum: 14,
      token: 'OPD-14',
      name: 'Kamlesh Sharma',
      phone: '9917654321',
      city: 'Barkhera',
      visitType: 'New Patient',
      symptom: 'Migraine / Headache / Epilepsy',
      date: todayISO(),
      fee: 500,
      source: 'Walk-in',
      payment: 'Pay at Counter',
      status: 'Waiting'
    },
    {
      id: 'RNCH-9015',
      tokenNum: 15,
      token: 'OPD-15',
      name: 'Anita Gangwar',
      phone: '9634567890',
      city: 'Madhotanda',
      visitType: 'New Patient',
      symptom: 'Nerve Test (EEG / EMG / NCV)',
      date: todayISO(),
      fee: 500,
      source: 'Online',
      payment: 'Paid Online',
      status: 'Waiting'
    }
  ];
}

let queueData = loadQueue();
let currentLang = 'en';
let selectedPaymentMode = 'Online';
let pendingBooking = null;

function loadQueue() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn('Could not read localStorage', e);
  }
  const defaults = getDefaultQueue();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
  } catch (e) {}
  return defaults;
}

function saveQueue() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(queueData));
    if (syncChannel) syncChannel.postMessage({ type: 'QUEUE_UPDATED' });
  } catch (e) {
    console.warn('Could not save localStorage', e);
  }
  syncAllDisplays();
}

function getNextTokenNumber() {
  if (queueData.length === 0) return 1;
  return Math.max(...queueData.map(item => item.tokenNum)) + 1;
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

// Language Toggle
document.querySelectorAll('.lang-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentLang = btn.dataset.lang;
    applyLanguage();
  });
});

function applyLanguage() {
  document.querySelectorAll('[data-en][data-hi]').forEach(el => {
    el.innerHTML = currentLang === 'hi' ? el.dataset.hi : el.dataset.en;
  });
  updateBookingButtonText();
}

// Quick Select Department from Hero Card
function quickSelectCondition(conditionVal) {
  const select = document.getElementById('symptom');
  if (select) select.value = conditionVal;
  const bookingSection = document.getElementById('booking');
  if (bookingSection) bookingSection.scrollIntoView({ behavior: 'smooth' });
}

// Visit Type & Payment Selection
document.querySelectorAll('input[name="visitType"]').forEach(radio => {
  radio.addEventListener('change', () => {
    const newLbl = document.getElementById('vtNewLabel');
    const folLbl = document.getElementById('vtFollowLabel');
    if (newLbl) newLbl.classList.toggle('selected', radio.value === 'New Patient');
    if (folLbl) folLbl.classList.toggle('selected', radio.value === 'Follow-up');
    updateBookingButtonText();
  });
});

function selectPaymentMode(mode) {
  selectedPaymentMode = mode;
  const onlineOpt = document.getElementById('payOnlineOpt');
  const counterOpt = document.getElementById('payCounterOpt');
  if (onlineOpt) onlineOpt.classList.toggle('selected', mode === 'Online');
  if (counterOpt) counterOpt.classList.toggle('selected', mode === 'Counter');
  updateBookingButtonText();
}

function getSelectedFee() {
  const visitType = document.querySelector('input[name="visitType"]:checked')?.value || 'New Patient';
  return visitType === 'Follow-up' ? 300 : 500;
}

function updateBookingButtonText() {
  const fee = getSelectedFee();
  const btn = document.getElementById('submitBookingBtn');
  if (!btn) return;
  if (selectedPaymentMode === 'Online') {
    btn.innerHTML = currentLang === 'hi'
      ? `₹${fee} ऑनलाइन पेमेंट करें और टोकन पाएं →`
      : `Proceed to Pay ₹${fee} & Generate Token →`;
  } else {
    btn.innerHTML = currentLang === 'hi'
      ? `टोकन बुक करें (काउंटर पर ₹${fee} दें) →`
      : `Book Token (Pay ₹${fee} at Counter) →`;
  }
}

// Validation Helpers
function setFieldError(inputId, errId, msg) {
  const inp = document.getElementById(inputId);
  const err = document.getElementById(errId);
  if (inp) inp.classList.toggle('input-invalid', Boolean(msg));
  if (err) err.textContent = msg || '';
}

function isValidName(name) {
  return name.length >= 2 && /[a-zA-Z\u0900-\u097F]/.test(name);
}

function isValidIndianPhone(phone) {
  return /^[6-9]\d{9}$/.test(phone);
}

['patientPhone', 'qaPhone'].forEach(id => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener('input', () => {
      el.value = el.value.replace(/\D/g, '').slice(0, 10);
      setFieldError(id, id === 'patientPhone' ? 'errPatientPhone' : 'errQaPhone', '');
    });
  }
});

['patientName', 'qaName'].forEach(id => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener('input', () => {
      setFieldError(id, id === 'patientName' ? 'errPatientName' : 'errQaName', '');
    });
  }
});

// Booking Form (index.html)
const bookingForm = document.getElementById('bookingForm');
if (bookingForm) {
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('patientName').value.trim();
    const phone = document.getElementById('patientPhone').value.trim();
    const dateVal = document.getElementById('opdDate').value;

    let hasError = false;
    if (!isValidName(name)) {
      setFieldError('patientName', 'errPatientName', currentLang === 'hi' ? 'कृपया सही नाम लिखें (कम से कम 2 अक्षर)' : 'Please enter a valid full name (min 2 letters)');
      hasError = true;
    } else {
      setFieldError('patientName', 'errPatientName', '');
    }

    if (!isValidIndianPhone(phone)) {
      setFieldError('patientPhone', 'errPatientPhone', currentLang === 'hi' ? 'कृपया 10 अंकों का सही मोबाइल नंबर डालें' : 'Enter a valid 10-digit Indian mobile number');
      hasError = true;
    } else {
      setFieldError('patientPhone', 'errPatientPhone', '');
    }

    if (!dateVal || dateVal < todayISO()) {
      setFieldError('opdDate', 'errOpdDate', currentLang === 'hi' ? 'आज या आने वाली तारीख चुनें' : 'Please select today or a future date');
      hasError = true;
    } else {
      setFieldError('opdDate', 'errOpdDate', '');
    }

    if (hasError) return;

    const visitType = document.querySelector('input[name="visitType"]:checked').value;
    const fee = getSelectedFee();
    const nextNum = getNextTokenNumber();

    pendingBooking = {
      id: 'RNCH-' + Math.floor(1000 + Math.random() * 9000),
      tokenNum: nextNum,
      token: `OPD-${nextNum}`,
      name,
      phone,
      age: document.getElementById('patientAge').value.trim() || '—',
      city: document.getElementById('patientCity').value.trim() || 'Pilibhit',
      date: dateVal,
      symptom: document.getElementById('symptom').value,
      visitType,
      fee,
      source: 'Online',
      payment: selectedPaymentMode === 'Online' ? 'Paid Online' : 'Pay at Counter',
      status: 'Waiting'
    };

    if (selectedPaymentMode === 'Online') {
      if (RAZORPAY_KEY_ID && typeof Razorpay !== 'undefined') {
        const rzp = new Razorpay({
          key: RAZORPAY_KEY_ID,
          amount: fee * 100,
          currency: 'INR',
          name: 'Dr. Rakesh Neuro City Hospital',
          description: `${visitType} OPD Token (${pendingBooking.token})`,
          prefill: { name, contact: phone },
          theme: { color: '#0d9488' },
          handler: (response) => {
            pendingBooking.id = response.razorpay_payment_id || pendingBooking.id;
            finalizeBooking();
          }
        });
        rzp.open();
      } else {
        setText('payModalTitle', `Pay OPD Fee: ₹${fee}`);
        setText('payModalPatient', `Patient: ${pendingBooking.name} (${pendingBooking.visitType})`);
        openModal('paymentModal');
      }
    } else {
      finalizeBooking();
    }
  });
}

function confirmOnlinePayment() {
  closeModal('paymentModal');
  finalizeBooking();
}

function finalizeBooking() {
  if (!pendingBooking) return;
  queueData.push(pendingBooking);
  saveQueue();
  showReceipt(pendingBooking);
  if (bookingForm) bookingForm.reset();
  const opdDate = document.getElementById('opdDate');
  if (opdDate) opdDate.value = todayISO();
  const newLbl = document.getElementById('vtNewLabel');
  const folLbl = document.getElementById('vtFollowLabel');
  if (newLbl) newLbl.classList.add('selected');
  if (folLbl) folLbl.classList.remove('selected');
  updateBookingButtonText();
  pendingBooking = null;
}

// Receipt Modal
function showReceipt(item) {
  setText('recToken', item.token);
  setText('recId', item.id);
  setText('recName', `${item.name} (${item.city || 'Pilibhit'})`);
  setText('recPhone', item.phone);
  setText('recType', item.visitType);
  setText('recSymptom', item.symptom || 'OPD Consultation');
  setText('recDate', item.date);
  setText('recFee', `₹${item.fee}`);

  const badge = document.getElementById('recPayBadge');
  if (badge) {
    if (item.payment === 'Paid Online' || item.payment === 'Paid Counter') {
      badge.textContent = item.payment.toUpperCase();
      badge.className = 'badge-paid';
    } else {
      badge.textContent = 'PAY AT COUNTER';
      badge.className = 'badge-counter';
    }
  }

  const waLink = document.getElementById('recWhatsappLink');
  if (waLink) {
    const msg = encodeURIComponent(
      `*Dr. Rakesh Neuro City Hospital (RNCH)*\n` +
      `OPD Token: *${item.token}*\n` +
      `Receipt ID: ${item.id}\n` +
      `Patient: ${item.name}\n` +
      `Date: ${item.date}\n` +
      `Fee: ₹${item.fee} (${item.payment})`
    );
    waLink.href = `https://wa.me/91${item.phone}?text=${msg}`;
  }
  openModal('receiptModal');
}

// Sync All Live Displays across index.html, admin.html, tv.html
function syncAllDisplays() {
  const activeDoc = queueData.find(x => x.status === 'With Doctor');
  const waitingList = queueData.filter(x => x.status === 'Waiting');
  const nextUp = waitingList[0];
  const nextAvail = `OPD-${getNextTokenNumber()}`;
  const currentTokenStr = activeDoc ? activeDoc.token : (nextUp ? nextUp.token : 'OPD-00');

  setText('navCurrentToken', currentTokenStr);
  setText('mobileBarToken', currentTokenStr);
  setText('heroNowServing', currentTokenStr);
  setText('panelNowServing', currentTokenStr);
  setText('panelNextAvailable', nextAvail);
  setText('panelWaitingCount', waitingList.length);
  setText(
    'panelPatientHint',
    nextUp ? `Next in line: ${nextUp.token} (${nextUp.name})` : 'No patients currently waiting'
  );

  // TV Page Sync
  setText('tvNowServing', currentTokenStr);
  setText('tvWaitCount', waitingList.length);
  setText(
    'tvPatientName',
    activeDoc ? `Patient: ${activeDoc.name} (${activeDoc.city || 'Pilibhit'})` : 'Please wait for next call'
  );

  const tvUpcoming = document.getElementById('tvUpcomingList');
  if (tvUpcoming) {
    tvUpcoming.innerHTML = waitingList.slice(0, 5).map((w, idx) => `
      <div class="tv-up-item ${idx === 0 ? 'first' : ''}">
        <div>
          <strong style="color:#2dd4bf;font-size:1.3rem;">${w.token}</strong>
          <span style="color:#ffffff;font-size:0.98rem;margin-left:12px;">${w.name}</span>
        </div>
        <span style="font-size:0.74rem;font-weight:700;color:${idx === 0 ? '#5eead4' : '#94a3b8'};">
          ${idx === 0 ? 'NEXT IN LINE' : 'WAITING'}
        </span>
      </div>
    `).join('') || '<div style="color:#94a3b8;font-size:0.95rem;">No patients waiting right now.</div>';
  }

  renderStaffTable();
}

// Staff Panel Logic (admin.html)
function renderStaffTable() {
  const tbody = document.getElementById('staffTableBody');
  if (!tbody) return;

  const search = (document.getElementById('fltSearch')?.value || '').toLowerCase();
  const fltDate = document.getElementById('fltDate')?.value || '';
  const fltPay = document.getElementById('fltPayment')?.value || 'ALL';
  const fltSrc = document.getElementById('fltSource')?.value || 'ALL';
  const fltSt = document.getElementById('fltStatus')?.value || 'ALL';

  const filtered = queueData.filter(item => {
    const matchesSearch = !search ||
      item.name.toLowerCase().includes(search) ||
      item.phone.includes(search) ||
      item.token.toLowerCase().includes(search) ||
      (item.city || '').toLowerCase().includes(search);
    const matchesDate = !fltDate || item.date === fltDate;
    const matchesPay = fltPay === 'ALL' || item.payment === fltPay;
    const matchesSrc = fltSrc === 'ALL' || item.source === fltSrc;
    const matchesSt = fltSt === 'ALL' || item.status === fltSt;
    return matchesSearch && matchesDate && matchesPay && matchesSrc && matchesSt;
  });

  setText('stTotal', queueData.length);
  setText('stWaiting', queueData.filter(x => x.status === 'Waiting').length);
  setText('stPaidOnline', queueData.filter(x => x.payment === 'Paid Online').length);
  const totalRev = queueData
    .filter(x => x.payment === 'Paid Online' || x.payment === 'Paid Counter')
    .reduce((sum, x) => sum + Number(x.fee || 0), 0);
  setText('stRevenue', `₹${totalRev}`);

  tbody.innerHTML = filtered.map(item => {
    const stClass = item.status === 'Waiting' ? 'st-waiting' : (item.status === 'With Doctor' ? 'st-doctor' : 'st-done');
    const payClass = item.payment === 'Pay at Counter' ? 'badge-counter' : 'badge-paid';
    return `
      <tr>
        <td><strong>${item.token}</strong></td>
        <td><strong>${item.name}</strong><br><small style="color:#64748b;">${item.city || 'Pilibhit'} • ${item.visitType}</small></td>
        <td>${item.phone}</td>
        <td>${item.date}</td>
        <td>${item.source}</td>
        <td><span class="${payClass}">${item.payment}</span><br><small>₹${item.fee}</small></td>
        <td><span class="status-pill ${stClass}">${item.status}</span></td>
        <td>
          ${item.status === 'Waiting' ? `<button class="action-mini primary" onclick="setStatus('${item.id}','With Doctor')">Call In</button>` : ''}
          ${item.status === 'With Doctor' ? `<button class="action-mini gold" onclick="setStatus('${item.id}','Completed')">Done</button>` : ''}
          ${item.status !== 'Waiting' ? `<button class="action-mini" onclick="setStatus('${item.id}','Waiting')" title="Move back to Waiting">Undo</button>` : ''}
          ${item.payment === 'Pay at Counter' ? `<button class="action-mini" onclick="markPaid('${item.id}')">Mark Paid</button>` : ''}
          ${item.payment === 'Paid Counter' ? `<button class="action-mini" onclick="unmarkPaid('${item.id}')" title="Revert payment to pending">Unpay</button>` : ''}
          <button class="action-mini" onclick="viewItemReceipt('${item.id}')">Print Parcha</button>
        </td>
      </tr>
    `;
  }).join('') || '<tr><td colspan="8" style="text-align:center;color:#64748b;padding:24px;">No matching patients found.</td></tr>';
}

function setStatus(id, newStatus) {
  if (newStatus === 'With Doctor') {
    queueData.forEach(item => {
      if (item.status === 'With Doctor') item.status = 'Completed';
    });
  }
  const target = queueData.find(x => x.id === id);
  if (target) target.status = newStatus;
  saveQueue();
}

function markPaid(id) {
  const target = queueData.find(x => x.id === id);
  if (target) target.payment = 'Paid Counter';
  saveQueue();
}

function unmarkPaid(id) {
  const target = queueData.find(x => x.id === id);
  if (target) target.payment = 'Pay at Counter';
  saveQueue();
}

function callNextToken() {
  queueData.forEach(item => {
    if (item.status === 'With Doctor') item.status = 'Completed';
  });
  const next = queueData.find(x => x.status === 'Waiting');
  if (next) next.status = 'With Doctor';
  saveQueue();
}

function viewItemReceipt(id) {
  const target = queueData.find(x => x.id === id);
  if (target) showReceipt(target);
}

function resetDemoData() {
  queueData = getDefaultQueue();
  saveQueue();
}

function toggleQuickAdd() {
  const box = document.getElementById('quickAddBox');
  if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
}

const quickAddForm = document.getElementById('quickAddForm');
if (quickAddForm) {
  quickAddForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('qaName').value.trim();
    const phone = document.getElementById('qaPhone').value.trim();

    let hasError = false;
    if (!isValidName(name)) {
      setFieldError('qaName', 'errQaName', 'Valid name required (min 2 letters)');
      hasError = true;
    } else {
      setFieldError('qaName', 'errQaName', '');
    }

    if (!isValidIndianPhone(phone)) {
      setFieldError('qaPhone', 'errQaPhone', 'Valid 10-digit mobile required');
      hasError = true;
    } else {
      setFieldError('qaPhone', 'errQaPhone', '');
    }

    if (hasError) return;

    const nextNum = getNextTokenNumber();
    const visitType = document.getElementById('qaVisitType')?.value || 'New Patient';
    const fee = visitType === 'Follow-up' ? 300 : 500;
    const item = {
      id: 'RNCH-' + Math.floor(1000 + Math.random() * 9000),
      tokenNum: nextNum,
      token: `OPD-${nextNum}`,
      name,
      phone,
      city: document.getElementById('qaCity')?.value.trim() || 'Pilibhit',
      visitType,
      symptom: 'OPD Consultation',
      date: todayISO(),
      fee,
      source: document.getElementById('qaSource').value,
      payment: document.getElementById('qaPay').value,
      status: 'Waiting'
    };
    queueData.push(item);
    saveQueue();
    e.target.reset();
    const box = document.getElementById('quickAddBox');
    if (box) box.style.display = 'none';
  });
}

// Modal & Drawer Helpers
function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}

function toggleMobileMenu() {
  const drawer = document.getElementById('mobileDrawer');
  if (drawer) drawer.classList.toggle('open');
}

document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.classList.remove('open');
  });
});

// Cross-tab Real-time Sync (index.html <-> admin.html <-> tv.html)
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEY) {
    queueData = loadQueue();
    syncAllDisplays();
  }
});

if (syncChannel) {
  syncChannel.onmessage = () => {
    queueData = loadQueue();
    syncAllDisplays();
  };
}

// Live Clock for TV Display
if (document.getElementById('tvClock')) {
  const updateClock = () => {
    const now = new Date();
    setText('tvClock', now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    setText('tvDateLabel', now.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }));
  };
  updateClock();
  setInterval(updateClock, 10000);
  // Fallback poll for live TV tab
  setInterval(() => {
    queueData = loadQueue();
    syncAllDisplays();
  }, 3000);
}

// Initialize
const opdDateEl = document.getElementById('opdDate');
if (opdDateEl) {
  opdDateEl.value = todayISO();
  opdDateEl.min = todayISO();
}
setText('heroQueueDate', todayISO());
syncAllDisplays();

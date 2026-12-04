/* ==========================================================================
   Dr. Rakesh Neuro City Hospital (RNCH) — Concept V3 Shared Application Logic
   Storage: localStorage ('rnch_v3_queue') + BroadcastChannel ('rnch_v3_sync')
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'rnch_v3_queue';
  const LANG_KEY = 'rnch_v3_lang';
  const CHANNEL_NAME = 'rnch_v3_sync';

  const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;

  let currentLang = localStorage.getItem(LANG_KEY) || 'en';
  let pendingBooking = null;
  let selectedUpiApp = 'GPay';
  let lastActionSnapshot = null;

  function todayISO() {
    const d = new Date();
    const tzOffset = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - tzOffset).toISOString().split('T')[0];
  }

  function createSeedQueue() {
    const today = todayISO();
    return [
      {
        id: 'seed-11',
        token: 'OPD-11',
        tokenNum: 11,
        name: 'Maheshwari Devi',
        phone: '9837011223',
        age: 56,
        gender: 'Female',
        city: 'Pilibhit',
        visitType: 'new',
        fee: 500,
        paid: true,
        paymentMethod: 'UPI',
        txnRef: 'UPI-948211',
        source: 'Online',
        date: today,
        symptoms: 'Chronic migraine and dizziness',
        status: 'done',
        createdAt: Date.now() - 3600000
      },
      {
        id: 'seed-12',
        token: 'OPD-12',
        tokenNum: 12,
        name: 'Suresh Chandra',
        phone: '9758122334',
        age: 48,
        gender: 'Male',
        city: 'Bisalpur',
        visitType: 'new',
        fee: 500,
        paid: true,
        paymentMethod: 'UPI',
        txnRef: 'UPI-948212',
        source: 'Online',
        date: today,
        symptoms: 'Lower back pain radiating to left leg (Sciatica)',
        status: 'serving',
        createdAt: Date.now() - 2400000
      },
      {
        id: 'seed-13',
        token: 'OPD-13',
        tokenNum: 13,
        name: 'Aarti Verma',
        phone: '9412334455',
        age: 34,
        gender: 'Female',
        city: 'Puranpur',
        visitType: 'followup',
        fee: 300,
        paid: true,
        paymentMethod: 'Cash',
        txnRef: 'DESK-104',
        source: 'Walk-in',
        date: today,
        symptoms: 'EEG review for seizure control',
        status: 'waiting',
        createdAt: Date.now() - 1800000
      },
      {
        id: 'seed-14',
        token: 'OPD-14',
        tokenNum: 14,
        name: 'Rameshwar Dayal',
        phone: '9917445566',
        age: 62,
        gender: 'Male',
        city: 'Pilibhit',
        visitType: 'new',
        fee: 500,
        paid: false,
        paymentMethod: 'Pending',
        txnRef: '—',
        source: 'Call',
        date: today,
        symptoms: 'Post-stroke numbness and NCV evaluation',
        status: 'waiting',
        createdAt: Date.now() - 1200000
      },
      {
        id: 'seed-15',
        token: 'OPD-15',
        tokenNum: 15,
        name: 'Kamlesh Kumar',
        phone: '9897556677',
        age: 41,
        gender: 'Male',
        city: 'Barkhera',
        visitType: 'followup',
        fee: 300,
        paid: true,
        paymentMethod: 'UPI',
        txnRef: 'UPI-948215',
        source: 'Online',
        date: today,
        symptoms: 'Cervical slip disc follow-up',
        status: 'waiting',
        createdAt: Date.now() - 600000
      }
    ];
  }

  function loadQueue() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = createSeedQueue();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : createSeedQueue();
    } catch (_) {
      return createSeedQueue();
    }
  }

  function saveQueue(queue, skipSnapshot) {
    if (!skipSnapshot) {
      try {
        lastActionSnapshot = localStorage.getItem(STORAGE_KEY);
      } catch (_) {
        lastActionSnapshot = null;
      }
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
    if (channel) {
      channel.postMessage({ type: 'queue_updated', ts: Date.now() });
    }
    renderAll();
  }

  function getNextTokenNumber(queue) {
    const maxNum = queue.reduce((max, item) => Math.max(max, item.tokenNum || 10), 10);
    return maxNum + 1;
  }

  function formatToken(num) {
    return 'OPD-' + num;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function t(enText, hiText) {
    return currentLang === 'hi' ? hiText : enText;
  }

  /* ---------- Language Toggle ---------- */
  function setLang(lang) {
    currentLang = lang === 'hi' ? 'hi' : 'en';
    localStorage.setItem(LANG_KEY, currentLang);
    applyLanguage();
    renderAll();
  }

  function applyLanguage() {
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === currentLang);
    });
    document.querySelectorAll('[data-en][data-hi]').forEach((el) => {
      el.textContent = currentLang === 'hi' ? el.getAttribute('data-hi') : el.getAttribute('data-en');
    });
    updateBookingFeeLabel();
  }

  /* ---------- Modal Helpers ---------- */
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  }

  function toggleMobileMenu(forceState) {
    const drawer = document.getElementById('mobileDrawer');
    if (!drawer) return;
    if (typeof forceState === 'boolean') {
      drawer.classList.toggle('open', forceState);
    } else {
      drawer.classList.toggle('open');
    }
  }

  /* ---------- Patient Page: Form & Validation ---------- */
  function updateBookingFeeLabel() {
    const checked = document.querySelector('input[name="visitType"]:checked');
    const lbl = document.getElementById('bookSubmitLabel');
    if (!checked || !lbl) return;
    const isFollowup = checked.value === 'followup';
    const fee = isFollowup ? 300 : 500;
    lbl.textContent = t(
      `Proceed to Pay ₹${fee} via UPI & Generate Token`,
      `₹${fee} UPI पेमेंट करें व टोकन पाएं`
    );
  }

  function clearFieldError(inputId) {
    const input = document.getElementById(inputId);
    const err = document.getElementById('err-' + inputId);
    if (input) input.classList.remove('is-invalid');
    if (err) err.textContent = '';
  }

  function setFieldError(inputId, msg) {
    const input = document.getElementById(inputId);
    const err = document.getElementById('err-' + inputId);
    if (input) input.classList.add('is-invalid');
    if (err) err.textContent = msg;
  }

  function initPatientPage() {
    const dateInput = document.getElementById('opdDate');
    if (dateInput) {
      const today = todayISO();
      dateInput.value = today;
      dateInput.min = today;
    }

    const visitGroup = document.getElementById('visitTypeGroup');
    if (visitGroup) {
      visitGroup.addEventListener('change', () => {
        visitGroup.querySelectorAll('.visit-option').forEach((opt) => {
          const radio = opt.querySelector('input[type="radio"]');
          opt.classList.toggle('selected', Boolean(radio && radio.checked));
        });
        updateBookingFeeLabel();
      });
    }

    const form = document.getElementById('opdBookingForm');
    if (!form) return;

    ['patientName', 'patientPhone', 'patientAge', 'patientGender', 'opdDate', 'patientSymptoms'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => clearFieldError(id));
        el.addEventListener('change', () => clearFieldError(id));
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validatePatientForm()) return;

      const visitType = document.querySelector('input[name="visitType"]:checked')?.value || 'new';
      const fee = visitType === 'followup' ? 300 : 500;

      pendingBooking = {
        name: document.getElementById('patientName').value.trim(),
        phone: document.getElementById('patientPhone').value.trim(),
        age: Number(document.getElementById('patientAge').value),
        gender: document.getElementById('patientGender').value,
        date: document.getElementById('opdDate').value,
        city: document.getElementById('patientCity').value.trim() || 'Pilibhit',
        symptoms: document.getElementById('patientSymptoms').value.trim(),
        visitType,
        fee
      };

      const title = document.getElementById('payModalTitle');
      const summary = document.getElementById('payModalSummary');
      if (title) title.textContent = t(`Pay OPD Fee: ₹${fee}`, `OPD शुल्क भुगतान: ₹${fee}`);
      if (summary) {
        summary.textContent = `${pendingBooking.name} (${pendingBooking.age}/${pendingBooking.gender}) • ${pendingBooking.date}`;
      }
      openModal('upiModal');
    });
  }

  function validatePatientForm() {
    let firstInvalid = null;
    const fields = ['patientName', 'patientPhone', 'patientAge', 'patientGender', 'opdDate', 'patientSymptoms'];
    fields.forEach(clearFieldError);

    const name = document.getElementById('patientName').value.trim();
    const phone = document.getElementById('patientPhone').value.trim();
    const ageVal = document.getElementById('patientAge').value.trim();
    const age = Number(ageVal);
    const gender = document.getElementById('patientGender').value;
    const opdDate = document.getElementById('opdDate').value;
    const symptoms = document.getElementById('patientSymptoms').value.trim();

    function flag(id, enMsg, hiMsg) {
      setFieldError(id, t(enMsg, hiMsg));
      if (!firstInvalid) firstInvalid = document.getElementById(id);
    }

    if (name.length < 2) {
      flag('patientName', 'Enter valid patient full name (min 2 characters).', 'कृपया मरीज़ का पूरा नाम लिखें (कम से कम 2 अक्षर)।');
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      flag('patientPhone', 'Enter valid 10-digit Indian mobile number.', 'कृपया सही 10 अंकों का मोबाइल नंबर लिखें।');
    }
    if (!ageVal || Number.isNaN(age) || age < 1 || age > 110) {
      flag('patientAge', 'Enter valid age between 1 and 110.', 'कृपया 1 से 110 के बीच सही आयु लिखें।');
    }
    if (!gender) {
      flag('patientGender', 'Please select gender.', 'कृपया लिंग चुनें।');
    }
    if (!opdDate || opdDate < todayISO()) {
      flag('opdDate', 'Select today or an upcoming OPD date.', 'आज या आने वाली सही OPD दिनांक चुनें।');
    }
    if (symptoms.length < 3) {
      flag('patientSymptoms', 'Briefly describe symptoms or concern.', 'कृपया अपनी मुख्य समस्या संक्षेप में लिखें।');
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  function selectUpiApp(btn, appName) {
    selectedUpiApp = appName;
    document.querySelectorAll('#upiAppsGroup .upi-chip').forEach((chip) => chip.classList.remove('active'));
    if (btn) btn.classList.add('active');
  }

  function confirmDemoUpiPayment() {
    if (!pendingBooking) return;
    const queue = loadQueue();
    const tokenNum = getNextTokenNumber(queue);
    const token = formatToken(tokenNum);
    const txnRef = `UPI-${selectedUpiApp.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const record = {
      id: 'pt-' + Date.now(),
      token,
      tokenNum,
      name: pendingBooking.name,
      phone: pendingBooking.phone,
      age: pendingBooking.age,
      gender: pendingBooking.gender,
      city: pendingBooking.city,
      visitType: pendingBooking.visitType,
      fee: pendingBooking.fee,
      paid: true,
      paymentMethod: `UPI (${selectedUpiApp})`,
      txnRef,
      source: 'Online',
      date: pendingBooking.date,
      symptoms: pendingBooking.symptoms,
      status: 'waiting',
      createdAt: Date.now()
    };

    queue.push(record);
    saveQueue(queue);
    closeModal('upiModal');
    showDigitalReceipt(record);

    const form = document.getElementById('opdBookingForm');
    if (form) {
      form.reset();
      const dateInput = document.getElementById('opdDate');
      if (dateInput) dateInput.value = todayISO();
      const radioNew = document.querySelector('input[name="visitType"][value="new"]');
      if (radioNew) {
        radioNew.checked = true;
        document.querySelectorAll('.visit-option').forEach((opt, idx) => opt.classList.toggle('selected', idx === 0));
      }
      updateBookingFeeLabel();
    }
    pendingBooking = null;
  }

  function showDigitalReceipt(record) {
    document.getElementById('recToken').textContent = record.token;
    document.getElementById('recStatusBadge').textContent = `PAID VIA ${record.paymentMethod}`;
    document.getElementById('recName').textContent = record.name;
    document.getElementById('recPhone').textContent = record.phone;
    document.getElementById('recAgeGender').textContent = `${record.age} Yrs / ${record.gender}`;
    document.getElementById('recVisit').textContent = record.visitType === 'followup' ? 'Follow-up (₹300)' : 'New Patient (₹500)';
    document.getElementById('recDate').textContent = record.date;
    document.getElementById('recFee').textContent = `₹${record.fee}`;
    document.getElementById('recTxn').textContent = record.txnRef;

    const waText = encodeURIComponent(
      `Dr. Rakesh Neuro City Hospital, Pilibhit\n` +
      `OPD Token: ${record.token}\n` +
      `Patient: ${record.name} (${record.age}/${record.gender})\n` +
      `Date: ${record.date}\n` +
      `Fee Paid: ₹${record.fee} (${record.paymentMethod})\n` +
      `Txn Ref: ${record.txnRef}\n` +
      `Address: 01, Madhotanda Rd, Pilibhit | Ph: 8869883121`
    );
    const waLink = document.getElementById('recWhatsappLink');
    if (waLink) waLink.href = `https://wa.me/91${record.phone}?text=${waText}`;

    openModal('receiptModal');
  }

  function renderPatientQueue() {
    const queue = loadQueue();
    const serving = queue.find((item) => item.status === 'serving');
    const waiting = queue.filter((item) => item.status === 'waiting');
    const nextToken = formatToken(getNextTokenNumber(queue));
    const servingToken = serving ? serving.token : (waiting[0] ? waiting[0].token : 'OPD-—');

    ['navCurrentToken', 'heroNowServing', 'panelNowServing', 'mobileBarToken'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = servingToken;
    });

    ['heroNextToken', 'panelNextAvailable'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = nextToken;
    });

    const waitCountEl = document.getElementById('panelWaitingCount');
    if (waitCountEl) waitCountEl.textContent = String(waiting.length);

    const estWaitEl = document.getElementById('panelEstWait');
    if (estWaitEl) estWaitEl.textContent = `~${Math.max(5, waiting.length * 7)}m`;

    const hintEl = document.getElementById('panelPatientHint');
    if (hintEl) {
      hintEl.textContent = waiting[0]
        ? t(`Next in line: ${waiting[0].token}`, `अगला नंबर: ${waiting[0].token}`)
        : t('No patients waiting right now', 'अभी कोई मरीज़ प्रतीक्षा में नहीं है');
    }

    const listEl = document.getElementById('patientQueueList');
    if (listEl) {
      const visible = [...(serving ? [serving] : []), ...waiting].slice(0, 5);
      if (visible.length === 0) {
        listEl.innerHTML = `<div class="mini-queue-item"><span>${t('Queue is clear', 'कतार खाली है')}</span></div>`;
      } else {
        listEl.innerHTML = visible.map((item) => {
          const isServing = item.status === 'serving';
          const statusLabel = isServing ? t('In Consultation', 'परामर्श में') : t('Waiting', 'प्रतीक्षारत');
          return `
            <div class="mini-queue-item ${isServing ? 'serving' : ''}">
              <div>
                <strong style="color:${isServing ? '#22d3ee' : '#ffffff'};font-family:var(--font-display);">${escapeHtml(item.token)}</strong>
                <span style="color:#cbd5e1;margin-left:8px;">${escapeHtml(item.name)}</span>
              </div>
              <span style="font-size:0.74rem;font-weight:700;color:${isServing ? '#2dd4bf' : '#94a3b8'};">${statusLabel}</span>
            </div>
          `;
        }).join('');
      }
    }
  }

  /* ---------- Admin Panel Logic ---------- */
  function initAdminPage() {
    const wkDate = document.getElementById('wkDate');
    if (wkDate) wkDate.value = todayISO();

    const wkForm = document.getElementById('walkinForm');
    if (wkForm) {
      ['wkName', 'wkPhone', 'wkAge'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('input', () => clearFieldError(id));
      });

      wkForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearFieldError('wkName');
        clearFieldError('wkPhone');
        clearFieldError('wkAge');

        const name = document.getElementById('wkName').value.trim();
        const phone = document.getElementById('wkPhone').value.trim();
        const ageVal = document.getElementById('wkAge').value.trim();
        const age = Number(ageVal);
        let valid = true;

        if (name.length < 2) {
          setFieldError('wkName', 'Enter valid name.');
          valid = false;
        }
        if (!/^[6-9]\d{9}$/.test(phone)) {
          setFieldError('wkPhone', 'Enter 10-digit mobile.');
          valid = false;
        }
        if (!ageVal || Number.isNaN(age) || age < 1 || age > 110) {
          setFieldError('wkAge', 'Age 1–110 required.');
          valid = false;
        }
        if (!valid) return;

        const visitType = document.getElementById('wkVisitType').value;
        const fee = visitType === 'followup' ? 300 : 500;
        const paid = document.getElementById('wkPaid').value === 'true';
        const queue = loadQueue();
        const tokenNum = getNextTokenNumber(queue);

        queue.push({
          id: 'wk-' + Date.now(),
          token: formatToken(tokenNum),
          tokenNum,
          name,
          phone,
          age,
          gender: document.getElementById('wkGender').value,
          city: 'Pilibhit',
          visitType,
          fee,
          paid,
          paymentMethod: paid ? 'Cash/Desk' : 'Pending',
          txnRef: paid ? `DESK-${Math.floor(100 + Math.random() * 900)}` : '—',
          source: document.getElementById('wkSource').value,
          date: document.getElementById('wkDate').value || todayISO(),
          symptoms: document.getElementById('wkSymptoms').value.trim() || 'OPD Consultation',
          status: 'waiting',
          createdAt: Date.now()
        });

        saveQueue(queue);
        wkForm.reset();
        if (wkDate) wkDate.value = todayISO();
        closeModal('walkinModal');
      });
    }
  }

  function renderAdmin() {
    const tbody = document.getElementById('adminTableBody');
    if (!tbody) return;

    const queue = loadQueue();
    const serving = queue.find((p) => p.status === 'serving');
    const waiting = queue.filter((p) => p.status === 'waiting');
    const done = queue.filter((p) => p.status === 'done');
    const paidItems = queue.filter((p) => p.paid);
    const revenue = paidItems.reduce((sum, p) => sum + (p.fee || 0), 0);

    document.getElementById('kpiServing').textContent = serving ? serving.token : '—';
    document.getElementById('kpiWaiting').textContent = String(waiting.length);
    document.getElementById('kpiDone').textContent = String(done.length);
    document.getElementById('kpiTotal').textContent = String(queue.length);
    document.getElementById('kpiPaidRatio').textContent = `${paidItems.length} / ${queue.length - paidItems.length}`;
    document.getElementById('kpiRevenue').textContent = `₹${revenue}`;

    const search = (document.getElementById('adminSearch')?.value || '').trim().toLowerCase();
    const dateFilter = document.getElementById('filterDate')?.value || '';
    const payFilter = document.getElementById('filterPayment')?.value || 'all';
    const srcFilter = document.getElementById('filterSource')?.value || 'all';
    const statusFilter = document.getElementById('filterStatus')?.value || 'all';

    const filtered = queue.filter((item) => {
      if (search) {
        const hay = `${item.token} ${item.name} ${item.phone} ${item.symptoms}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      if (dateFilter && item.date !== dateFilter) return false;
      if (payFilter === 'paid' && !item.paid) return false;
      if (payFilter === 'unpaid' && item.paid) return false;
      if (srcFilter !== 'all' && item.source !== srcFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      return true;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:28px;color:#64748b;">No matching patients found.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map((p) => {
      const statusBadge =
        p.status === 'serving' ? '<span class="badge badge-serving">In Consultation</span>' :
        p.status === 'done' ? '<span class="badge badge-done">Done</span>' :
        '<span class="badge badge-waiting">Waiting</span>';

      const payBadge = p.paid
        ? `<span class="badge badge-paid">Paid (${escapeHtml(p.paymentMethod)})</span>`
        : '<span class="badge badge-unpaid">Unpaid</span>';

      return `
        <tr>
          <td><strong style="font-family:var(--font-display);color:#0891b2;">${escapeHtml(p.token)}</strong></td>
          <td>
            <div style="font-weight:700;color:#0f172a;">${escapeHtml(p.name)}</div>
            <div style="font-size:0.78rem;color:#64748b;">${escapeHtml(p.phone)} • ${p.age}y / ${escapeHtml(p.gender)}</div>
            <div style="font-size:0.76rem;color:#475569;">${escapeHtml(p.symptoms)}</div>
          </td>
          <td>
            <div style="font-weight:600;">${escapeHtml(p.source)}</div>
            <div style="font-size:0.78rem;color:#64748b;">${escapeHtml(p.date)}</div>
          </td>
          <td>
            <div style="font-weight:700;">₹${p.fee}</div>
            <div style="font-size:0.76rem;color:#64748b;">${p.visitType === 'followup' ? 'Follow-up' : 'New Patient'}</div>
          </td>
          <td>${payBadge}</td>
          <td>${statusBadge}</td>
          <td>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${p.status === 'waiting' ? `<button type="button" class="btn btn-primary btn-sm" onclick="RNCH.setStatus('${p.id}', 'serving')">Call In</button>` : ''}
              ${p.status === 'serving' ? `<button type="button" class="btn btn-outline btn-sm" onclick="RNCH.setStatus('${p.id}', 'done')">Done</button>` : ''}
              ${p.status !== 'waiting' ? `<button type="button" class="btn btn-outline btn-sm" onclick="RNCH.setStatus('${p.id}', 'waiting')">Undo</button>` : ''}
              <button type="button" class="btn btn-outline btn-sm" onclick="RNCH.togglePaid('${p.id}')">${p.paid ? 'Unpay' : 'Mark Paid'}</button>
              <button type="button" class="btn btn-outline btn-sm" onclick="RNCH.printParcha('${p.id}')">Print Parcha</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function callNext() {
    const queue = loadQueue();
    const current = queue.find((p) => p.status === 'serving');
    if (current) current.status = 'done';
    const next = queue.find((p) => p.status === 'waiting');
    if (next) next.status = 'serving';
    saveQueue(queue);
  }

  function setStatus(id, status) {
    const queue = loadQueue();
    if (status === 'serving') {
      queue.forEach((p) => {
        if (p.status === 'serving') p.status = 'done';
      });
    }
    const target = queue.find((p) => p.id === id);
    if (target) target.status = status;
    saveQueue(queue);
  }

  function togglePaid(id) {
    const queue = loadQueue();
    const target = queue.find((p) => p.id === id);
    if (!target) return;
    target.paid = !target.paid;
    target.paymentMethod = target.paid ? 'Cash/Desk' : 'Pending';
    target.txnRef = target.paid ? `DESK-${Math.floor(100 + Math.random() * 900)}` : '—';
    saveQueue(queue);
  }

  function printParcha(id) {
    const queue = loadQueue();
    const p = queue.find((item) => item.id === id);
    if (!p) return;
    document.getElementById('parchaToken').textContent = p.token;
    document.getElementById('parchaName').textContent = p.name;
    document.getElementById('parchaDate').textContent = p.date;
    document.getElementById('parchaAgeGender').textContent = `${p.age} Yrs / ${p.gender}`;
    document.getElementById('parchaPhone').textContent = p.phone;
    document.getElementById('parchaFeeStatus').textContent = p.paid ? `PAID ₹${p.fee} (${p.paymentMethod})` : `UNPAID ₹${p.fee}`;
    document.getElementById('parchaSymptoms').textContent = p.symptoms;
    openModal('parchaModal');
  }

  function resetDemo() {
    const seed = createSeedQueue();
    saveQueue(seed);
  }

  /* ---------- TV Display Logic ---------- */
  function initTvPage() {
    updateTvClock();
    setInterval(updateTvClock, 1000);
  }

  function updateTvClock() {
    const clockEl = document.getElementById('tvClock');
    const dateEl = document.getElementById('tvDate');
    if (!clockEl || !dateEl) return;
    const now = new Date();
    clockEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    dateEl.textContent = now.toLocaleDateString([], { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
  }

  function renderTvDisplay() {
    const tokenEl = document.getElementById('tvNowToken');
    if (!tokenEl) return;

    const queue = loadQueue();
    const serving = queue.find((p) => p.status === 'serving');
    const waiting = queue.filter((p) => p.status === 'waiting');
    const done = queue.filter((p) => p.status === 'done');

    tokenEl.textContent = serving ? serving.token : (waiting[0] ? waiting[0].token : 'OPD-—');
    document.getElementById('tvNowName').textContent = serving
      ? serving.name
      : (waiting[0] ? waiting[0].name : t('OPD Ready', 'OPD तैयार है'));
    document.getElementById('tvNowMeta').textContent = serving
      ? `${serving.visitType === 'followup' ? t('Follow-up', 'पुनः जांच') : t('New Consultation', 'नया परामर्श')} • ${serving.city || 'Pilibhit'}`
      : t('Please wait for next announcement', 'कृपया अगली घोषणा की प्रतीक्षा करें');

    document.getElementById('tvWaitingCount').textContent = String(waiting.length);
    document.getElementById('tvDoneCount').textContent = String(done.length);

    const listEl = document.getElementById('tvQueueList');
    if (listEl) {
      const upcoming = waiting.slice(0, 5);
      if (upcoming.length === 0) {
        listEl.innerHTML = `<div class="tv-queue-row"><span>${t('No patients waiting in queue', 'कतार में कोई मरीज़ प्रतीक्षारत नहीं है')}</span></div>`;
      } else {
        listEl.innerHTML = upcoming.map((p, idx) => `
          <div class="tv-queue-row">
            <div>
              <strong style="color:#22d3ee;font-family:var(--font-display);font-size:1.25rem;">${escapeHtml(p.token)}</strong>
              <span style="margin-left:12px;font-weight:600;">${escapeHtml(p.name)}</span>
            </div>
            <span style="font-size:0.85rem;color:${idx === 0 ? '#2dd4bf' : '#94a3b8'};font-weight:700;">
              ${idx === 0 ? t('NEXT UP', 'अगला नंबर') : t('WAITING', 'प्रतीक्षारत')}
            </span>
          </div>
        `).join('');
      }
    }
  }

  function renderAll() {
    renderPatientQueue();
    renderAdmin();
    renderTvDisplay();
  }

  /* ---------- Cross-Tab Sync ---------- */
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) renderAll();
    if (e.key === LANG_KEY) {
      currentLang = e.newValue || 'en';
      applyLanguage();
      renderAll();
    }
  });

  if (channel) {
    channel.addEventListener('message', (e) => {
      if (e.data && e.data.type === 'queue_updated') {
        renderAll();
      }
    });
  }

  /* ---------- Bootstrap ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    applyLanguage();
    if (page === 'patient') initPatientPage();
    if (page === 'admin') initAdminPage();
    if (page === 'tv') initTvPage();
    renderAll();
  });

  window.RNCH = {
    setLang,
    openModal,
    closeModal,
    toggleMobileMenu,
    selectUpiApp,
    confirmDemoUpiPayment,
    renderAdmin,
    callNext,
    setStatus,
    togglePaid,
    printParcha,
    resetDemo
  };
})();

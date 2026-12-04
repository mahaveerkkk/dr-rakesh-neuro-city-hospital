/* ==========================================================================
   RNCH Concept V1: Shared Clinical Queue, Bilingual & Booking Engine
   Storage Key: 'rnch_v1_queue' | Sync Channel: 'rnch_v1_sync'
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'rnch_v1_queue';
  const LANG_KEY = 'rnch_v1_lang';
  const CHANNEL_NAME = 'rnch_v1_sync';

  const syncChannel = typeof BroadcastChannel !== 'undefined'
    ? new BroadcastChannel(CHANNEL_NAME)
    : null;

  // --------------------------------------------------------------------------
  // Date & Formatting Helpers
  // --------------------------------------------------------------------------
  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatTimeShort(date) {
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // --------------------------------------------------------------------------
  // Bilingual Dictionary (EN / HI)
  // --------------------------------------------------------------------------
  const I18N = {
    en: {
      utility_emergency: '24x7 Neuro & Trauma Emergency',
      utility_hours: 'Open 24 Hours',
      nav_treatments: 'Treatments',
      nav_doctor: 'Dr. Rakesh Singh',
      nav_facilities: 'ICU & Facilities',
      nav_press: 'In The News',
      nav_book: 'Book OPD',
      nav_location: 'Location',
      hero_eyebrow: 'Pilibhit Premier Neuro & Spine Centre',
      hero_title: 'Specialized Brain, Spine & Trauma Care — 24 Hours a Day.',
      hero_desc: 'Led by Dr. Rakesh Singh (MBBS, MS, DNBss — Former Neurosurgeon at Max, B.L. Kapur & GTB Hospital, Delhi), delivering evidence-based neurosurgery and critical care in Pilibhit.',
      cta_book_opd: 'Book OPD Appointment',
      cta_call_emergency: 'Call 24x7 Emergency',
      stat_google_reviews: '407+ Google Reviews',
      stat_justdial_reviews: '70+ Verified Reviews',
      stat_open_24: 'Emergency & Neuro ICU',
      doc_badge_role: 'Chief Neurosurgeon',
      doc_badge_exp: 'Delhi Tertiary Care Alumni',
      doc_creds: 'MBBS, MS, DNBss — Neurosurgeon',
      doc_alumni: 'Former Neurosurgeon at Max Super Speciality, B.L. Kapur Memorial & GTB Hospital, Delhi.',
      sec_treat_eyebrow: 'Clinical Specialties',
      sec_treat_title: 'Comprehensive Brain, Spine & Nerve Treatments',
      sec_treat_sub: 'Surgical and non-surgical management for acute neurological emergencies, chronic spine disorders, and trauma.',
      sec_fac_eyebrow: 'Critical Care Infrastructure',
      sec_fac_title: '24x7 Neuro ICU, Ventilator & Neuro-Diagnostics',
      sec_fac_sub: 'Equipped for rapid stabilization of stroke, head injury, and post-operative neurosurgical recovery.',
      sec_press_eyebrow: 'In The News',
      sec_press_title: 'Life-Saving Neurosurgical Cases in Regional Press',
      sec_press_sub: 'Documented emergency interventions from Pilibhit and surrounding districts.',
      sec_book_eyebrow: 'Online OPD Registration',
      sec_book_title: 'Book Your OPD Consultation Token',
      sec_book_sub: 'Instant token generation with transparent consultation fees and UPI demo checkout.',
      lbl_patient_name: 'Patient Full Name',
      lbl_phone: '10-Digit Mobile Number',
      lbl_age: 'Age (Years)',
      lbl_date: 'Preferred OPD Date',
      lbl_visit_type: 'Consultation Type',
      lbl_symptoms: 'Primary Complaint / Symptoms (Optional)',
      fee_new_title: 'New Consultation',
      fee_new_desc: 'First-time OPD evaluation',
      fee_followup_title: 'Follow-up Visit',
      fee_followup_desc: 'Within follow-up window',
      btn_proceed_booking: 'Proceed to Token & Payment',
      queue_live_title: 'Live OPD Queue Status',
      queue_now_serving: 'Now Serving Token',
      queue_waiting_count: 'Patients Waiting Today',
      sec_loc_eyebrow: 'Visit The Hospital',
      sec_loc_title: 'Location, Helplines & 24x7 Access',
      footer_rights: 'Dr. Rakesh Neuro City Hospital, Pilibhit. All rights reserved.',
      mob_call: 'Emergency',
      mob_book: 'Book OPD',
      mob_map: 'Directions'
    },
    hi: {
      utility_emergency: '24x7 न्यूरो एवं ट्रॉमा इमरजेंसी',
      utility_hours: '24 घंटे खुला',
      nav_treatments: 'उपचार',
      nav_doctor: 'डॉ. राकेश सिंह',
      nav_facilities: 'आईसीयू एवं सुविधाएं',
      nav_press: 'समाचारों में',
      nav_book: 'ओपीडी बुकिंग',
      nav_location: 'पता व संपर्क',
      hero_eyebrow: 'पीलीभीत का प्रमुख न्यूरो एवं स्पाइन केंद्र',
      hero_title: 'मस्तिष्क, रीढ़ और ट्रॉमा की विशेषज्ञ देखभाल — 24 घंटे उपलब्ध।',
      hero_desc: 'डॉ. राकेश सिंह (MBBS, MS, DNBss — पूर्व न्यूरोसर्जन, मैक्स, बी.एल. कपूर और जीटीबी हॉस्पिटल, दिल्ली) के नेतृत्व में पीलीभीत में विश्वसनीय न्यूरोसर्जरी एवं क्रिटिकल केयर।',
      cta_book_opd: 'ओपीडी अपॉइंटमेंट बुक करें',
      cta_call_emergency: '24x7 इमरजेंसी कॉल',
      stat_google_reviews: '407+ गूगल समीक्षाएं',
      stat_justdial_reviews: '70+ सत्यापित समीक्षाएं',
      stat_open_24: 'इमरजेंसी व न्यूरो आईसीयू',
      doc_badge_role: 'प्रमुख न्यूरोसर्जन',
      doc_badge_exp: 'दिल्ली के प्रमुख अस्पतालों का अनुभव',
      doc_creds: 'MBBS, MS, DNBss — न्यूरोसर्जन',
      doc_alumni: 'पूर्व न्यूरोसर्जन — मैक्स, बी.एल. कपूर एवं जीटीबी हॉस्पिटल, दिल्ली।',
      sec_treat_eyebrow: 'चिकित्सा विशेषज्ञता',
      sec_treat_title: 'मस्तिष्क, रीढ़ और नसों का संपूर्ण उपचार',
      sec_treat_sub: 'आपातकालीन न्यूरोलॉजिकल स्थितियों, रीढ़ के रोगों और ट्रॉमा का सर्जिकल व नॉन-सर्जिकल इलाज।',
      sec_fac_eyebrow: 'क्रिटिकल केयर इंफ्रास्ट्रक्चर',
      sec_fac_title: '24x7 न्यूरो आईसीयू, वेंटिलेटर और डायग्नोस्टिक्स',
      sec_fac_sub: 'ब्रेन स्ट्रोक, हेड इंजरी और ऑपरेशन के बाद त्वरित देखभाल के लिए आधुनिक सुविधाएं।',
      sec_press_eyebrow: 'समाचारों में',
      sec_press_title: 'क्षेत्रीय समाचार पत्रों में जीवन रक्षक मामले',
      sec_press_sub: 'पीलीभीत और आसपास के क्षेत्रों के जटिल न्यूरोसर्जरी मामलों की रिपोर्ट।',
      sec_book_eyebrow: 'ऑनलाइन ओपीडी पंजीकरण',
      sec_book_title: 'अपना ओपीडी परामर्श टोकन बुक करें',
      sec_book_sub: 'पारदर्शी परामर्श शुल्क और यूपीआई डेमो भुगतान के साथ तुरंत डिजिटल टोकन प्राप्त करें।',
      lbl_patient_name: 'रोगी का पूरा नाम',
      lbl_phone: '10-अंकीय मोबाइल नंबर',
      lbl_age: 'उम्र (वर्ष)',
      lbl_date: 'ओपीडी की तारीख',
      lbl_visit_type: 'परामर्श प्रकार',
      lbl_symptoms: 'मुख्य समस्या / लक्षण (वैकल्पिक)',
      fee_new_title: 'नया परामर्श',
      fee_new_desc: 'पहली बार ओपीडी जांच',
      fee_followup_title: 'फॉलो-अप विजिट',
      fee_followup_desc: 'दोबारा परामर्श शुल्क',
      btn_proceed_booking: 'टोकन व भुगतान के लिए आगे बढ़ें',
      queue_live_title: 'लाइव ओपीडी कतार स्थिति',
      queue_now_serving: 'वर्तमान टोकन',
      queue_waiting_count: 'आज प्रतीक्षारत रोगी',
      sec_loc_eyebrow: 'अस्पताल पता',
      sec_loc_title: 'स्थान, हेल्पलाइन और 24x7 सेवा',
      footer_rights: 'डॉ. राकेश न्यूरोसिटी हॉस्पिटल, पीलीभीत। सर्वाधिकार सुरक्षित।',
      mob_call: 'इमरजेंसी',
      mob_book: 'ओपीडी बुक',
      mob_map: 'रास्ता देखें'
    }
  };

  function getLang() {
    return localStorage.getItem(LANG_KEY) === 'hi' ? 'hi' : 'en';
  }

  function applyLanguage(lang) {
    const activeLang = lang === 'hi' ? 'hi' : 'en';
    localStorage.setItem(LANG_KEY, activeLang);
    document.documentElement.lang = activeLang === 'hi' ? 'hi' : 'en';

    const dict = I18N[activeLang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === activeLang);
    });
  }

  function initLanguageToggle() {
    applyLanguage(getLang());
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyLanguage(btn.getAttribute('data-lang'));
      });
    });
  }

  // --------------------------------------------------------------------------
  // Queue Store & BroadcastChannel Sync
  // --------------------------------------------------------------------------
  function getSeedQueue() {
    const today = getTodayISO();
    return [
      {
        id: 'rnch-101',
        token: 'OPD-01',
        name: 'Rajeshwari Devi',
        age: '58',
        phone: '9837011223',
        date: today,
        visitType: 'new',
        fee: 500,
        paymentStatus: 'paid',
        source: 'Walk-in',
        status: 'done',
        symptoms: 'Severe migraine & vertigo',
        createdAt: '09:15 AM'
      },
      {
        id: 'rnch-102',
        token: 'OPD-02',
        name: 'Mahendra Pal Singh',
        age: '46',
        phone: '9412544332',
        date: today,
        visitType: 'followup',
        fee: 300,
        paymentStatus: 'paid',
        source: 'Online',
        status: 'serving',
        symptoms: 'Post-op L4-L5 slip disc review',
        createdAt: '09:40 AM'
      },
      {
        id: 'rnch-103',
        token: 'OPD-03',
        name: 'Farhan Khan',
        age: '34',
        phone: '8869812345',
        date: today,
        visitType: 'new',
        fee: 500,
        paymentStatus: 'unpaid',
        source: 'Call',
        status: 'waiting',
        symptoms: 'Cervical neck pain radiating to arm',
        createdAt: '10:05 AM'
      },
      {
        id: 'rnch-104',
        token: 'OPD-04',
        name: 'Sunita Agarwal',
        age: '62',
        phone: '9758099887',
        date: today,
        visitType: 'new',
        fee: 500,
        paymentStatus: 'paid',
        source: 'Online',
        status: 'waiting',
        symptoms: 'Left-sided weakness & stroke follow-up',
        createdAt: '10:20 AM'
      },
      {
        id: 'rnch-105',
        token: 'OPD-05',
        name: 'Harpreet Singh',
        age: '29',
        phone: '7017455661',
        date: today,
        visitType: 'followup',
        fee: 300,
        paymentStatus: 'unpaid',
        source: 'Walk-in',
        status: 'waiting',
        symptoms: 'Head injury suture removal',
        createdAt: '10:35 AM'
      }
    ];
  }

  function loadQueue() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = getSeedQueue();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : getSeedQueue();
    } catch (e) {
      return getSeedQueue();
    }
  }

  function saveQueue(queue) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
    if (syncChannel) {
      syncChannel.postMessage({ type: 'queue_updated', timestamp: Date.now() });
    }
  }

  function nextTokenNumber(queue, dateStr) {
    const sameDay = queue.filter((item) => item.date === dateStr);
    let maxNum = 0;
    sameDay.forEach((item) => {
      const match = String(item.token || '').match(/(\d+)$/);
      if (match) {
        const n = parseInt(match[1], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    return `OPD-${String(maxNum + 1).padStart(2, '0')}`;
  }

  // --------------------------------------------------------------------------
  // Strict Inline Form Validation
  // --------------------------------------------------------------------------
  function validateBookingFields(fields) {
    const errors = {};
    const nameVal = (fields.name || '').trim();
    const letterMatches = nameVal.match(/[A-Za-z\u0900-\u097F]/g) || [];
    if (letterMatches.length < 2) {
      errors.name = 'Please enter a valid patient name (at least 2 letters).';
    }

    const phoneVal = (fields.phone || '').trim();
    if (!/^[6-9]\d{9}$/.test(phoneVal)) {
      errors.phone = 'Enter a valid 10-digit Indian mobile number starting with 6-9.';
    }

    const dateVal = (fields.date || '').trim();
    const today = getTodayISO();
    if (!dateVal || dateVal < today) {
      errors.date = 'Appointment date must be today or a future date.';
    }

    if (fields.age !== undefined && fields.age !== '') {
      const ageNum = Number(fields.age);
      if (!Number.isFinite(ageNum) || ageNum < 0 || ageNum > 120) {
        errors.age = 'Age must be between 0 and 120.';
      }
    }

    return errors;
  }

  function showFieldError(inputEl, errorEl, message) {
    if (!inputEl || !errorEl) return;
    if (message) {
      inputEl.classList.add('is-invalid');
      errorEl.textContent = message;
      errorEl.classList.add('visible');
    } else {
      inputEl.classList.remove('is-invalid');
      errorEl.textContent = '';
      errorEl.classList.remove('visible');
    }
  }

  // --------------------------------------------------------------------------
  // Patient Website (index.html)
  // --------------------------------------------------------------------------
  function initPatientPage() {
    const form = document.getElementById('opdBookingForm');
    if (!form) return;

    const nameInput = document.getElementById('patientName');
    const phoneInput = document.getElementById('patientPhone');
    const ageInput = document.getElementById('patientAge');
    const dateInput = document.getElementById('opdDate');
    const symptomsInput = document.getElementById('patientSymptoms');

    const nameErr = document.getElementById('errName');
    const phoneErr = document.getElementById('errPhone');
    const ageErr = document.getElementById('errAge');
    const dateErr = document.getElementById('errDate');

    const today = getTodayISO();
    dateInput.min = today;
    if (!dateInput.value) dateInput.value = today;

    // Live queue preview widget on index.html
    function renderLiveQueuePreview() {
      const queue = loadQueue().filter((q) => q.date === getTodayISO());
      const serving = queue.find((q) => q.status === 'serving');
      const waiting = queue.filter((q) => q.status === 'waiting');

      const tokenEl = document.getElementById('liveServingToken');
      const nameEl = document.getElementById('liveServingName');
      const waitEl = document.getElementById('liveWaitingCount');

      if (tokenEl) tokenEl.textContent = serving ? serving.token : '---';
      if (nameEl) nameEl.textContent = serving ? serving.name : 'OPD Ready for Next Patient';
      if (waitEl) waitEl.textContent = String(waiting.length);
    }

    renderLiveQueuePreview();
    if (syncChannel) {
      syncChannel.addEventListener('message', renderLiveQueuePreview);
    }
    window.addEventListener('storage', renderLiveQueuePreview);

    // Clear inline errors on input
    [
      [nameInput, nameErr],
      [phoneInput, phoneErr],
      [ageInput, ageErr],
      [dateInput, dateErr]
    ].forEach(([inp, err]) => {
      if (inp) {
        inp.addEventListener('input', () => showFieldError(inp, err, ''));
      }
    });

    // Modals
    const upiModal = document.getElementById('upiModal');
    const receiptModal = document.getElementById('receiptModal');
    let pendingBooking = null;
    let lastCompletedBooking = null;

    function openModal(modal) {
      if (modal) modal.classList.add('open');
    }
    function closeModal(modal) {
      if (modal) modal.classList.remove('open');
    }

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeModal(upiModal);
        closeModal(receiptModal);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const visitRadio = form.querySelector('input[name="visitType"]:checked');
      const visitType = visitRadio ? visitRadio.value : 'new';
      const fee = visitType === 'followup' ? 300 : 500;

      const payload = {
        name: nameInput.value,
        phone: phoneInput.value,
        age: ageInput.value,
        date: dateInput.value,
        visitType,
        fee,
        symptoms: symptomsInput.value.trim()
      };

      const errors = validateBookingFields(payload);
      showFieldError(nameInput, nameErr, errors.name || '');
      showFieldError(phoneInput, phoneErr, errors.phone || '');
      showFieldError(ageInput, ageErr, errors.age || '');
      showFieldError(dateInput, dateErr, errors.date || '');

      if (Object.keys(errors).length > 0) {
        return;
      }

      pendingBooking = payload;
      document.getElementById('upiAmountDisplay').textContent = `Rs. ${fee}`;
      document.getElementById('upiPatientDisplay').textContent = payload.name.trim();
      openModal(upiModal);
    });

    function finalizeBooking(paymentStatus) {
      if (!pendingBooking) return;
      const queue = loadQueue();
      const token = nextTokenNumber(queue, pendingBooking.date);
      const entry = {
        id: 'rnch-' + Date.now(),
        token,
        name: pendingBooking.name.trim(),
        age: pendingBooking.age ? String(pendingBooking.age).trim() : '--',
        phone: pendingBooking.phone.trim(),
        date: pendingBooking.date,
        visitType: pendingBooking.visitType,
        fee: pendingBooking.fee,
        paymentStatus,
        source: 'Online',
        status: 'waiting',
        symptoms: pendingBooking.symptoms || 'OPD Consultation',
        createdAt: formatTimeShort(new Date())
      };

      queue.push(entry);
      saveQueue(queue);
      renderLiveQueuePreview();

      lastCompletedBooking = entry;
      pendingBooking = null;
      closeModal(upiModal);

      // Populate Receipt Modal
      document.getElementById('recToken').textContent = entry.token;
      document.getElementById('recName').textContent = entry.name;
      document.getElementById('recPhone').textContent = entry.phone;
      document.getElementById('recDate').textContent = entry.date;
      document.getElementById('recType').textContent =
        entry.visitType === 'followup' ? 'Follow-up (Rs. 300)' : 'New Consultation (Rs. 500)';
      document.getElementById('recPayment').textContent =
        entry.paymentStatus === 'paid' ? 'PAID (UPI Demo)' : 'PAY AT COUNTER';
      openModal(receiptModal);

      form.reset();
      dateInput.value = getTodayISO();
    }

    const btnSimulateUpi = document.getElementById('btnSimulateUpi');
    const btnPayCounter = document.getElementById('btnPayCounter');
    if (btnSimulateUpi) {
      btnSimulateUpi.addEventListener('click', () => finalizeBooking('paid'));
    }
    if (btnPayCounter) {
      btnPayCounter.addEventListener('click', () => finalizeBooking('unpaid'));
    }

    const btnPrintReceipt = document.getElementById('btnPrintReceipt');
    if (btnPrintReceipt) {
      btnPrintReceipt.addEventListener('click', () => {
        if (lastCompletedBooking) printParchaWindow(lastCompletedBooking);
      });
    }

    const btnWhatsappReceipt = document.getElementById('btnWhatsappReceipt');
    if (btnWhatsappReceipt) {
      btnWhatsappReceipt.addEventListener('click', () => {
        if (!lastCompletedBooking) return;
        const b = lastCompletedBooking;
        const text = [
          '*Dr. Rakesh Neuro City Hospital, Pilibhit*',
          `OPD Token: *${b.token}*`,
          `Patient: ${b.name}`,
          `Date: ${b.date}`,
          `Visit: ${b.visitType === 'followup' ? 'Follow-up (Rs. 300)' : 'New Consultation (Rs. 500)'}`,
          `Payment: ${b.paymentStatus === 'paid' ? 'Paid' : 'Pay at Counter'}`,
          'Address: 01, Madhotanda Rd, near Gahuniya Railway Crossing, Pilibhit'
        ].join('\n');
        const url = `https://wa.me/918869883121?text=${encodeURIComponent(text)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    }
  }

  // --------------------------------------------------------------------------
  // Printable Clinical Parcha / Receipt
  // --------------------------------------------------------------------------
  function printParchaWindow(item) {
    const win = window.open('', '_blank', 'width=760,height=900');
    if (!win) {
      window.print();
      return;
    }
    const feeLabel = item.visitType === 'followup' ? 'Follow-up — Rs. 300' : 'New Consultation — Rs. 500';
    const payLabel = item.paymentStatus === 'paid' ? 'PAID' : 'UNPAID (Pay at Counter)';
    win.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>OPD Parcha - ${escapeHtml(item.token)}</title>
<style>
  body { font-family: Arial, sans-serif; color: #0f172a; margin: 28px; }
  .header { border-bottom: 2px solid #0f172a; padding-bottom: 12px; display: flex; justify-content: space-between; align-items: flex-start; }
  .h-title { font-size: 20px; font-weight: 700; margin: 0; }
  .h-sub { font-size: 12px; color: #475569; margin: 4px 0 0; }
  .token-box { border: 2px solid #0d9488; padding: 8px 16px; text-align: center; border-radius: 6px; }
  .token-val { font-size: 22px; font-weight: 700; color: #0f766e; }
  .meta-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 16px 0; padding: 12px; background: #f8fafc; border: 1px solid #e2e8f0; font-size: 13px; }
  .rx-area { border: 1px solid #cbd5e1; min-height: 440px; padding: 16px; margin-top: 14px; }
  .rx-symbol { font-size: 24px; font-weight: 700; color: #0f172a; }
  .footer { margin-top: 20px; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; border-top: 1px solid #e2e8f0; padding-top: 8px; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <p class="h-title">Dr. Rakesh Neuro City Hospital</p>
      <p class="h-sub"><strong>Dr. Rakesh Singh</strong> (MBBS, MS, DNBss — Neurosurgeon)</p>
      <p class="h-sub">Former Neurosurgeon: Max, B.L. Kapur &amp; GTB Hospital, Delhi</p>
      <p class="h-sub">01, Madhotanda Rd, near Gahuniya Railway Crossing, Pilibhit | Ph: 8869883121, 8474913803</p>
    </div>
    <div class="token-box">
      <div style="font-size:11px;text-transform:uppercase;color:#475569;">OPD Token</div>
      <div class="token-val">${escapeHtml(item.token)}</div>
    </div>
  </div>
  <div class="meta-grid">
    <div><strong>Patient:</strong> ${escapeHtml(item.name)}</div>
    <div><strong>Age:</strong> ${escapeHtml(item.age || '--')} yrs</div>
    <div><strong>Mobile:</strong> ${escapeHtml(item.phone)}</div>
    <div><strong>Date:</strong> ${escapeHtml(item.date)}</div>
    <div><strong>Visit:</strong> ${escapeHtml(feeLabel)}</div>
    <div><strong>Payment:</strong> ${escapeHtml(payLabel)}</div>
  </div>
  <div style="font-size:13px;"><strong>Chief Complaint:</strong> ${escapeHtml(item.symptoms || 'OPD Consultation')}</div>
  <div class="rx-area">
    <div class="rx-symbol">Rx</div>
  </div>
  <div class="footer">
    <span>24x7 Neuro &amp; Trauma Emergency: 8869883121</span>
    <span>Doctor Signature</span>
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
    win.document.close();
  }

  // --------------------------------------------------------------------------
  // Admin Panel (admin.html)
  // --------------------------------------------------------------------------
  function initAdminPage() {
    const tableBody = document.getElementById('adminQueueBody');
    if (!tableBody) return;

    const searchInput = document.getElementById('filterSearch');
    const dateFilter = document.getElementById('filterDate');
    const paymentFilter = document.getElementById('filterPayment');
    const sourceFilter = document.getElementById('filterSource');
    const statusFilter = document.getElementById('filterStatus');

    if (dateFilter && !dateFilter.value) {
      dateFilter.value = getTodayISO();
    }

    function renderAdmin() {
      const queue = loadQueue();
      const today = getTodayISO();
      const todayItems = queue.filter((q) => q.date === today);

      const serving = todayItems.find((q) => q.status === 'serving');
      const waitingCount = todayItems.filter((q) => q.status === 'waiting').length;
      const doneCount = todayItems.filter((q) => q.status === 'done').length;
      const revenue = todayItems
        .filter((q) => q.paymentStatus === 'paid')
        .reduce((sum, q) => sum + Number(q.fee || 0), 0);

      document.getElementById('kpiTotal').textContent = String(todayItems.length);
      document.getElementById('kpiWaiting').textContent = String(waitingCount);
      document.getElementById('kpiServing').textContent = serving ? serving.token : 'None';
      document.getElementById('kpiDone').textContent = String(doneCount);
      document.getElementById('kpiRevenue').textContent = `Rs. ${revenue.toLocaleString('en-IN')}`;

      const qText = (searchInput.value || '').trim().toLowerCase();
      const fDate = dateFilter.value;
      const fPay = paymentFilter.value;
      const fSrc = sourceFilter.value;
      const fStatus = statusFilter.value;

      const filtered = queue.filter((item) => {
        if (fDate && item.date !== fDate) return false;
        if (fPay !== 'all' && item.paymentStatus !== fPay) return false;
        if (fSrc !== 'all' && item.source !== fSrc) return false;
        if (fStatus !== 'all' && item.status !== fStatus) return false;
        if (qText) {
          const hay = `${item.token} ${item.name} ${item.phone} ${item.symptoms || ''}`.toLowerCase();
          if (!hay.includes(qText)) return false;
        }
        return true;
      });

      if (filtered.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:32px;color:#64748b;">No patient records match the current filters.</td></tr>`;
        return;
      }

      tableBody.innerHTML = filtered.map((item) => {
        const statusBadge = item.status === 'serving'
          ? '<span class="badge badge-serving">In Consultation</span>'
          : item.status === 'done'
            ? '<span class="badge badge-done">Done</span>'
            : '<span class="badge badge-waiting">Waiting</span>';

        const payBadge = item.paymentStatus === 'paid'
          ? `<span class="badge badge-paid">Paid (Rs. ${item.fee})</span>`
          : `<span class="badge badge-unpaid">Unpaid (Rs. ${item.fee})</span>`;

        const actionButtons = [];
        if (item.status === 'waiting') {
          actionButtons.push(`<button class="btn btn-sm btn-primary" data-action="call" data-id="${escapeHtml(item.id)}">Call In</button>`);
        }
        if (item.status === 'serving') {
          actionButtons.push(`<button class="btn btn-sm btn-navy" data-action="done" data-id="${escapeHtml(item.id)}">Done</button>`);
        }
        if (item.status === 'done' || item.status === 'serving') {
          actionButtons.push(`<button class="btn btn-sm btn-outline" data-action="undo" data-id="${escapeHtml(item.id)}">Undo</button>`);
        }
        if (item.paymentStatus === 'unpaid') {
          actionButtons.push(`<button class="btn btn-sm btn-outline" data-action="pay" data-id="${escapeHtml(item.id)}">Mark Paid</button>`);
        } else {
          actionButtons.push(`<button class="btn btn-sm btn-ghost" data-action="unpay" data-id="${escapeHtml(item.id)}">Unpay</button>`);
        }
        actionButtons.push(`<button class="btn btn-sm btn-outline" data-action="print" data-id="${escapeHtml(item.id)}">Print Parcha</button>`);

        return `<tr class="${item.status === 'serving' ? 'row-serving' : ''}">
          <td><strong>${escapeHtml(item.token)}</strong><div style="font-size:0.75rem;color:#64748b;">${escapeHtml(item.createdAt || '')}</div></td>
          <td><strong>${escapeHtml(item.name)}</strong><div style="font-size:0.78rem;color:#475569;">${escapeHtml(item.phone)} | Age ${escapeHtml(item.age || '--')}</div></td>
          <td><span class="badge badge-source">${escapeHtml(item.source)}</span></td>
          <td>${item.visitType === 'followup' ? 'Follow-up' : 'New OPD'}<div style="font-size:0.75rem;color:#64748b;">${escapeHtml(item.date)}</div></td>
          <td>${payBadge}</td>
          <td>${statusBadge}</td>
          <td><div class="action-btns">${actionButtons.join('')}</div></td>
        </tr>`;
      }).join('');
    }

    renderAdmin();

    if (syncChannel) {
      syncChannel.addEventListener('message', renderAdmin);
    }
    window.addEventListener('storage', renderAdmin);

    [searchInput, dateFilter, paymentFilter, sourceFilter, statusFilter].forEach((el) => {
      if (el) el.addEventListener('input', renderAdmin);
      if (el) el.addEventListener('change', renderAdmin);
    });

    // Table row actions
    tableBody.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const id = btn.getAttribute('data-id');
      const action = btn.getAttribute('data-action');
      const queue = loadQueue();
      const target = queue.find((q) => q.id === id);
      if (!target) return;

      if (action === 'call') {
        queue.forEach((q) => {
          if (q.date === target.date && q.status === 'serving') q.status = 'done';
        });
        target.status = 'serving';
      } else if (action === 'done') {
        target.status = 'done';
      } else if (action === 'undo') {
        target.status = 'waiting';
      } else if (action === 'pay') {
        target.paymentStatus = 'paid';
      } else if (action === 'unpay') {
        target.paymentStatus = 'unpaid';
      } else if (action === 'print') {
        printParchaWindow(target);
        return;
      }

      saveQueue(queue);
      renderAdmin();
    });

    // Call Next Token button
    const btnCallNext = document.getElementById('btnCallNext');
    if (btnCallNext) {
      btnCallNext.addEventListener('click', () => {
        const queue = loadQueue();
        const today = dateFilter.value || getTodayISO();
        queue.forEach((q) => {
          if (q.date === today && q.status === 'serving') {
            q.status = 'done';
          }
        });
        const nextWaiting = queue.find((q) => q.date === today && q.status === 'waiting');
        if (nextWaiting) {
          nextWaiting.status = 'serving';
        }
        saveQueue(queue);
        renderAdmin();
      });
    }

    // Reset Demo button
    const btnResetDemo = document.getElementById('btnResetDemo');
    if (btnResetDemo) {
      btnResetDemo.addEventListener('click', () => {
        const seed = getSeedQueue();
        saveQueue(seed);
        if (dateFilter) dateFilter.value = getTodayISO();
        renderAdmin();
      });
    }

    // Add Walk-in / Call Modal
    const walkinModal = document.getElementById('walkinModal');
    const btnOpenWalkin = document.getElementById('btnOpenWalkin');
    const walkinForm = document.getElementById('walkinForm');

    if (btnOpenWalkin && walkinModal) {
      btnOpenWalkin.addEventListener('click', () => {
        document.getElementById('wDate').value = getTodayISO();
        walkinModal.classList.add('open');
      });
    }

    document.querySelectorAll('[data-close-walkin]').forEach((btn) => {
      btn.addEventListener('click', () => walkinModal.classList.remove('open'));
    });

    if (walkinForm) {
      const wName = document.getElementById('wName');
      const wPhone = document.getElementById('wPhone');
      const wDate = document.getElementById('wDate');
      const wNameErr = document.getElementById('wErrName');
      const wPhoneErr = document.getElementById('wErrPhone');
      const wDateErr = document.getElementById('wErrDate');

      [
        [wName, wNameErr],
        [wPhone, wPhoneErr],
        [wDate, wDateErr]
      ].forEach(([inp, err]) => {
        if (inp) inp.addEventListener('input', () => showFieldError(inp, err, ''));
      });

      walkinForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const visitType = document.getElementById('wVisitType').value;
        const payload = {
          name: wName.value,
          phone: wPhone.value,
          age: document.getElementById('wAge').value,
          date: wDate.value,
          visitType,
          fee: visitType === 'followup' ? 300 : 500
        };

        const errors = validateBookingFields(payload);
        showFieldError(wName, wNameErr, errors.name || '');
        showFieldError(wPhone, wPhoneErr, errors.phone || '');
        showFieldError(wDate, wDateErr, errors.date || '');

        if (Object.keys(errors).length > 0) return;

        const queue = loadQueue();
        const entry = {
          id: 'rnch-' + Date.now(),
          token: nextTokenNumber(queue, payload.date),
          name: payload.name.trim(),
          age: payload.age ? String(payload.age).trim() : '--',
          phone: payload.phone.trim(),
          date: payload.date,
          visitType: payload.visitType,
          fee: payload.fee,
          paymentStatus: document.getElementById('wPayment').value,
          source: document.getElementById('wSource').value,
          status: 'waiting',
          symptoms: document.getElementById('wSymptoms').value.trim() || 'OPD Consultation',
          createdAt: formatTimeShort(new Date())
        };

        queue.push(entry);
        saveQueue(queue);
        walkinForm.reset();
        walkinModal.classList.remove('open');
        renderAdmin();
      });
    }
  }

  // --------------------------------------------------------------------------
  // Waiting Room TV Display (tv.html)
  // --------------------------------------------------------------------------
  function initTvPage() {
    const servingTokenEl = document.getElementById('tvServingToken');
    if (!servingTokenEl) return;

    function updateClock() {
      const now = new Date();
      const timeEl = document.getElementById('tvClockTime');
      const dateEl = document.getElementById('tvClockDate');
      if (timeEl) {
        timeEl.textContent = now.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        });
      }
      if (dateEl) {
        dateEl.textContent = now.toLocaleDateString('en-IN', {
          weekday: 'long',
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        });
      }
    }

    function renderTvQueue() {
      const today = getTodayISO();
      const queue = loadQueue().filter((q) => q.date === today);
      const serving = queue.find((q) => q.status === 'serving');
      const waiting = queue.filter((q) => q.status === 'waiting');

      const nameEl = document.getElementById('tvServingName');
      const metaEl = document.getElementById('tvServingMeta');
      const upcomingList = document.getElementById('tvUpcomingList');
      const waitingCountEl = document.getElementById('tvWaitingCount');

      if (serving) {
        servingTokenEl.textContent = serving.token;
        if (nameEl) nameEl.textContent = serving.name;
        if (metaEl) {
          metaEl.textContent = serving.visitType === 'followup'
            ? 'Follow-up Consultation — Cabin 01 (Dr. Rakesh Singh)'
            : 'New OPD Consultation — Cabin 01 (Dr. Rakesh Singh)';
        }
      } else {
        servingTokenEl.textContent = 'READY';
        if (nameEl) nameEl.textContent = 'Waiting for Next Patient';
        if (metaEl) metaEl.textContent = 'Please keep your OPD slip ready';
      }

      if (waitingCountEl) {
        waitingCountEl.textContent = `${waiting.length} Waiting`;
      }

      if (upcomingList) {
        if (waiting.length === 0) {
          upcomingList.innerHTML = `<div class="tv-upcoming-item"><span style="color:#94a3b8;">No patients currently waiting in queue.</span></div>`;
        } else {
          upcomingList.innerHTML = waiting.slice(0, 6).map((item, idx) => `
            <div class="tv-upcoming-item">
              <div>
                <div style="font-weight:700;font-size:1.15rem;color:#ffffff;">${escapeHtml(item.name)}</div>
                <div style="font-size:0.82rem;color:#94a3b8;">${item.visitType === 'followup' ? 'Follow-up' : 'New OPD'} | Est. #${idx + 1} in line</div>
              </div>
              <div class="tv-upcoming-token">${escapeHtml(item.token)}</div>
            </div>
          `).join('');
        }
      }
    }

    updateClock();
    setInterval(updateClock, 1000);
    renderTvQueue();

    if (syncChannel) {
      syncChannel.addEventListener('message', renderTvQueue);
    }
    window.addEventListener('storage', renderTvQueue);
  }

  // --------------------------------------------------------------------------
  // Bootstrap
  // --------------------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    initLanguageToggle();
    initPatientPage();
    initAdminPage();
    initTvPage();
  });
})();

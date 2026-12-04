/* ==========================================================================
   Dr. Rakesh Neuro City Hospital — Concept V2 Shared App Logic
   Storage: localStorage ('rnch_v2_queue') + BroadcastChannel ('rnch_v2_sync')
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'rnch_v2_queue';
  const LANG_KEY = 'rnch_v2_lang';
  const CHANNEL_NAME = 'rnch_v2_sync';
  const OPD_FEE = 500;
  const MOBILE_REGEX = /^[6-9]\d{9}$/;

  const syncChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;

  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function createSeedQueue() {
    const today = getTodayISO();
    return [
      {
        id: 'seed-1',
        token: 'V2-01',
        name: 'Maheshwari Devi',
        phone: '9837011223',
        age: '58',
        gender: 'Female',
        date: today,
        slot: '10:00 AM - 12:00 PM',
        concern: 'Spine / Back / Neck Pain',
        source: 'Online',
        paymentMethod: 'UPI Online',
        paid: true,
        status: 'done',
        prevStatus: 'serving',
        createdAt: new Date(Date.now() - 5400000).toISOString()
      },
      {
        id: 'seed-2',
        token: 'V2-02',
        name: 'Rajendra Prasad',
        phone: '9412544889',
        age: '62',
        gender: 'Male',
        date: today,
        slot: '10:00 AM - 12:00 PM',
        concern: 'Brain Hemorrhage / Stroke',
        source: 'Walk-in',
        paymentMethod: 'Pay at Hospital',
        paid: true,
        status: 'serving',
        prevStatus: 'waiting',
        createdAt: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: 'seed-3',
        token: 'V2-03',
        name: 'Farhan Ahmad',
        phone: '9758123456',
        age: '34',
        gender: 'Male',
        date: today,
        slot: '12:00 PM - 02:00 PM',
        concern: 'Migraine / Headache',
        source: 'Online',
        paymentMethod: 'UPI Online',
        paid: true,
        status: 'waiting',
        prevStatus: null,
        createdAt: new Date(Date.now() - 2400000).toISOString()
      },
      {
        id: 'seed-4',
        token: 'V2-04',
        name: 'Sunita Gangwar',
        phone: '8869001122',
        age: '47',
        gender: 'Female',
        date: today,
        slot: '12:00 PM - 02:00 PM',
        concern: 'Epilepsy / Seizures',
        source: 'Phone Call',
        paymentMethod: 'Pay at Hospital',
        paid: false,
        status: 'waiting',
        prevStatus: null,
        createdAt: new Date(Date.now() - 1200000).toISOString()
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
    } catch (e) {
      return createSeedQueue();
    }
  }

  function saveQueue(queue) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
    if (syncChannel) {
      syncChannel.postMessage({ type: 'queue_updated', ts: Date.now() });
    }
  }

  function nextTokenNumber(queue) {
    let maxNum = 0;
    queue.forEach((item) => {
      const match = String(item.token || '').match(/(\d+)$/);
      if (match) {
        const n = parseInt(match[1], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    return `V2-${String(maxNum + 1).padStart(2, '0')}`;
  }

  /* ========================================================================
     Bilingual EN / हिंदी Dictionary
     ======================================================================== */
  const I18N = {
    en: {
      strip_open: 'Open 24 Hours — Emergency & Neuro ICU',
      strip_address: '01, Madhotanda Rd, near Gahuniya Railway Crossing, Pilibhit',
      hospital_name: 'Dr. Rakesh Neuro City Hospital',
      hospital_sub: 'Brain, Spine & Neuro-Trauma Centre, Pilibhit',
      nav_treatments: 'Treatments',
      nav_facilities: 'ICU & Facilities',
      nav_stories: 'Life-Saving Stories',
      nav_book: 'Book OPD',
      nav_location: 'Location',
      nav_tv: 'Waiting Room TV',
      nav_admin: 'Staff Panel',
      nav_patient_site: 'Patient Website',
      btn_book_opd: 'Book OPD',
      hero_badge_delhi: 'Delhi-Trained Neurosurgeon in Pilibhit',
      hero_badge_247: 'Open 24 Hours',
      hero_title: 'Compassionate, <span class="accent">Life-Saving Brain &amp; Spine Care</span> Close to Home.',
      hero_desc: 'When every minute matters for stroke, head injury, or spine pain, families in Pilibhit and nearby districts trust Dr. Rakesh Singh for honest guidance, calm surgical precision, and round-the-clock Neuro ICU support.',
      hero_cta_book: 'Book OPD Appointment',
      hero_cta_emergency: '24x7 Emergency: 8869883121',
      hero_cta_whatsapp: 'WhatsApp Desk',
      stat_reviews_1: '70+ Verified Patient Reviews',
      stat_reviews_2: '407+ Community Ratings',
      stat_247_val: '24x7 ICU',
      stat_247_lbl: 'Ventilator & Trauma Ready',
      doc_ex: 'Ex-Max, B.L. Kapur & GTB Hospital, Delhi',
      cred_1: 'Senior Neurosurgery training from premier Delhi centres (Max, B.L. Kapur & GTB Hospital)',
      cred_2: 'Specialist in Brain Hemorrhage, Stroke, Trauma, Spine & Nerve Disorders',
      cred_3: 'Transparent counselling — surgery recommended only when truly needed',
      btn_view_tv: 'Live TV Screen',
      treat_eyebrow: 'Specialized Neuro & Spine Care',
      treat_title: 'Conditions We Treat With Care & Precision',
      treat_sub: 'From sudden neurological emergencies to chronic back, neck, or migraine relief — complete diagnosis and treatment under one roof.',
      t_hemorrhage: 'Brain Hemorrhage',
      t_hemorrhage_desc: 'Rapid clot evacuation, blood pressure stabilization, and 24x7 Neuro ICU monitoring for life-saving recovery.',
      t_stroke: 'Stroke & Paralysis',
      t_stroke_desc: 'Golden-hour stroke evaluation, paralysis management, and structured neuro-rehabilitation planning.',
      t_trauma: 'Head Injury & Trauma',
      t_trauma_desc: 'Immediate emergency neurosurgery and ventilator support for road accidents, falls, and skull fractures.',
      t_spine: 'Spine, Back & Neck Pain',
      t_spine_desc: 'Slip disc, sciatica, cervical spondylosis, and minimally invasive spine procedures with gentle recovery.',
      t_spinetb: 'Spine TB & Fracture',
      t_spinetb_desc: 'Specialized spinal tuberculosis decompression, stabilization, and complex vertebral fracture repair.',
      t_migraine: 'Migraine & Epilepsy',
      t_migraine_desc: 'Accurate EEG-guided seizure control, chronic headache relief, and nerve conduction (NCV/EMG) evaluation.',
      tag_emergency: '24x7 Emergency Priority',
      tag_golden_hour: 'Golden-Hour Care',
      tag_trauma: 'Trauma & Ventilator ICU',
      tag_spine: 'Slip Disc & Sciatica',
      tag_stabilization: 'Spine Stabilization',
      tag_diagnostics: 'EEG, EMG & NCV Clinic',
      icu_caption_title: 'Dedicated Neuro ICU & Trauma Bay',
      icu_caption_sub: 'Continuous multipara monitoring & ventilator support',
      badge_247_short: '24x7',
      fac_eyebrow: 'Hospital Infrastructure',
      fac_title: 'Equipped for Critical Care & Accurate Diagnostics',
      fac_sub: 'Patients no longer need to travel hours to Bareilly or Delhi in critical moments. Everything needed for emergency stabilization and neuro-diagnostics is right here in Pilibhit.',
      fac_1: '24x7 Emergency',
      fac_1_desc: 'Immediate triage for head trauma, stroke, and seizures day & night.',
      fac_2: 'ICU & Ventilator',
      fac_2_desc: 'Advanced life-support beds with trained critical care nursing.',
      fac_3: 'Digital EEG',
      fac_3_desc: 'Brainwave recording for epilepsy, fainting spells, and coma assessment.',
      fac_4: 'EMG & NCV Lab',
      fac_4_desc: 'Precision nerve & muscle testing for tingling, weakness, and neuropathy.',
      press_eyebrow: 'In The News — Real Outcomes',
      press_title: 'Newspaper Life-Saving Stories',
      press_sub: 'Recognized across Pilibhit regional press for complex emergency brain and spine surgeries performed locally with successful recovery.',
      press_1_src: 'Regional Press Feature',
      press_1_title: 'Critical Brain Hemorrhage Clot Removed in Midnight Emergency Surgery',
      press_1_desc: 'A 54-year-old patient arrived unconscious with massive intracranial bleed. Rapid craniotomy and Neuro ICU care by Dr. Rakesh Singh saved the patient without needing a risky transfer to Delhi.',
      press_1_out: 'Discharged walking & speaking normally',
      press_2_src: 'Local Health Report',
      press_2_title: 'Accident Victim With Severe Head Trauma Recovers After Ventilator & Surgery',
      press_2_desc: 'Following a highway collision near Pilibhit, a young rider suffered depressed skull fracture. Timely decompression and 5 days in RNCH Neuro ICU restored full consciousness.',
      press_2_out: 'Full neurological recovery',
      press_3_src: 'Spine Care Spotlight',
      press_3_title: 'Paralyzed Spine TB Patient Walks Again After Precision Decompression',
      press_3_desc: 'Bedridden for months due to spinal cord compression from Spine TB, the patient regained lower-limb strength within weeks of targeted spinal stabilization at RNCH.',
      press_3_out: 'Regained independent mobility',
      book_eyebrow: 'Simple 3-Step Booking',
      book_title: 'Book Your OPD Token Online',
      book_sub: 'Reserve your consultation slot in under a minute and receive an instant digital token synchronized with our reception desk.',
      book_side_title: 'Gentle, Organized Care',
      book_side_desc: 'No long queues or confusion. Your token is immediately visible to our reception team and waiting room TV.',
      book_ben_1: 'Instant Digital Token & WhatsApp Receipt',
      book_ben_2: 'Pay at Hospital Counter or via UPI Demo',
      book_ben_3: 'Bring previous CT, MRI, or EEG reports if available',
      book_fee_label: 'OPD Consultation Fee',
      step_1_lbl: 'Date & Concern',
      step_2_lbl: 'Patient Details',
      step_3_lbl: 'Confirm & Pay',
      lbl_date: 'Preferred Date *',
      lbl_concern: 'Primary Concern *',
      lbl_slot: 'Select Time Slot *',
      lbl_name: 'Patient Full Name *',
      lbl_phone: '10-Digit Mobile Number *',
      lbl_age: 'Age (Years)',
      lbl_gender: 'Gender',
      lbl_pay_mode: 'Choose Payment Method',
      pay_counter: 'Pay at Hospital',
      pay_counter_desc: 'Book your token now and pay cash/UPI at the reception counter.',
      pay_upi: 'Pay via UPI (Demo)',
      pay_instant: 'Instant Paid',
      pay_upi_desc: 'Complete instant UPI payment via our interactive UPI Demo modal.',
      btn_next: 'Continue',
      btn_back: 'Back',
      btn_confirm_book: 'Confirm & Generate Token',
      loc_eyebrow: 'Visit Us in Pilibhit',
      loc_title: 'Easy to Reach — Open 24 Hours',
      loc_sub: 'Located on Madhotanda Road near Gahuniya Railway Crossing, with quick ambulance access.',
      loc_addr_lbl: 'Hospital Address',
      loc_phone_lbl: '24x7 Helpline & Reception',
      loc_email_lbl: 'Email',
      btn_directions: 'Open in Google Maps',
      footer_desc: '24x7 Brain, Spine, Stroke & Trauma Care in Pilibhit led by Dr. Rakesh Singh (MBBS, MS, DNBss — Ex-Max, B.L. Kapur & GTB Hospital, Delhi).',
      footer_quick: 'Quick Links',
      footer_screens: 'Hospital Systems',
      mob_call: 'Call 24x7',
      upi_title: 'UPI Payment (Demo)',
      btn_cancel: 'Cancel',
      btn_sim_upi: 'Simulate UPI Paid',
      admin_brand: 'RNCH Reception & OPD Desk',
      admin_title: 'OPD Queue & Patient Desk',
      admin_sub: 'Live synchronized with Patient Booking & Waiting Room TV Display.',
      btn_call_next: 'Call Next',
      btn_add_walkin: 'Add Call / Walk-in',
      btn_reset_demo: 'Reset Demo',
      kpi_total: 'Total Tokens',
      kpi_waiting: 'Waiting',
      kpi_serving: 'Now Serving',
      kpi_done: 'Completed',
      kpi_paid: 'Paid / Collection',
      flt_all_status: 'All Statuses',
      flt_all_pay: 'All Payments',
      flt_all_src: 'All Sources',
      st_waiting: 'Waiting',
      st_serving: 'Now Serving',
      st_done: 'Done',
      st_paid: 'Paid',
      st_unpaid: 'Unpaid',
      th_token: 'Token',
      th_patient: 'Patient',
      th_concern: 'Concern & Slot',
      th_source: 'Source',
      th_payment: 'Payment',
      th_status: 'Status',
      th_actions: 'Actions',
      walkin_title: 'Add Walk-in / Phone Call Patient',
      btn_issue_token: 'Issue Token',
      tv_now_serving: 'Now Serving in Consultation Room',
      tv_doctor_room: 'Chamber 1 — Dr. Rakesh Singh',
      tv_upcoming: 'Upcoming Tokens',
      tv_please_wait: 'Please be seated comfortably',
      tv_footer_note: '24x7 Emergency, Neuro ICU, Ventilator, EEG, EMG & NCV — Open 24 Hours'
    },
    hi: {
      strip_open: '24 घंटे खुला — इमरजेंसी एवं न्यूरो आईसीयू',
      strip_address: '01, माधोटांडा रोड, गहुनिया रेलवे क्रॉसिंग के पास, पीलीभीत',
      hospital_name: 'डॉ. राकेश न्यूरोसिटी हॉस्पिटल',
      hospital_sub: 'मस्तिष्क, रीढ़ एवं न्यूरो-ट्रॉमा सेंटर, पीलीभीत',
      nav_treatments: 'उपचार',
      nav_facilities: 'आईसीयू एवं सुविधाएं',
      nav_stories: 'जीवन रक्षक कहानियां',
      nav_book: 'ओपीडी बुक करें',
      nav_location: 'पता एवं मैप',
      nav_tv: 'वेटिंग रूम टीवी',
      nav_admin: 'स्टाफ पैनल',
      nav_patient_site: 'पेशेंट वेबसाइट',
      btn_book_opd: 'ओपीडी बुक करें',
      hero_badge_delhi: 'पीलीभीत में दिल्ली-प्रशिक्षित न्यूरोसर्जन',
      hero_badge_247: '24 घंटे खुला',
      hero_title: 'आपके शहर में <span class="accent">विश्वसनीय मस्तिष्क एवं रीढ़ उपचार</span>।',
      hero_desc: 'स्ट्रोक, सिर की चोट या रीढ़ के दर्द में हर मिनट कीमती है। पीलीभीत और आसपास के जिलों के परिवार डॉ. राकेश सिंह की ईमानदार सलाह, सटीक सर्जरी और 24x7 न्यूरो आईसीयू सेवा पर भरोसा करते हैं।',
      hero_cta_book: 'ओपीडी अपॉइंटमेंट बुक करें',
      hero_cta_emergency: '24x7 इमरजेंसी: 8869883121',
      hero_cta_whatsapp: 'व्हाट्सएप सहायता',
      stat_reviews_1: '70+ सत्यापित मरीज समीक्षाएं',
      stat_reviews_2: '407+ समुदाय रेटिंग्स',
      stat_247_val: '24x7 आईसीयू',
      stat_247_lbl: 'वेंटिलेटर एवं ट्रॉमा तैयार',
      doc_ex: 'पूर्व-मैक्स, बी.एल. कपूर एवं जीटीबी हॉस्पिटल, दिल्ली',
      cred_1: 'दिल्ली के प्रमुख संस्थानों (मैक्स, बी.एल. कपूर और जीटीबी हॉस्पिटल) से वरिष्ठ न्यूरोसर्जरी प्रशिक्षण',
      cred_2: 'ब्रेन हेमरेज, स्ट्रोक, हेड इंजरी, रीढ़ और नसों के रोगों के विशेषज्ञ',
      cred_3: 'पारदर्शी परामर्श — केवल अत्यंत आवश्यक होने पर ही सर्जरी की सलाह',
      btn_view_tv: 'लाइव टीवी स्क्रीन',
      treat_eyebrow: 'विशेषज्ञ न्यूरो एवं स्पाइन केयर',
      treat_title: 'हम किन रोगों का उपचार करते हैं',
      treat_sub: 'आकस्मिक न्यूरो इमरजेंसी से लेकर पुराने कमर, गर्दन या माइग्रेन दर्द तक — एक ही छत के नीचे संपूर्ण जांच और उपचार।',
      t_hemorrhage: 'ब्रेन हेमरेज',
      t_hemorrhage_desc: 'तत्काल क्लॉट हटाना, बीपी नियंत्रण और जीवन रक्षा के लिए 24x7 न्यूरो आईसीयू देखभाल।',
      t_stroke: 'स्ट्रोक एवं लकवा (पैरालिसिस)',
      t_stroke_desc: 'गोल्डन-आवर स्ट्रोक जांच, लकवा प्रबंधन और न्यूरो-रिहैबिलिटेशन की योजना।',
      t_trauma: 'सिर की चोट एवं ट्रॉमा',
      t_trauma_desc: 'सड़क दुर्घटना, गिरने और खोपड़ी के फ्रैक्चर के लिए तत्काल इमरजेंसी न्यूरोसर्जरी और वेंटिलेटर सपोर्ट।',
      t_spine: 'रीढ़, कमर एवं गर्दन दर्द',
      t_spine_desc: 'स्लिप डिस्क, साइटिका, सर्वाइकल स्पोंडिलोसिस और आधुनिक स्पाइन उपचार।',
      t_spinetb: 'स्पाइन टीबी एवं फ्रैक्चर',
      t_spinetb_desc: 'रीढ़ की टीबी (स्पाइन टीबी) डीकम्प्रेशन, स्थिरीकरण और जटिल फ्रैक्चर की मरम्मत।',
      t_migraine: 'माइग्रेन एवं मिर्गी (एपिलेप्सी)',
      t_migraine_desc: 'ईईजी-आधारित मिर्गी नियंत्रण, पुराने सिरदर्द से राहत और नसों (NCV/EMG) की जांच।',
      tag_emergency: '24x7 इमरजेंसी प्राथमिकता',
      tag_golden_hour: 'गोल्डन-आवर केयर',
      tag_trauma: 'ट्रॉमा एवं वेंटिलेटर आईसीयू',
      tag_spine: 'स्लिप डिस्क एवं साइटिका',
      tag_stabilization: 'स्पाइन स्थिरीकरण',
      tag_diagnostics: 'EEG, EMG एवं NCV क्लिनिक',
      icu_caption_title: 'समर्पित न्यूरो आईसीयू एवं ट्रॉमा यूनिट',
      icu_caption_sub: 'निरंतर मॉनिटरिंग एवं वेंटिलेटर सुविधा',
      badge_247_short: '24x7',
      fac_eyebrow: 'हॉस्पिटल सुविधाएं',
      fac_title: 'गंभीर देखभाल और सटीक जांच के लिए सुसज्जित',
      fac_sub: 'गंभीर स्थिति में अब बरेली या दिल्ली की लंबी दूरी तय करने की जरूरत नहीं। इमरजेंसी और न्यूरो जांच की सभी सुविधाएं पीलीभीत में उपलब्ध हैं।',
      fac_1: '24x7 इमरजेंसी',
      fac_1_desc: 'सिर की चोट, स्ट्रोक और दौरे के लिए दिन-रात तत्काल उपचार।',
      fac_2: 'आईसीयू एवं वेंटिलेटर',
      fac_2_desc: 'प्रशिक्षित क्रिटिकल केयर नर्सिंग के साथ आधुनिक लाइफ-सपोर्ट बेड।',
      fac_3: 'डिजिटल ईईजी (EEG)',
      fac_3_desc: 'मिर्गी, बेहोशी और मस्तिष्क तरंगों की सटीक जांच।',
      fac_4: 'ईएमजी एवं एनसीवी लैब',
      fac_4_desc: 'झुनझुनी, कमजोरी और नसों की कमजोरी के लिए सटीक जांच।',
      press_eyebrow: 'अखबारों में — वास्तविक परिणाम',
      press_title: 'जीवन रक्षक सफल कहानियां',
      press_sub: 'पीलीभीत के क्षेत्रीय समाचार पत्रों में जटिल इमरजेंसी ब्रेन और स्पाइन सर्जरी की सफलताओं के लिए सम्मानित।',
      press_1_src: 'क्षेत्रीय समाचार रिपोर्ट',
      press_1_title: 'आधी रात इमरजेंसी सर्जरी में गंभीर ब्रेन हेमरेज का क्लॉट निकाला गया',
      press_1_desc: '54 वर्षीय मरीज बेहोशी की हालत में आए थे। डॉ. राकेश सिंह द्वारा त्वरित क्रैनियोटॉमी और न्यूरो आईसीयू देखभाल से दिल्ली ले जाए बिना मरीज की जान बची।',
      press_1_out: 'सामान्य रूप से चलते और बोलते हुए डिस्चार्ज',
      press_2_src: 'स्थानीय स्वास्थ्य समाचार',
      press_2_title: 'गंभीर हेड ट्रॉमा के शिकार युवक को वेंटिलेटर और सर्जरी से मिला नया जीवन',
      press_2_desc: 'पीलीभीत के पास सड़क दुर्घटना में गंभीर सिर की चोट के बाद समय पर सर्जरी और 5 दिन आईसीयू देखभाल से मरीज पूरी तरह स्वस्थ हुआ।',
      press_2_out: 'पूर्ण न्यूरोलॉजिकल रिकवरी',
      press_3_src: 'स्पाइन केयर विशेष',
      press_3_title: 'स्पाइन टीबी से लकवाग्रस्त मरीज सटीक सर्जरी के बाद फिर से चलने लगा',
      press_3_desc: 'महीनों से बिस्तर पर पड़े मरीज को आरएनसीएच में सफल स्पाइन डीकम्प्रेशन के कुछ ही हफ्तों में पैरों की ताकत वापस मिल गई।',
      press_3_out: 'स्वयं चलने-फिरने में सक्षम',
      book_eyebrow: 'आसान 3-चरण बुकिंग',
      book_title: 'अपना ओपीडी टोकन ऑनलाइन बुक करें',
      book_sub: 'एक मिनट से भी कम समय में अपना स्लॉट बुक करें और रिसेप्शन डेस्क से जुड़ा डिजिटल टोकन प्राप्त करें।',
      book_side_title: 'सुव्यवस्थित और सरल सेवा',
      book_side_desc: 'लंबी कतारों की चिंता नहीं। आपका टोकन तुरंत हमारे रिसेप्शन और वेटिंग रूम टीवी पर दिखाई देता है।',
      book_ben_1: 'तत्काल डिजिटल टोकन और व्हाट्सएप रसीद',
      book_ben_2: 'हॉस्पिटल काउंटर या यूपीआई डेमो से भुगतान',
      book_ben_3: 'यदि उपलब्ध हो तो पिछली CT, MRI या EEG रिपोर्ट साथ लाएं',
      book_fee_label: 'ओपीडी परामर्श शुल्क',
      step_1_lbl: 'तारीख एवं समस्या',
      step_2_lbl: 'मरीज का विवरण',
      step_3_lbl: 'पुष्टि एवं भुगतान',
      lbl_date: 'पसंदीदा तारीख *',
      lbl_concern: 'मुख्य स्वास्थ्य समस्या *',
      lbl_slot: 'समय स्लॉट चुनें *',
      lbl_name: 'मरीज का पूरा नाम *',
      lbl_phone: '10-अंकीय मोबाइल नंबर *',
      lbl_age: 'उम्र (वर्ष)',
      lbl_gender: 'लिंग',
      lbl_pay_mode: 'भुगतान का तरीका चुनें',
      pay_counter: 'हॉस्पिटल में भुगतान करें',
      pay_counter_desc: 'अभी टोकन बुक करें और रिसेप्शन काउंटर पर नकद/यूपीआई से भुगतान करें।',
      pay_upi: 'यूपीआई से भुगतान (डेमो)',
      pay_instant: 'तत्काल पेड',
      pay_upi_desc: 'हमारे इंटरैक्टिव यूपीआई डेमो द्वारा तुरंत भुगतान पूरा करें।',
      btn_next: 'आगे बढ़ें',
      btn_back: 'पीछे',
      btn_confirm_book: 'पुष्टि करें और टोकन बनाएं',
      loc_eyebrow: 'पीलीभीत में हमारा पता',
      loc_title: 'पहुंचने में आसान — 24 घंटे खुला',
      loc_sub: 'माधोटांडा रोड, गहुनिया रेलवे क्रॉसिंग के पास, एम्बुलेंस की आसान पहुंच के साथ।',
      loc_addr_lbl: 'हॉस्पिटल का पता',
      loc_phone_lbl: '24x7 हेल्पलाइन एवं रिसेप्शन',
      loc_email_lbl: 'ईमेल',
      btn_directions: 'गूगल मैप्स में खोलें',
      footer_desc: 'डॉ. राकेश सिंह (MBBS, MS, DNBss — पूर्व-मैक्स, बी.एल. कपूर एवं जीटीबी हॉस्पिटल, दिल्ली) के नेतृत्व में 24x7 ब्रेन, स्पाइन एवं ट्रॉमा केयर।',
      footer_quick: 'त्वरित लिंक',
      footer_screens: 'हॉस्पिटल सिस्टम',
      mob_call: 'कॉल 24x7',
      upi_title: 'यूपीआई भुगतान (डेमो)',
      btn_cancel: 'रद्द करें',
      btn_sim_upi: 'यूपीआई भुगतान सफल करें',
      admin_brand: 'आरएनसीएच रिसेप्शन एवं ओपीडी डेस्क',
      admin_title: 'ओपीडी कतार एवं मरीज प्रबंधन',
      admin_sub: 'पेशेंट बुकिंग और वेटिंग रूम टीवी डिस्प्ले के साथ लाइव सिंक।',
      btn_call_next: 'अगला बुलाएं',
      btn_add_walkin: 'कॉल / वॉक-इन जोड़ें',
      btn_reset_demo: 'डेमो रीसेट करें',
      kpi_total: 'कुल टोकन',
      kpi_waiting: 'प्रतीक्षा में',
      kpi_serving: 'वर्तमान में',
      kpi_done: 'पूर्ण',
      kpi_paid: 'भुगतान संग्रह',
      flt_all_status: 'सभी स्थिति',
      flt_all_pay: 'सभी भुगतान',
      flt_all_src: 'सभी स्रोत',
      st_waiting: 'प्रतीक्षा में',
      st_serving: 'अंदर परामर्श',
      st_done: 'पूर्ण',
      st_paid: 'भुगतान हो गया',
      st_unpaid: 'बकाया',
      th_token: 'टोकन',
      th_patient: 'मरीज',
      th_concern: 'समस्या एवं स्लॉट',
      th_source: 'स्रोत',
      th_payment: 'भुगतान',
      th_status: 'स्थिति',
      th_actions: 'कार्रवाई',
      walkin_title: 'वॉक-इन / फोन कॉल मरीज जोड़ें',
      btn_issue_token: 'टोकन जारी करें',
      tv_now_serving: 'परामर्श कक्ष में वर्तमान टोकन',
      tv_doctor_room: 'चैंबर 1 — डॉ. राकेश सिंह',
      tv_upcoming: 'आगामी टोकन',
      tv_please_wait: 'कृपया आराम से बैठकर प्रतीक्षा करें',
      tv_footer_note: '24x7 इमरजेंसी, न्यूरो आईसीयू, वेंटिलेटर, EEG, EMG एवं NCV — 24 घंटे खुला'
    }
  };

  let currentLang = localStorage.getItem(LANG_KEY) || 'en';

  function applyLanguage(lang) {
    currentLang = lang === 'hi' ? 'hi' : 'en';
    localStorage.setItem(LANG_KEY, currentLang);
    document.documentElement.lang = currentLang;

    const dict = I18N[currentLang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.getAttribute('data-i18n-html');
      if (dict[key]) el.innerHTML = dict[key];
    });
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === currentLang);
    });
  }

  function initLangToggle() {
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyLanguage(btn.getAttribute('data-lang'));
        if (typeof window.__rnchRefreshView === 'function') {
          window.__rnchRefreshView();
        }
      });
    });
    applyLanguage(currentLang);
  }

  /* ========================================================================
     PATIENT PAGE (index.html)
     ======================================================================== */
  function initPatientPage() {
    // Mobile menu
    const menuBtn = document.getElementById('mobileMenuBtn');
    const drawer = document.getElementById('mobileNavDrawer');
    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', () => {
        const isOpen = drawer.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(isOpen));
      });
      drawer.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
          drawer.classList.remove('open');
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Live token chip in hero
    function refreshHeroLiveToken() {
      const chip = document.getElementById('heroLiveToken');
      if (!chip) return;
      const queue = loadQueue();
      const serving = queue.find((q) => q.status === 'serving');
      const waitingCount = queue.filter((q) => q.status === 'waiting').length;
      if (serving) {
        chip.innerHTML = `<span class="pulse-dot" aria-hidden="true"></span><span>${currentLang === 'hi' ? 'अभी चल रहा टोकन:' : 'Now Serving:'} <strong>${escapeHtml(serving.token)}</strong> (${waitingCount} ${currentLang === 'hi' ? 'प्रतीक्षा में' : 'waiting'})</span>`;
      } else {
        chip.innerHTML = `<span class="pulse-dot" aria-hidden="true"></span><span>${waitingCount} ${currentLang === 'hi' ? 'मरीज प्रतीक्षा में' : 'Patients in OPD Queue'}</span>`;
      }
    }

    window.__rnchRefreshView = refreshHeroLiveToken;
    refreshHeroLiveToken();

    // Guided 3-Step OPD Booking
    const form = document.getElementById('opdBookingForm');
    if (!form) return;

    const bookDate = document.getElementById('bookDate');
    const bookConcern = document.getElementById('bookConcern');
    const patientName = document.getElementById('patientName');
    const patientPhone = document.getElementById('patientPhone');
    const patientAge = document.getElementById('patientAge');
    const patientGender = document.getElementById('patientGender');

    const errBookDate = document.getElementById('errBookDate');
    const errPatientName = document.getElementById('errPatientName');
    const errPatientPhone = document.getElementById('errPatientPhone');

    const todayISO = getTodayISO();
    bookDate.min = todayISO;
    bookDate.value = todayISO;

    let selectedSlot = '10:00 AM - 12:00 PM';
    let selectedPay = 'Pay at Hospital';
    let currentStep = 1;

    function goToStep(step) {
      currentStep = step;
      document.querySelectorAll('.step-panel').forEach((panel) => {
        panel.classList.toggle('active', Number(panel.getAttribute('data-step')) === step);
      });
      document.querySelectorAll('.step-pill').forEach((pill) => {
        const s = Number(pill.getAttribute('data-step-indicator'));
        pill.classList.toggle('active', s === step);
        pill.classList.toggle('done', s < step);
      });
      if (step === 3) {
        renderBookingSummary();
      }
    }

    function validateStep1() {
      const val = bookDate.value;
      if (!val || val < getTodayISO()) {
        bookDate.classList.add('invalid');
        errBookDate.textContent = currentLang === 'hi'
          ? 'कृपया आज या आने वाली सही तारीख चुनें।'
          : 'Please choose today or a future date.';
        return false;
      }
      bookDate.classList.remove('invalid');
      errBookDate.textContent = '';
      return true;
    }

    function validateStep2() {
      let ok = true;
      const nameVal = patientName.value.trim();
      const lettersOnlyCount = (nameVal.match(/[A-Za-z\u0900-\u097F]/g) || []).length;
      if (lettersOnlyCount < 2) {
        patientName.classList.add('invalid');
        errPatientName.textContent = currentLang === 'hi'
          ? 'कम से कम 2 अक्षरों का सही नाम लिखें।'
          : 'Enter a valid name (at least 2 letters).';
        ok = false;
      } else {
        patientName.classList.remove('invalid');
        errPatientName.textContent = '';
      }

      const phoneVal = patientPhone.value.trim();
      if (!MOBILE_REGEX.test(phoneVal)) {
        patientPhone.classList.add('invalid');
        errPatientPhone.textContent = currentLang === 'hi'
          ? '6-9 से शुरू होने वाला 10 अंकों का मोबाइल नंबर लिखें।'
          : 'Enter a valid 10-digit Indian mobile starting with 6-9.';
        ok = false;
      } else {
        patientPhone.classList.remove('invalid');
        errPatientPhone.textContent = '';
      }
      return ok;
    }

    bookDate.addEventListener('change', validateStep1);
    patientName.addEventListener('input', () => {
      if (errPatientName.textContent) validateStep2();
    });
    patientPhone.addEventListener('input', () => {
      patientPhone.value = patientPhone.value.replace(/\D/g, '').slice(0, 10);
      if (errPatientPhone.textContent) validateStep2();
    });

    document.querySelectorAll('#slotChips .slot-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('#slotChips .slot-chip').forEach((c) => c.classList.remove('selected'));
        chip.classList.add('selected');
        selectedSlot = chip.getAttribute('data-slot');
      });
    });

    document.querySelectorAll('.pay-option').forEach((opt) => {
      opt.addEventListener('click', () => {
        document.querySelectorAll('.pay-option').forEach((o) => o.classList.remove('selected'));
        opt.classList.add('selected');
        selectedPay = opt.getAttribute('data-pay');
      });
    });

    document.getElementById('btnStep1Next').addEventListener('click', () => {
      if (validateStep1()) goToStep(2);
    });
    document.getElementById('btnStep2Back').addEventListener('click', () => goToStep(1));
    document.getElementById('btnStep2Next').addEventListener('click', () => {
      if (validateStep2()) goToStep(3);
    });
    document.getElementById('btnStep3Back').addEventListener('click', () => goToStep(2));

    function renderBookingSummary() {
      const box = document.getElementById('bookingSummaryBox');
      if (!box) return;
      box.innerHTML = `
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px 14px;">
          <div><small style="color:var(--text-muted);display:block;">Patient</small><strong>${escapeHtml(patientName.value.trim())}</strong></div>
          <div><small style="color:var(--text-muted);display:block;">Mobile</small><strong>+91 ${escapeHtml(patientPhone.value.trim())}</strong></div>
          <div><small style="color:var(--text-muted);display:block;">Date &amp; Slot</small><strong>${escapeHtml(bookDate.value)} (${escapeHtml(selectedSlot)})</strong></div>
          <div><small style="color:var(--text-muted);display:block;">Concern</small><strong>${escapeHtml(bookConcern.value)}</strong></div>
        </div>
      `;
    }

    const upiModal = document.getElementById('upiModal');
    const closeUpiModal = document.getElementById('closeUpiModal');
    const cancelUpiDemo = document.getElementById('cancelUpiDemo');
    const simulateUpiSuccess = document.getElementById('simulateUpiSuccess');

    function finalizeBooking(isPaid) {
      const queue = loadQueue();
      const token = nextTokenNumber(queue);
      const entry = {
        id: 'bk-' + Date.now(),
        token,
        name: patientName.value.trim(),
        phone: patientPhone.value.trim(),
        age: patientAge.value.trim() || '-',
        gender: patientGender.value,
        date: bookDate.value,
        slot: selectedSlot,
        concern: bookConcern.value,
        source: 'Online',
        paymentMethod: selectedPay,
        paid: isPaid,
        status: 'waiting',
        prevStatus: null,
        createdAt: new Date().toISOString()
      };
      queue.push(entry);
      saveQueue(queue);
      refreshHeroLiveToken();
      renderDigitalReceipt(entry);
      goToStep(4);
    }

    function renderDigitalReceipt(entry) {
      const panel = document.getElementById('receiptPanel');
      const waText = encodeURIComponent(
        `OPD Token Confirmed - Dr. Rakesh Neuro City Hospital, Pilibhit\n` +
        `Token: ${entry.token}\n` +
        `Patient: ${entry.name} (${entry.phone})\n` +
        `Date: ${entry.date} | Slot: ${entry.slot}\n` +
        `Concern: ${entry.concern}\n` +
        `Payment: ${entry.paid ? 'Paid (INR 500)' : 'Pay at Hospital (INR 500)'}`
      );
      panel.innerHTML = `
        <div class="receipt-card">
          <div class="receipt-header">
            <div>
              <div style="font-size: 0.78rem; font-weight: 700; color: var(--emerald-darker); text-transform: uppercase;">Instant Digital OPD Receipt</div>
              <h3 style="font-size: 1.25rem;">Dr. Rakesh Neuro City Hospital</h3>
            </div>
            <div class="receipt-token-badge">${escapeHtml(entry.token)}</div>
          </div>
          <div class="receipt-grid">
            <div class="receipt-field"><small>Patient Name</small><strong>${escapeHtml(entry.name)}</strong></div>
            <div class="receipt-field"><small>Mobile</small><strong>+91 ${escapeHtml(entry.phone)}</strong></div>
            <div class="receipt-field"><small>Appointment Date</small><strong>${escapeHtml(entry.date)}</strong></div>
            <div class="receipt-field"><small>Time Slot</small><strong>${escapeHtml(entry.slot)}</strong></div>
            <div class="receipt-field"><small>Concern</small><strong>${escapeHtml(entry.concern)}</strong></div>
            <div class="receipt-field"><small>Payment Status</small><strong>${entry.paid ? 'Paid (INR 500 - UPI)' : 'Pay at Hospital (INR 500)'}</strong></div>
          </div>
          <div class="receipt-actions no-print">
            <button type="button" class="btn btn-primary btn-sm" id="btnPrintReceipt">Print Receipt</button>
            <a href="https://wa.me/918869883121?text=${waText}" target="_blank" rel="noopener" class="btn btn-soft btn-sm">Share on WhatsApp</a>
            <button type="button" class="btn btn-secondary btn-sm" id="btnBookAnother">Book Another</button>
          </div>
        </div>
      `;

      document.getElementById('btnPrintReceipt').addEventListener('click', () => window.print());
      document.getElementById('btnBookAnother').addEventListener('click', () => {
        form.reset();
        bookDate.value = getTodayISO();
        goToStep(1);
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateStep1() || !validateStep2()) return;
      if (selectedPay === 'UPI Online') {
        upiModal.classList.add('open');
        upiModal.setAttribute('aria-hidden', 'false');
      } else {
        finalizeBooking(false);
      }
    });

    function closeUpi() {
      upiModal.classList.remove('open');
      upiModal.setAttribute('aria-hidden', 'true');
    }

    closeUpiModal.addEventListener('click', closeUpi);
    cancelUpiDemo.addEventListener('click', closeUpi);
    simulateUpiSuccess.addEventListener('click', () => {
      closeUpi();
      finalizeBooking(true);
    });

    if (syncChannel) {
      syncChannel.addEventListener('message', refreshHeroLiveToken);
    }
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) refreshHeroLiveToken();
    });
  }

  /* ========================================================================
     ADMIN PAGE (admin.html)
     ======================================================================== */
  function initAdminPage() {
    const tbody = document.getElementById('adminQueueBody');
    const filterSearch = document.getElementById('filterSearch');
    const filterDate = document.getElementById('filterDate');
    const filterStatus = document.getElementById('filterStatus');
    const filterPayment = document.getElementById('filterPayment');
    const filterSource = document.getElementById('filterSource');

    const kpiTotal = document.getElementById('kpiTotal');
    const kpiWaiting = document.getElementById('kpiWaiting');
    const kpiServing = document.getElementById('kpiServing');
    const kpiDone = document.getElementById('kpiDone');
    const kpiPaid = document.getElementById('kpiPaid');

    function renderAdmin() {
      const queue = loadQueue();
      const servingItem = queue.find((q) => q.status === 'serving');
      const waitingItems = queue.filter((q) => q.status === 'waiting');
      const doneItems = queue.filter((q) => q.status === 'done');
      const paidItems = queue.filter((q) => q.paid);

      kpiTotal.textContent = String(queue.length);
      kpiWaiting.textContent = String(waitingItems.length);
      kpiServing.textContent = servingItem ? servingItem.token : '--';
      kpiDone.textContent = String(doneItems.length);
      kpiPaid.textContent = `INR ${paidItems.length * OPD_FEE}`;

      const term = (filterSearch.value || '').trim().toLowerCase();
      const dVal = filterDate.value;
      const stVal = filterStatus.value;
      const pVal = filterPayment.value;
      const sVal = filterSource.value;

      const filtered = queue.filter((item) => {
        if (term) {
          const hay = `${item.token} ${item.name} ${item.phone} ${item.concern}`.toLowerCase();
          if (!hay.includes(term)) return false;
        }
        if (dVal && item.date !== dVal) return false;
        if (stVal !== 'all' && item.status !== stVal) return false;
        if (pVal === 'Paid' && !item.paid) return false;
        if (pVal === 'Unpaid' && item.paid) return false;
        if (sVal !== 'all' && item.source !== sVal) return false;
        return true;
      });

      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:28px;">No matching OPD tokens found.</td></tr>`;
        return;
      }

      tbody.innerHTML = filtered.map((item) => {
        const statusClass = item.status === 'serving' ? 'status-serving' : item.status === 'done' ? 'status-done' : 'status-waiting';
        const statusLabel = item.status === 'serving' ? 'Now Serving' : item.status === 'done' ? 'Done' : 'Waiting';
        const payClass = item.paid ? 'status-paid' : 'status-unpaid';
        const payLabel = item.paid ? 'Paid' : 'Unpaid';

        return `
          <tr data-id="${escapeHtml(item.id)}">
            <td><strong>${escapeHtml(item.token)}</strong><div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(item.date)}</div></td>
            <td><strong>${escapeHtml(item.name)}</strong><div style="font-size:0.78rem;color:var(--navy-muted);">+91 ${escapeHtml(item.phone)}</div></td>
            <td><div>${escapeHtml(item.concern)}</div><div style="font-size:0.76rem;color:var(--text-muted);">${escapeHtml(item.slot)}</div></td>
            <td>${escapeHtml(item.source)}</td>
            <td><span class="status-badge ${payClass}">${payLabel}</span></td>
            <td><span class="status-badge ${statusClass}">${statusLabel}</span></td>
            <td>
              <div class="row-actions">
                ${item.status === 'waiting' ? `<button type="button" class="btn btn-primary btn-xs" data-act="callin">Call In</button>` : ''}
                ${item.status === 'serving' ? `<button type="button" class="btn btn-soft btn-xs" data-act="done">Done</button>` : ''}
                ${item.status !== 'waiting' ? `<button type="button" class="btn btn-secondary btn-xs" data-act="undo">Undo</button>` : ''}
                ${item.paid
                  ? `<button type="button" class="btn btn-secondary btn-xs" data-act="unpay">Unpay</button>`
                  : `<button type="button" class="btn btn-soft btn-xs" data-act="markpaid">Mark Paid</button>`}
                <button type="button" class="btn btn-secondary btn-xs" data-act="parcha">Print Parcha</button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
    }

    function updateItem(id, updater) {
      const queue = loadQueue();
      const target = queue.find((q) => q.id === id);
      if (!target) return;
      updater(target, queue);
      saveQueue(queue);
      renderAdmin();
    }

    function printParcha(item) {
      const area = document.getElementById('parchaPrintArea');
      area.style.display = 'block';
      area.innerHTML = `
        <div style="border: 2px solid #1e293b; border-radius: 12px; padding: 24px; max-width: 720px; margin: 0 auto;">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #059669;padding-bottom:12px;margin-bottom:16px;">
            <div>
              <h2 style="margin:0;font-size:1.35rem;">Dr. Rakesh Neuro City Hospital</h2>
              <div style="font-size:0.85rem;color:#475569;">Dr. Rakesh Singh (MBBS, MS, DNBss — Neurosurgeon) | 01, Madhotanda Rd, Pilibhit</div>
            </div>
            <div style="font-weight:800;font-size:1.25rem;color:#059669;">Token: ${escapeHtml(item.token)}</div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;font-size:0.9rem;margin-bottom:18px;border-bottom:1px solid #cbd5e1;padding-bottom:12px;">
            <div><strong>Patient:</strong> ${escapeHtml(item.name)}</div>
            <div><strong>Mobile:</strong> +91 ${escapeHtml(item.phone)}</div>
            <div><strong>Date:</strong> ${escapeHtml(item.date)}</div>
            <div><strong>Age/Gender:</strong> ${escapeHtml(item.age)} / ${escapeHtml(item.gender)}</div>
            <div><strong>Concern:</strong> ${escapeHtml(item.concern)}</div>
            <div><strong>Fee:</strong> ${item.paid ? 'Paid (INR 500)' : 'Unpaid'}</div>
          </div>
          <div style="min-height: 280px; border: 1px dashed #94a3b8; border-radius: 8px; padding: 14px;">
            <div style="font-weight:700;color:#475569;margin-bottom:8px;">Rx / Clinical Notes:</div>
          </div>
        </div>
      `;
      window.print();
      setTimeout(() => {
        area.style.display = 'none';
      }, 300);
    }

    tbody.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const tr = btn.closest('tr[data-id]');
      if (!tr) return;
      const id = tr.getAttribute('data-id');
      const act = btn.getAttribute('data-act');

      if (act === 'callin') {
        updateItem(id, (item, queue) => {
          queue.forEach((q) => {
            if (q.status === 'serving') {
              q.prevStatus = 'serving';
              q.status = 'done';
            }
          });
          item.prevStatus = item.status;
          item.status = 'serving';
        });
      } else if (act === 'done') {
        updateItem(id, (item) => {
          item.prevStatus = item.status;
          item.status = 'done';
        });
      } else if (act === 'undo') {
        updateItem(id, (item) => {
          item.status = item.prevStatus === 'serving' ? 'serving' : 'waiting';
          item.prevStatus = null;
        });
      } else if (act === 'markpaid') {
        updateItem(id, (item) => { item.paid = true; });
      } else if (act === 'unpay') {
        updateItem(id, (item) => { item.paid = false; });
      } else if (act === 'parcha') {
        const item = loadQueue().find((q) => q.id === id);
        if (item) printParcha(item);
      }
    });

    document.getElementById('btnCallNext').addEventListener('click', () => {
      const queue = loadQueue();
      queue.forEach((q) => {
        if (q.status === 'serving') {
          q.prevStatus = 'serving';
          q.status = 'done';
        }
      });
      const next = queue.find((q) => q.status === 'waiting');
      if (next) {
        next.prevStatus = 'waiting';
        next.status = 'serving';
      }
      saveQueue(queue);
      renderAdmin();
    });

    document.getElementById('btnResetDemo').addEventListener('click', () => {
      saveQueue(createSeedQueue());
      renderAdmin();
    });

    // Walk-in Modal
    const walkinModal = document.getElementById('walkinModal');
    const walkinForm = document.getElementById('walkinForm');
    const wName = document.getElementById('wName');
    const wPhone = document.getElementById('wPhone');
    const errWName = document.getElementById('errWName');
    const errWPhone = document.getElementById('errWPhone');

    function openWalkin() {
      walkinModal.classList.add('open');
      walkinModal.setAttribute('aria-hidden', 'false');
    }
    function closeWalkin() {
      walkinModal.classList.remove('open');
      walkinModal.setAttribute('aria-hidden', 'true');
      walkinForm.reset();
      errWName.textContent = '';
      errWPhone.textContent = '';
      wName.classList.remove('invalid');
      wPhone.classList.remove('invalid');
    }

    document.getElementById('btnOpenWalkin').addEventListener('click', openWalkin);
    document.getElementById('closeWalkinModal').addEventListener('click', closeWalkin);
    document.getElementById('cancelWalkinBtn').addEventListener('click', closeWalkin);

    wPhone.addEventListener('input', () => {
      wPhone.value = wPhone.value.replace(/\D/g, '').slice(0, 10);
    });

    walkinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      const nameVal = wName.value.trim();
      if ((nameVal.match(/[A-Za-z\u0900-\u097F]/g) || []).length < 2) {
        wName.classList.add('invalid');
        errWName.textContent = 'Enter a valid name (at least 2 letters).';
        ok = false;
      } else {
        wName.classList.remove('invalid');
        errWName.textContent = '';
      }

      if (!MOBILE_REGEX.test(wPhone.value.trim())) {
        wPhone.classList.add('invalid');
        errWPhone.textContent = 'Enter a valid 10-digit Indian mobile (6-9).';
        ok = false;
      } else {
        wPhone.classList.remove('invalid');
        errWPhone.textContent = '';
      }

      if (!ok) return;

      const queue = loadQueue();
      queue.push({
        id: 'wk-' + Date.now(),
        token: nextTokenNumber(queue),
        name: nameVal,
        phone: wPhone.value.trim(),
        age: '-',
        gender: '-',
        date: getTodayISO(),
        slot: 'Walk-in Desk',
        concern: document.getElementById('wConcern').value,
        source: document.getElementById('wSource').value,
        paymentMethod: document.getElementById('wPaid').value === 'Paid' ? 'Cash/UPI Counter' : 'Pay at Hospital',
        paid: document.getElementById('wPaid').value === 'Paid',
        status: 'waiting',
        prevStatus: null,
        createdAt: new Date().toISOString()
      });
      saveQueue(queue);
      closeWalkin();
      renderAdmin();
    });

    [filterSearch, filterDate, filterStatus, filterPayment, filterSource].forEach((el) => {
      el.addEventListener('input', renderAdmin);
      el.addEventListener('change', renderAdmin);
    });

    window.__rnchRefreshView = renderAdmin;
    renderAdmin();

    if (syncChannel) syncChannel.addEventListener('message', renderAdmin);
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) renderAdmin();
    });
  }

  /* ========================================================================
     TV DISPLAY PAGE (tv.html)
     ======================================================================== */
  function initTvPage() {
    const timeEl = document.getElementById('tvClockTime');
    const dateEl = document.getElementById('tvClockDate');
    const tokenEl = document.getElementById('tvServingToken');
    const nameEl = document.getElementById('tvServingName');
    const concernEl = document.getElementById('tvServingConcern');
    const waitCountEl = document.getElementById('tvWaitingCount');
    const upcomingListEl = document.getElementById('tvUpcomingList');

    function updateClock() {
      const now = new Date();
      timeEl.textContent = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      dateEl.textContent = now.toLocaleDateString(currentLang === 'hi' ? 'hi-IN' : 'en-IN', {
        weekday: 'long', day: 'numeric', month: 'short', year: 'numeric'
      });
    }

    function renderTv() {
      const queue = loadQueue();
      const serving = queue.find((q) => q.status === 'serving');
      const waiting = queue.filter((q) => q.status === 'waiting');

      if (serving) {
        tokenEl.textContent = serving.token;
        nameEl.textContent = serving.name;
        concernEl.textContent = `${serving.concern} • ${serving.slot}`;
      } else {
        tokenEl.textContent = '--';
        nameEl.textContent = currentLang === 'hi' ? 'अगले मरीज की प्रतीक्षा' : 'Waiting for next patient';
        concernEl.textContent = currentLang === 'hi'
          ? 'कृपया अपनी पुरानी CT / MRI / EEG रिपोर्ट तैयार रखें।'
          : 'Please keep your previous CT/MRI/EEG reports ready.';
      }

      waitCountEl.textContent = `${waiting.length} ${currentLang === 'hi' ? 'प्रतीक्षा में' : 'Waiting'}`;

      if (!waiting.length) {
        upcomingListEl.innerHTML = `<div style="padding: 20px; text-align:center; color: var(--text-muted);">${currentLang === 'hi' ? 'कतार में कोई टोकन प्रतीक्षा में नहीं है।' : 'No tokens currently waiting in queue.'}</div>`;
        return;
      }

      upcomingListEl.innerHTML = waiting.slice(0, 6).map((item) => `
        <div class="tv-upcoming-item">
          <div>
            <div style="font-weight:700;font-size:1.05rem;">${escapeHtml(item.name)}</div>
            <div style="font-size:0.82rem;color:var(--navy-muted);">${escapeHtml(item.concern)}</div>
          </div>
          <div class="tv-upcoming-token">${escapeHtml(item.token)}</div>
        </div>
      `).join('');
    }

    updateClock();
    setInterval(updateClock, 1000);
    window.__rnchRefreshView = () => {
      updateClock();
      renderTv();
    };
    renderTv();

    if (syncChannel) syncChannel.addEventListener('message', renderTv);
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) renderTv();
    });
  }

  /* ========================================================================
     Bootstrap
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initLangToggle();
    const page = document.body.getAttribute('data-page');
    if (page === 'patient') initPatientPage();
    else if (page === 'admin') initAdminPage();
    else if (page === 'tv') initTvPage();
  });
})();

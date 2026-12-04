/* ==========================================================================
   Dr. Rakesh Neuro City Hospital (RNCH) — Concept V4 Shared App Logic
   Shared across index.html, admin.html, and tv.html
   Storage: localStorage ('rnch_v4_queue') + BroadcastChannel ('rnch_v4_sync')
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'rnch_v4_queue';
  const LANG_KEY = 'rnch_v4_lang';
  const CHANNEL_NAME = 'rnch_v4_sync';
  const OPD_FEE = 500;

  let syncChannel = null;
  try {
    if ('BroadcastChannel' in window) {
      syncChannel = new BroadcastChannel(CHANNEL_NAME);
    }
  } catch (e) {
    syncChannel = null;
  }

  let currentLang = localStorage.getItem(LANG_KEY) || 'en';
  let pendingOnlineBooking = null;
  let activeReceiptRecord = null;

  /* ------------------------------------------------------------------------
     Bilingual Dictionary (EN / हिंदी) — Zero Emojis
     ------------------------------------------------------------------------ */
  const I18N = {
    en: {
      hospitalName: 'Dr. Rakesh Neuro City Hospital',
      open24x7: 'Open 24 Hours | Pilibhit',
      navServices: 'Treatments',
      navIcu: 'ICU & Tests',
      navBook: 'Book OPD',
      navContact: 'Location',
      navAdmin: 'Staff Desk',
      navTv: 'TV Screen',
      callEmergency: '24x7 Emergency',
      heroBadge24: '24x7 Neuro & Trauma Care',
      heroBadgePilibhit: 'Pilibhit, UP',
      heroTitle: 'Brain, Spine & Nerve Specialist Care — Fast Digital OPD',
      heroDesc: 'Book your OPD token in 30 seconds, pay via UPI or at reception, and track your live queue number from your phone.',
      btnBookNow: 'Book OPD Token',
      btnCallNow: 'Call 8869883121',
      doctorName: 'Dr. Rakesh Singh',
      doctorQual: 'MBBS, MS, DNBss — Neurosurgeon',
      doctorExp: 'Ex-Max, B.L. Kapur & GTB Hospital, Delhi',
      ratingGoogle: '4.9 (70+ Reviews)',
      ratingJustdial: '4.8 (407+ Ratings)',
      tileBookTitle: 'Book OPD',
      tileBookSub: 'Get instant token',
      tileTreatTitle: 'Treatments',
      tileTreatSub: 'Brain & Spine care',
      tileIcuTitle: 'ICU & EEG/EMG',
      tileIcuSub: '24x7 Diagnostics',
      tileEmergTitle: 'Emergency',
      tileEmergSub: '8869883121 / 8474913803',
      liveNowServing: 'Now Serving in OPD',
      liveWaitingCount: 'Waiting in Queue',
      liveViewTv: 'Open TV Screen',
      treatTitle: 'Specialized Neuro & Spine Treatments',
      treatSub: 'Comprehensive brain, spine, and nerve care under one roof',
      t1Title: 'Headache & Migraine',
      t1Desc: 'Chronic headache, migraine, vertigo, and sinus-related neurological evaluation.',
      t2Title: 'Brain Stroke & Paralysis',
      t2Desc: '24x7 emergency stroke management, clot care, and neuro-rehabilitation.',
      t3Title: 'Spine & Slip Disc',
      t3Desc: 'Back pain, sciatica, cervical spondylosis, and minimally invasive spine surgery.',
      t4Title: 'Epilepsy & Seizures',
      t4Desc: 'Fits, blackout episodes, pediatric & adult epilepsy management with EEG.',
      t5Title: 'Nerve & Muscle Disorders',
      t5Desc: 'Neuropathy, tingling, numbness, carpal tunnel, and Guillain-Barre care.',
      t6Title: 'Head & Spine Trauma',
      t6Desc: '24-hour accident, head injury, brain hemorrhage, and emergency neurosurgery.',
      icuTitle: 'Neuro ICU & Diagnostic Lab',
      icuSub: 'Equipped for critical neuro emergencies & precision nerve testing',
      icuDesc: 'Our dedicated Neuro ICU features 24x7 ventilator support, multipara monitoring, and in-house neuro-diagnostics so patients in Pilibhit do not need to travel to Delhi or Bareilly.',
      fac1Title: '24x7 Neuro ICU',
      fac1Sub: 'Ventilator & Trauma Care',
      fac2Title: 'Digital EEG',
      fac2Sub: 'Brain wave & fits testing',
      fac3Title: 'EMG & NCV',
      fac3Sub: 'Nerve & muscle conduction',
      fac4Title: '24x7 Pharmacy',
      fac4Sub: 'In-house neuro medicines',
      casesTitle: 'Featured Recovery Cases',
      casesSub: 'Complex brain & spine surgeries successfully performed in Pilibhit',
      c1Tag: 'Brain Surgery',
      c1Title: 'Critical Brain Clot Removed',
      c1Desc: 'Emergency craniotomy saved a trauma patient brought in unconscious after a highway accident.',
      c2Tag: 'Spine Care',
      c2Title: 'Walked Again After Slip Disc',
      c2Desc: 'Severe lumbar disc compression causing leg paralysis treated with micro-discectomy.',
      c3Tag: 'Stroke Recovery',
      c3Title: 'Timely Paralysis Reversal',
      c3Desc: 'Rapid stroke protocol and Neuro ICU care restored speech and limb movement.',
      bookTitle: 'Book OPD Appointment',
      bookSub: 'Strict validation ensures your token & digital Parcha are accurate',
      lblName: 'Patient Full Name',
      phName: 'Enter patient full name',
      errName: 'Please enter patient full name (at least 2 characters).',
      lblPhone: 'Mobile Number (10 digits)',
      phPhone: '10-digit mobile number',
      errPhone: 'Enter a valid 10-digit Indian mobile number (starts with 6-9).',
      lblAge: 'Age (Years)',
      phAge: 'Age',
      errAge: 'Enter valid age (1 to 120).',
      lblGender: 'Gender',
      optMale: 'Male',
      optFemale: 'Female',
      optOther: 'Other',
      lblDate: 'Visit Date',
      errDate: 'Please select a visit date.',
      lblSlot: 'OPD Time Slot',
      optMorning: 'Morning (9:00 AM - 1:00 PM)',
      optEvening: 'Evening (4:00 PM - 8:00 PM)',
      optEmergency: 'Emergency (24x7)',
      lblTreatment: 'Problem / Department',
      lblNotes: 'Symptoms / Notes (Optional)',
      phNotes: 'Briefly describe symptoms (e.g. headache since 3 days)',
      lblPayMode: 'Payment Option',
      payUpiTitle: 'Pay Now via UPI',
      payUpiSub: 'Instant priority token (Demo)',
      payCashTitle: 'Pay at Reception',
      payCashSub: 'Cash / UPI at hospital desk',
      summaryTitle: 'OPD Fee Summary',
      summaryConsult: 'Dr. Rakesh Singh Consultation',
      summaryReg: 'Digital Parcha & Token',
      summaryFree: 'Included',
      summaryTotal: 'Total Payable',
      btnSubmitBooking: 'Confirm & Generate Token',
      locTitle: 'Hospital Location & 24x7 Contact',
      locSub: '01, Madhotanda Rd, near Gahuniya Railway Crossing, Surbhi Colony, Pilibhit, UP 262001',
      lblPhones: 'Helpline Numbers',
      lblEmail: 'Email Address',
      lblAddress: 'Hospital Address',
      btnDirections: 'Open in Google Maps',
      bottomHome: 'Home',
      bottomTreat: 'Treatments',
      bottomBook: 'Book OPD',
      bottomCall: 'Call 24x7',
      upiTitle: 'UPI Demo Payment',
      upiScanText: 'Scan QR or tap Simulate Payment to complete ₹500 OPD fee.',
      upiBtnConfirm: 'Simulate Payment Success',
      upiBtnCash: 'Pay at Reception Instead',
      receiptTitle: 'Digital OPD Parcha / Receipt',
      receiptTokenLabel: 'OPD TOKEN NUMBER',
      btnPrintReceipt: 'Print Parcha',
      btnWhatsappReceipt: 'Share on WhatsApp',
      /* Admin Strings */
      adminTitle: 'RNCH Staff & Reception Kiosk',
      adminSub: 'Real-time Queue & Parcha Desk',
      statTotal: 'Total Today',
      statWaiting: 'Waiting',
      statServing: 'In Consultation',
      statDone: 'Completed',
      statPaid: 'Paid Revenue',
      btnCallNext: 'Call Next Patient',
      btnAddWalkin: 'Add Call / Walk-in',
      btnResetDemo: 'Reset Demo',
      phSearch: 'Search name, phone, or token...',
      filterAllDates: 'All Dates',
      filterToday: 'Today Only',
      filterAllPay: 'All Payments',
      filterPaid: 'Paid Only',
      filterUnpaid: 'Unpaid Only',
      filterAllSource: 'All Sources',
      filterAllStatus: 'All Statuses',
      actCallIn: 'Call In',
      actDone: 'Done',
      actUndo: 'Undo',
      actMarkPaid: 'Mark Paid',
      actUnpay: 'Unpay',
      actPrintParcha: 'Print Parcha',
      walkinModalTitle: 'Add Call / Walk-in Patient',
      lblSource: 'Booking Source',
      lblPaidNow: 'Fee Collected (₹500)?',
      btnSaveWalkin: 'Add to Queue & Get Token',
      /* TV Strings */
      tvNowServing: 'NOW SERVING / अभी अंदर हैं',
      tvNextQueue: 'NEXT IN QUEUE / अगला नंबर',
      tvReadyNext: 'Ready for Next Patient',
      tvEmergencyBar: '24x7 Neuro & Trauma Emergency: 8869883121, 8474913803 | Dr. Rakesh Neuro City Hospital, Pilibhit'
    },
    hi: {
      hospitalName: 'डॉ. राकेश न्यूरोसिटी हॉस्पिटल',
      open24x7: '24 घंटे खुला | पीलीभीत',
      navServices: 'इलाज',
      navIcu: 'ICU व जांच',
      navBook: 'OPD बुकिंग',
      navContact: 'पता व मैप',
      navAdmin: 'स्टाफ डेस्क',
      navTv: 'TV स्क्रीन',
      callEmergency: '24x7 इमरजेंसी',
      heroBadge24: '24x7 न्यूरो व ट्रॉमा केयर',
      heroBadgePilibhit: 'पीलीभीत, उ.प्र.',
      heroTitle: 'मस्तिष्क, रीढ़ और नसों का विशेषज्ञ इलाज — तेज़ डिजिटल OPD',
      heroDesc: '30 सेकंड में अपना OPD टोकन बुक करें, UPI या रिसेप्शन पर भुगतान करें और फोन पर लाइव नंबर देखें।',
      btnBookNow: 'OPD टोकन बुक करें',
      btnCallNow: 'कॉल करें 8869883121',
      doctorName: 'डॉ. राकेश सिंह',
      doctorQual: 'MBBS, MS, DNBss — न्यूरोसर्जन',
      doctorExp: 'पूर्व चिकित्सक: मैक्स, बी.एल. कपूर व GTB हॉस्पिटल, दिल्ली',
      ratingGoogle: '4.9 (70+ समीक्षाएं)',
      ratingJustdial: '4.8 (407+ रेटिंग)',
      tileBookTitle: 'OPD बुकिंग',
      tileBookSub: 'तुरंत टोकन पाएं',
      tileTreatTitle: 'इलाज',
      tileTreatSub: 'दिमाग व रीढ़',
      tileIcuTitle: 'ICU व EEG/EMG',
      tileIcuSub: '24x7 जांच सुविधा',
      tileEmergTitle: 'इमरजेंसी',
      tileEmergSub: '8869883121 / 8474913803',
      liveNowServing: 'अभी OPD में चल रहा नंबर',
      liveWaitingCount: 'प्रतीक्षा में मरीज़',
      liveViewTv: 'TV स्क्रीन देखें',
      treatTitle: 'विशेष न्यूरो और स्पाइन इलाज',
      treatSub: 'दिमाग, रीढ़ की हड्डी और नसों का संपूर्ण इलाज एक ही छत के नीचे',
      t1Title: 'सिरदर्द और माइग्रेन',
      t1Desc: 'पुराना सिरदर्द, माइग्रेन, चक्कर आना और नसों से जुड़े दर्द का इलाज।',
      t2Title: 'ब्रेन स्ट्रोक और लकवा',
      t2Desc: '24x7 इमरजेंसी स्ट्रोक इलाज, थक्का हटाना और न्यूरो रिहैबिलिटेशन।',
      t3Title: 'रीढ़ की हड्डी व स्लिप डिस्क',
      t3Desc: 'कमर दर्द, साइटिका, सर्वाइकल और दूरबीन द्वारा रीढ़ की सर्जरी।',
      t4Title: 'मिर्गी और दौरे (EEG)',
      t4Desc: 'दौरे पड़ना, बेहोशी और बच्चों व बड़ों की मिर्गी का डिजिटल EEG से इलाज।',
      t5Title: 'नसों व मांसपेशियों के रोग',
      t5Desc: 'हाथ-पैर सुन्न होना, झनझनाहट, नस दबना और न्यूरोपैथी का इलाज।',
      t6Title: 'सिर व रीढ़ की गंभीर चोट',
      t6Desc: '24 घंटे एक्सीडेंट, सिर की चोट, ब्रेन हेमरेज और इमरजेंसी न्यूरोसर्जरी।',
      icuTitle: 'न्यूरो ICU और डायग्नोस्टिक लैब',
      icuSub: 'गंभीर न्यूरो इमरजेंसी और सटीक नसों की जांच के लिए आधुनिक सुविधा',
      icuDesc: 'हमारे न्यूरो ICU में 24x7 वेंटिलेटर, मॉनिटर और इन-हाउस EEG/EMG/NCV जांच उपलब्ध है ताकि पीलीभीत के मरीजों को दिल्ली या बरेली न जाना पड़े।',
      fac1Title: '24x7 न्यूरो ICU',
      fac1Sub: 'वेंटिलेटर व ट्रॉमा केयर',
      fac2Title: 'डिजिटल EEG',
      fac2Sub: 'दिमाग और दौरे की जांच',
      fac3Title: 'EMG और NCV',
      fac3Sub: 'नसों व मांसपेशियों की जांच',
      fac4Title: '24x7 मेडिकल स्टोर',
      fac4Sub: 'अस्पताल में दवा उपलब्ध',
      casesTitle: 'सफल इलाज की प्रमुख खबरें',
      casesSub: 'पीलीभीत में सफलतापूर्वक किए गए जटिल ब्रेन व स्पाइन ऑपरेशन',
      c1Tag: 'ब्रेन सर्जरी',
      c1Title: 'दिमाग का गंभीर थक्का निकाला गया',
      c1Desc: 'सड़क दुर्घटना के बाद बेहोश आए मरीज़ की इमरजेंसी सर्जरी कर जान बचाई गई।',
      c2Tag: 'स्पाइन केयर',
      c2Title: 'स्लिप डिस्क के बाद फिर से चले मरीज़',
      c2Desc: 'रीढ़ की नस दबने से पैर में लकवे का सफल माइक्रो-सर्जरी द्वारा इलाज।',
      c3Tag: 'स्ट्रोक रिकवरी',
      c3Title: 'समय पर इलाज से लकवे में सुधार',
      c3Desc: 'तेज़ स्ट्रोक प्रोटोकॉल और न्यूरो ICU देखभाल से मरीज़ की आवाज़ व हाथ-पैर ठीक हुए।',
      bookTitle: 'ऑनलाइन OPD अपॉइंटमेंट बुक करें',
      bookSub: 'सही जानकारी भरें ताकि आपका डिजिटल पर्चा और टोकन तुरंत बन सके',
      lblName: 'मरीज़ का पूरा नाम',
      phName: 'मरीज़ का पूरा नाम लिखें',
      errName: 'कृपया मरीज़ का पूरा नाम दर्ज करें (कम से कम 2 अक्षर)।',
      lblPhone: 'मोबाइल नंबर (10 अंक)',
      phPhone: '10 अंकों का मोबाइल नंबर',
      errPhone: 'सही 10 अंकों का मोबाइल नंबर दर्ज करें (6-9 से शुरू)।',
      lblAge: 'उम्र (साल)',
      phAge: 'उम्र',
      errAge: 'सही उम्र दर्ज करें (1 से 120)।',
      lblGender: 'लिंग',
      optMale: 'पुरुष',
      optFemale: 'महिला',
      optOther: 'अन्य',
      lblDate: 'दिखाने की तारीख',
      errDate: 'कृपया तारीख चुनें।',
      lblSlot: 'OPD का समय',
      optMorning: 'सुबह (9:00 AM - 1:00 PM)',
      optEvening: 'शाम (4:00 PM - 8:00 PM)',
      optEmergency: 'इमरजेंसी (24x7)',
      lblTreatment: 'समस्या / विभाग',
      lblNotes: 'लक्षण / टिप्पणी (वैकल्पिक)',
      phNotes: 'संक्षेप में समस्या लिखें (जैसे 3 दिन से सिरदर्द)',
      lblPayMode: 'भुगतान का तरीका',
      payUpiTitle: 'UPI से अभी भुगतान करें',
      payUpiSub: 'तुरंत प्राथमिकता टोकन (डेमो)',
      payCashTitle: 'रिसेप्शन पर भुगतान करें',
      payCashSub: 'अस्पताल काउंटर पर नकद / UPI',
      summaryTitle: 'OPD शुल्क विवरण',
      summaryConsult: 'डॉ. राकेश सिंह परामर्श शुल्क',
      summaryReg: 'डिजिटल पर्चा व टोकन',
      summaryFree: 'शामिल',
      summaryTotal: 'कुल देय राशि',
      btnSubmitBooking: 'कन्फर्म करें और टोकन पाएं',
      locTitle: 'अस्पताल का पता व 24x7 संपर्क',
      locSub: '01, माधोटांडा रोड, गहुनिया रेलवे क्रॉसिंग के पास, सुरभि कॉलोनी, पीलीभीत, उ.प्र. 262001',
      lblPhones: 'हेल्पलाइन नंबर',
      lblEmail: 'ईमेल पता',
      lblAddress: 'अस्पताल का पता',
      btnDirections: 'गूगल मैप में खोलें',
      bottomHome: 'होम',
      bottomTreat: 'इलाज',
      bottomBook: 'OPD बुक',
      bottomCall: 'कॉल 24x7',
      upiTitle: 'UPI डेमो भुगतान',
      upiScanText: '₹500 OPD शुल्क पूरा करने के लिए QR स्कैन करें या भुगतान सफल बटन दबाएं।',
      upiBtnConfirm: 'भुगतान सफल (सिमुलेट)',
      upiBtnCash: 'रिसेप्शन पर भुगतान चुनें',
      receiptTitle: 'डिजिटल OPD पर्चा / रसीद',
      receiptTokenLabel: 'OPD टोकन नंबर',
      btnPrintReceipt: 'पर्चा प्रिंट करें',
      btnWhatsappReceipt: 'WhatsApp पर भेजें',
      /* Admin Strings */
      adminTitle: 'RNCH स्टाफ व रिसेप्शन कियोस्क',
      adminSub: 'लाइव क्यू और पर्चा डेस्क',
      statTotal: 'आज के कुल मरीज़',
      statWaiting: 'प्रतीक्षा में',
      statServing: 'अंदर परामर्श में',
      statDone: 'पूर्ण हुए',
      statPaid: 'कुल जमा शुल्क',
      btnCallNext: 'अगला मरीज़ बुलाएं',
      btnAddWalkin: 'कॉल / वॉक-इन जोड़ें',
      btnResetDemo: 'डेमो रीसेट करें',
      phSearch: 'नाम, मोबाइल या टोकन से खोजें...',
      filterAllDates: 'सभी तारीखें',
      filterToday: 'केवल आज',
      filterAllPay: 'सभी भुगतान',
      filterPaid: 'भुगतान हो गया',
      filterUnpaid: 'भुगतान बाकी',
      filterAllSource: 'सभी माध्यम',
      filterAllStatus: 'सभी स्थिति',
      actCallIn: 'अंदर बुलाएं',
      actDone: 'पूर्ण',
      actUndo: 'वापस लें',
      actMarkPaid: 'Paid करें',
      actUnpay: 'Unpaid करें',
      actPrintParcha: 'पर्चा प्रिंट',
      walkinModalTitle: 'कॉल / वॉक-इन मरीज़ जोड़ें',
      lblSource: 'बुकिंग माध्यम',
      lblPaidNow: 'शुल्क जमा (₹500)?',
      btnSaveWalkin: 'क्यू में जोड़ें और टोकन बनाएं',
      /* TV Strings */
      tvNowServing: 'अभी अंदर हैं / NOW SERVING',
      tvNextQueue: 'अगला नंबर / NEXT IN QUEUE',
      tvReadyNext: 'अगले मरीज़ के लिए तैयार',
      tvEmergencyBar: '24x7 न्यूरो व ट्रॉमा इमरजेंसी: 8869883121, 8474913803 | डॉ. राकेश न्यूरोसिटी हॉस्पिटल, पीलीभीत'
    }
  };

  /* ------------------------------------------------------------------------
     Helpers & Data Store
     ------------------------------------------------------------------------ */
  function getTodayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getSeedQueue() {
    const today = getTodayISO();
    const now = Date.now();
    return [
      {
        id: 'seed-1',
        token: 'RNCH-101',
        name: 'Ramesh Kumar Verma',
        phone: '9837124501',
        age: '54',
        gender: 'Male',
        date: today,
        slot: 'Morning (9:00 AM - 1:00 PM)',
        treatment: 'Brain Stroke & Paralysis',
        notes: 'Follow-up after stroke recovery',
        source: 'Walk-in',
        status: 'done',
        prevStatus: 'serving',
        paid: true,
        fee: OPD_FEE,
        paymentMethod: 'Cash/Reception',
        createdAt: new Date(now - 3600000).toISOString()
      },
      {
        id: 'seed-2',
        token: 'RNCH-102',
        name: 'Sunita Devi',
        phone: '9412876543',
        age: '42',
        gender: 'Female',
        date: today,
        slot: 'Morning (9:00 AM - 1:00 PM)',
        treatment: 'Spine & Slip Disc',
        notes: 'Lower back pain radiating to left leg',
        source: 'Online',
        status: 'serving',
        prevStatus: 'waiting',
        paid: true,
        fee: OPD_FEE,
        paymentMethod: 'UPI',
        createdAt: new Date(now - 2400000).toISOString()
      },
      {
        id: 'seed-3',
        token: 'RNCH-103',
        name: 'Mohd. Arif Khan',
        phone: '9758112233',
        age: '29',
        gender: 'Male',
        date: today,
        slot: 'Morning (9:00 AM - 1:00 PM)',
        treatment: 'Headache & Migraine',
        notes: 'Severe migraine since 1 week',
        source: 'Call',
        status: 'waiting',
        prevStatus: null,
        paid: false,
        fee: OPD_FEE,
        paymentMethod: 'Cash/Reception',
        createdAt: new Date(now - 1800000).toISOString()
      },
      {
        id: 'seed-4',
        token: 'RNCH-104',
        name: 'Kavita Gangwar',
        phone: '8923445566',
        age: '35',
        gender: 'Female',
        date: today,
        slot: 'Evening (4:00 PM - 8:00 PM)',
        treatment: 'Epilepsy & Seizures (EEG)',
        notes: 'EEG test & consultation',
        source: 'Online',
        status: 'waiting',
        prevStatus: null,
        paid: true,
        fee: OPD_FEE,
        paymentMethod: 'UPI',
        createdAt: new Date(now - 900000).toISOString()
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
    refreshActiveView();
  }

  function generateNextToken(queue) {
    let maxNum = 100;
    queue.forEach((item) => {
      const match = String(item.token || '').match(/(\d+)$/);
      if (match) {
        const n = parseInt(match[1], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    return `RNCH-${maxNum + 1}`;
  }

  /* ------------------------------------------------------------------------
     Language Toggle
     ------------------------------------------------------------------------ */
  function t(key) {
    const dict = I18N[currentLang] || I18N.en;
    return dict[key] || I18N.en[key] || key;
  }

  function applyLanguage(lang) {
    currentLang = lang === 'hi' ? 'hi' : 'en';
    localStorage.setItem(LANG_KEY, currentLang);
    document.documentElement.lang = currentLang === 'hi' ? 'hi' : 'en';

    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang-btn') === currentLang);
    });

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });

    refreshActiveView();
  }

  function initLanguageToggle() {
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyLanguage(btn.getAttribute('data-lang-btn'));
      });
    });
    applyLanguage(currentLang);
  }

  /* ------------------------------------------------------------------------
     Receipt / Parcha Modal (Shared by index.html & admin.html)
     ------------------------------------------------------------------------ */
  function openReceiptModal(record) {
    const modal = document.getElementById('receiptModal');
    if (!modal || !record) return;
    activeReceiptRecord = record;

    const setEl = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setEl('rcpToken', record.token);
    setEl('rcpName', record.name);
    setEl('rcpPhone', record.phone);
    setEl('rcpAgeGender', `${record.age} yrs / ${record.gender}`);
    setEl('rcpDate', record.date);
    setEl('rcpSlot', record.slot);
    setEl('rcpTreatment', record.treatment);
    setEl(
      'rcpPayment',
      record.paid
        ? `PAID (Rs. ${record.fee} - ${record.paymentMethod})`
        : `PAY AT RECEPTION (Rs. ${record.fee})`
    );

    const waBtn = document.getElementById('rcpWhatsappBtn');
    if (waBtn) {
      const msg = [
        'Dr. Rakesh Neuro City Hospital (RNCH), Pilibhit',
        `OPD Token: ${record.token}`,
        `Patient: ${record.name} (${record.age} yrs, ${record.gender})`,
        `Date: ${record.date} | ${record.slot}`,
        `Department: ${record.treatment}`,
        `Payment: ${record.paid ? 'PAID (Rs. ' + record.fee + ')' : 'Pay at Reception (Rs. ' + record.fee + ')'}`,
        'Address: 01, Madhotanda Rd, near Gahuniya Railway Crossing, Pilibhit',
        'Helpline: 8869883121, 8474913803'
      ].join('\n');
      const cleanPhone = String(record.phone || '').replace(/\D/g, '');
      const waTarget = cleanPhone.length === 10 ? `91${cleanPhone}` : '';
      waBtn.href = `https://wa.me/${waTarget}?text=${encodeURIComponent(msg)}`;
    }

    modal.classList.add('open');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  }

  /* ------------------------------------------------------------------------
     Patient Website (index.html)
     ------------------------------------------------------------------------ */
  function renderPatientLiveStrip() {
    const tokenEl = document.getElementById('liveServingToken');
    const waitEl = document.getElementById('liveWaitingNum');
    if (!tokenEl || !waitEl) return;

    const queue = loadQueue();
    const serving = queue.find((q) => q.status === 'serving');
    const waitingCount = queue.filter((q) => q.status === 'waiting').length;

    tokenEl.textContent = serving ? serving.token : '--';
    waitEl.textContent = String(waitingCount);
  }

  function validateBookingForm() {
    const nameInput = document.getElementById('patientName');
    const phoneInput = document.getElementById('patientPhone');
    const ageInput = document.getElementById('patientAge');
    const dateInput = document.getElementById('visitDate');
    const slotInput = document.getElementById('visitSlot');
    const treatInput = document.getElementById('treatmentType');

    let firstInvalid = null;

    const setFieldError = (input, isInvalid) => {
      if (!input) return;
      const field = input.closest('.form-field');
      if (field) {
        field.classList.toggle('has-error', isInvalid);
      }
      if (isInvalid && !firstInvalid) {
        firstInvalid = input;
      }
    };

    const nameVal = (nameInput?.value || '').trim();
    setFieldError(nameInput, nameVal.length < 2);

    const phoneVal = (phoneInput?.value || '').trim();
    setFieldError(phoneInput, !/^[6-9]\d{9}$/.test(phoneVal));

    const ageVal = parseInt(ageInput?.value || '', 10);
    setFieldError(ageInput, isNaN(ageVal) || ageVal < 1 || ageVal > 120);

    const dateVal = (dateInput?.value || '').trim();
    setFieldError(dateInput, !dateVal);

    const slotVal = (slotInput?.value || '').trim();
    setFieldError(slotInput, !slotVal);

    const treatVal = (treatInput?.value || '').trim();
    setFieldError(treatInput, !treatVal);

    if (firstInvalid) {
      firstInvalid.focus();
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return null;
    }

    const genderEl = document.getElementById('patientGender');
    const notesEl = document.getElementById('patientNotes');
    const payEl = document.querySelector('input[name="payMethod"]:checked');

    return {
      name: nameVal,
      phone: phoneVal,
      age: String(ageVal),
      gender: genderEl ? genderEl.value : 'Male',
      date: dateVal,
      slot: slotVal,
      treatment: treatVal,
      notes: (notesEl?.value || '').trim(),
      payMethod: payEl ? payEl.value : 'UPI'
    };
  }

  function finalizeBooking(data, isPaid, methodLabel) {
    const queue = loadQueue();
    const newRecord = {
      id: `bk-${Date.now()}`,
      token: generateNextToken(queue),
      name: data.name,
      phone: data.phone,
      age: data.age,
      gender: data.gender,
      date: data.date,
      slot: data.slot,
      treatment: data.treatment,
      notes: data.notes,
      source: 'Online',
      status: 'waiting',
      prevStatus: null,
      paid: isPaid,
      fee: OPD_FEE,
      paymentMethod: methodLabel,
      createdAt: new Date().toISOString()
    };

    queue.push(newRecord);
    saveQueue(queue);

    const form = document.getElementById('opdBookingForm');
    if (form) {
      form.reset();
      const dateInput = document.getElementById('visitDate');
      if (dateInput) dateInput.value = getTodayISO();
    }

    openReceiptModal(newRecord);
  }

  function initPatientPage() {
    const form = document.getElementById('opdBookingForm');
    if (!form) return;

    const dateInput = document.getElementById('visitDate');
    if (dateInput && !dateInput.value) {
      dateInput.value = getTodayISO();
      dateInput.min = getTodayISO();
    }

    // Clear inline error as user types/changes
    form.querySelectorAll('input, select, textarea').forEach((el) => {
      const clearErr = () => {
        const field = el.closest('.form-field');
        if (field) field.classList.remove('has-error');
      };
      el.addEventListener('input', clearErr);
      el.addEventListener('change', clearErr);
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = validateBookingForm();
      if (!data) return;

      if (data.payMethod === 'UPI') {
        pendingOnlineBooking = data;
        const upiModal = document.getElementById('upiModal');
        if (upiModal) upiModal.classList.add('open');
      } else {
        finalizeBooking(data, false, 'Cash/Reception');
      }
    });

    const upiConfirmBtn = document.getElementById('upiConfirmBtn');
    if (upiConfirmBtn) {
      upiConfirmBtn.addEventListener('click', () => {
        if (!pendingOnlineBooking) return;
        const data = pendingOnlineBooking;
        pendingOnlineBooking = null;
        closeModal('upiModal');
        finalizeBooking(data, true, 'UPI');
      });
    }

    const upiSwitchCashBtn = document.getElementById('upiSwitchCashBtn');
    if (upiSwitchCashBtn) {
      upiSwitchCashBtn.addEventListener('click', () => {
        if (!pendingOnlineBooking) return;
        const data = pendingOnlineBooking;
        pendingOnlineBooking = null;
        closeModal('upiModal');
        finalizeBooking(data, false, 'Cash/Reception');
      });
    }

    renderPatientLiveStrip();
  }

  /* ------------------------------------------------------------------------
     Admin Kiosk Desk (admin.html)
     ------------------------------------------------------------------------ */
  function getFilteredAdminQueue() {
    const queue = loadQueue();
    const search = (document.getElementById('adminSearch')?.value || '').trim().toLowerCase();
    const dateFilter = document.getElementById('filterDate')?.value || 'all';
    const payFilter = document.getElementById('filterPay')?.value || 'all';
    const sourceFilter = document.getElementById('filterSource')?.value || 'all';
    const statusFilter = document.getElementById('filterStatus')?.value || 'all';
    const today = getTodayISO();

    return queue.filter((item) => {
      if (search) {
        const hay = `${item.token} ${item.name} ${item.phone} ${item.treatment}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      if (dateFilter === 'today' && item.date !== today) return false;
      if (payFilter === 'paid' && !item.paid) return false;
      if (payFilter === 'unpaid' && item.paid) return false;
      if (sourceFilter !== 'all' && item.source !== sourceFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      return true;
    });
  }

  function renderAdminQueue() {
    const listEl = document.getElementById('adminQueueList');
    if (!listEl) return;

    const allQueue = loadQueue();
    const today = getTodayISO();
    const todayQueue = allQueue.filter((q) => q.date === today);

    const setStat = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setStat('statTotal', String(todayQueue.length));
    setStat('statWaiting', String(allQueue.filter((q) => q.status === 'waiting').length));
    setStat('statServing', String(allQueue.filter((q) => q.status === 'serving').length));
    setStat('statDone', String(allQueue.filter((q) => q.status === 'done').length));
    const revenue = allQueue.filter((q) => q.paid).reduce((acc, q) => acc + (Number(q.fee) || OPD_FEE), 0);
    setStat('statPaid', `Rs. ${revenue}`);

    const filtered = getFilteredAdminQueue();

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="app-card" style="text-align:center; color: var(--text-secondary);">
          <strong>No matching patients found in queue.</strong>
        </div>
      `;
      return;
    }

    // Sort: serving first, then waiting, then done
    const order = { serving: 0, waiting: 1, done: 2 };
    const sorted = [...filtered].sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9));

    listEl.innerHTML = sorted
      .map((item) => {
        const statusClass =
          item.status === 'serving'
            ? 'status-serving'
            : item.status === 'done'
            ? 'status-done'
            : '';

        const statusBadge =
          item.status === 'serving'
            ? '<span class="badge badge-serving">In Consultation</span>'
            : item.status === 'done'
            ? '<span class="badge badge-done">Done</span>'
            : '<span class="badge badge-waiting">Waiting</span>';

        const payBadge = item.paid
          ? `<span class="badge badge-paid">Paid (Rs. ${item.fee})</span>`
          : `<span class="badge badge-unpaid">Unpaid (Rs. ${item.fee})</span>`;

        const sourceBadge = `<span class="badge badge-source">${escapeHtml(item.source)}</span>`;

        return `
          <div class="queue-row-card ${statusClass}" data-id="${escapeHtml(item.id)}">
            <div class="queue-row-main">
              <div class="token-pill">${escapeHtml(item.token)}</div>
              <div>
                <div style="font-size:1.05rem; font-weight:800; color:var(--text-primary);">
                  ${escapeHtml(item.name)}
                  <span style="font-size:0.82rem; font-weight:600; color:var(--text-secondary);">
                    (${escapeHtml(item.age)}y / ${escapeHtml(item.gender)})
                  </span>
                </div>
                <div style="font-size:0.86rem; color:var(--text-secondary); margin-top:2px;">
                  Tel: <strong>${escapeHtml(item.phone)}</strong> | ${escapeHtml(item.treatment)} | ${escapeHtml(item.date)}
                </div>
                <div class="badges-row">
                  ${statusBadge}
                  ${payBadge}
                  ${sourceBadge}
                </div>
              </div>
            </div>
            <div class="queue-row-actions">
              ${
                item.status !== 'serving'
                  ? `<button type="button" class="btn btn-primary btn-sm" data-action="call-in" data-id="${escapeHtml(item.id)}">${t('actCallIn')}</button>`
                  : ''
              }
              ${
                item.status !== 'done'
                  ? `<button type="button" class="btn btn-emerald btn-sm" data-action="done" data-id="${escapeHtml(item.id)}">${t('actDone')}</button>`
                  : ''
              }
              ${
                item.status !== 'waiting'
                  ? `<button type="button" class="btn btn-outline btn-sm" data-action="undo" data-id="${escapeHtml(item.id)}">${t('actUndo')}</button>`
                  : ''
              }
              <button type="button" class="btn btn-outline btn-sm" data-action="toggle-pay" data-id="${escapeHtml(item.id)}">
                ${item.paid ? t('actUnpay') : t('actMarkPaid')}
              </button>
              <button type="button" class="btn btn-outline btn-sm" data-action="print" data-id="${escapeHtml(item.id)}">
                ${t('actPrintParcha')}
              </button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function callNextPatient() {
    const queue = loadQueue();
    // Mark any currently serving as done
    queue.forEach((q) => {
      if (q.status === 'serving') {
        q.prevStatus = 'serving';
        q.status = 'done';
      }
    });
    // Promote next waiting
    const nextWaiting = queue.find((q) => q.status === 'waiting');
    if (nextWaiting) {
      nextWaiting.prevStatus = 'waiting';
      nextWaiting.status = 'serving';
    }
    saveQueue(queue);
  }

  function handleAdminRowAction(action, id) {
    const queue = loadQueue();
    const target = queue.find((q) => q.id === id);
    if (!target) return;

    if (action === 'call-in') {
      queue.forEach((q) => {
        if (q.status === 'serving' && q.id !== id) {
          q.prevStatus = 'serving';
          q.status = 'done';
        }
      });
      target.prevStatus = target.status;
      target.status = 'serving';
      saveQueue(queue);
    } else if (action === 'done') {
      target.prevStatus = target.status;
      target.status = 'done';
      saveQueue(queue);
    } else if (action === 'undo') {
      if (target.status === 'done') {
        target.status = target.prevStatus || 'waiting';
      } else if (target.status === 'serving') {
        target.status = 'waiting';
      }
      target.prevStatus = null;
      saveQueue(queue);
    } else if (action === 'toggle-pay') {
      target.paid = !target.paid;
      if (target.paid && !target.paymentMethod) {
        target.paymentMethod = 'Cash/Reception';
      }
      saveQueue(queue);
    } else if (action === 'print') {
      openReceiptModal(target);
    }
  }

  function initAdminPage() {
    const listEl = document.getElementById('adminQueueList');
    if (!listEl) return;

    listEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      handleAdminRowAction(btn.getAttribute('data-action'), btn.getAttribute('data-id'));
    });

    const callNextBtn = document.getElementById('btnCallNext');
    if (callNextBtn) {
      callNextBtn.addEventListener('click', callNextPatient);
    }

    const resetBtn = document.getElementById('btnResetDemo');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (window.confirm('Reset demo queue to default sample patients?')) {
          saveQueue(getSeedQueue());
        }
      });
    }

    const openWalkinBtn = document.getElementById('btnOpenWalkin');
    if (openWalkinBtn) {
      openWalkinBtn.addEventListener('click', () => {
        const modal = document.getElementById('walkinModal');
        if (modal) modal.classList.add('open');
      });
    }

    const walkinForm = document.getElementById('walkinForm');
    if (walkinForm) {
      walkinForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameEl = document.getElementById('wkName');
        const phoneEl = document.getElementById('wkPhone');
        const ageEl = document.getElementById('wkAge');
        const genderEl = document.getElementById('wkGender');
        const treatEl = document.getElementById('wkTreatment');
        const sourceEl = document.getElementById('wkSource');
        const paidEl = document.getElementById('wkPaid');

        const nameVal = (nameEl?.value || '').trim();
        const phoneVal = (phoneEl?.value || '').trim();
        const ageVal = (ageEl?.value || '').trim() || '30';

        if (nameVal.length < 2 || !/^[6-9]\d{9}$/.test(phoneVal)) {
          window.alert('Please enter a valid patient name and 10-digit mobile number.');
          return;
        }

        const queue = loadQueue();
        const record = {
          id: `wk-${Date.now()}`,
          token: generateNextToken(queue),
          name: nameVal,
          phone: phoneVal,
          age: ageVal,
          gender: genderEl ? genderEl.value : 'Male',
          date: getTodayISO(),
          slot: 'Walk-in / Reception',
          treatment: treatEl ? treatEl.value : 'Neuro Consultation',
          notes: '',
          source: sourceEl ? sourceEl.value : 'Walk-in',
          status: 'waiting',
          prevStatus: null,
          paid: Boolean(paidEl?.checked),
          fee: OPD_FEE,
          paymentMethod: paidEl?.checked ? 'Cash/Reception' : 'Unpaid',
          createdAt: new Date().toISOString()
        };

        queue.push(record);
        saveQueue(queue);
        walkinForm.reset();
        closeModal('walkinModal');
        openReceiptModal(record);
      });
    }

    ['adminSearch', 'filterDate', 'filterPay', 'filterSource', 'filterStatus'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', renderAdminQueue);
        el.addEventListener('change', renderAdminQueue);
      }
    });

    renderAdminQueue();
  }

  /* ------------------------------------------------------------------------
     TV Display Kiosk (tv.html)
     ------------------------------------------------------------------------ */
  function renderTvDisplay() {
    const servingTokenEl = document.getElementById('tvServingToken');
    const servingNameEl = document.getElementById('tvServingName');
    const servingMetaEl = document.getElementById('tvServingMeta');
    const queueListEl = document.getElementById('tvQueueList');
    const waitBadgeEl = document.getElementById('tvWaitCount');
    if (!servingTokenEl || !queueListEl) return;

    const queue = loadQueue();
    const serving = queue.find((q) => q.status === 'serving');
    const waiting = queue.filter((q) => q.status === 'waiting');

    if (serving) {
      servingTokenEl.textContent = serving.token;
      servingNameEl.textContent = serving.name;
      servingMetaEl.textContent = `${serving.treatment} | Chamber 1 — Dr. Rakesh Singh`;
    } else {
      servingTokenEl.textContent = '--';
      servingNameEl.textContent = t('tvReadyNext');
      servingMetaEl.textContent = 'Dr. Rakesh Singh (Neurosurgeon)';
    }

    if (waitBadgeEl) {
      waitBadgeEl.textContent = `${waiting.length} Waiting`;
    }

    if (waiting.length === 0) {
      queueListEl.innerHTML = `
        <div class="tv-queue-item">
          <div class="tv-item-name" style="color:#cbd5e1;">No patients currently waiting / कोई मरीज़ प्रतीक्षा में नहीं है</div>
        </div>
      `;
    } else {
      queueListEl.innerHTML = waiting
        .slice(0, 6)
        .map(
          (item, idx) => `
          <div class="tv-queue-item ${idx === 0 ? 'is-next' : ''}">
            <div>
              <div class="tv-item-token">${escapeHtml(item.token)}</div>
              <div style="font-size:0.85rem; color:#94a3b8;">${escapeHtml(item.treatment)}</div>
            </div>
            <div style="text-align:right;">
              <div class="tv-item-name">${escapeHtml(item.name)}</div>
              <div style="font-size:0.85rem; color:${idx === 0 ? '#93c5fd' : '#94a3b8'}; font-weight:700;">
                ${idx === 0 ? 'NEXT / अगला नंबर' : 'Waiting / प्रतीक्षा'}
              </div>
            </div>
          </div>
        `
        )
        .join('');
    }
  }

  function initTvPage() {
    const clockEl = document.getElementById('tvClock');
    const dateEl = document.getElementById('tvDate');
    if (!clockEl) return;

    const updateClock = () => {
      const now = new Date();
      clockEl.textContent = now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });
      if (dateEl) {
        dateEl.textContent = now.toLocaleDateString('en-IN', {
          weekday: 'long',
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        });
      }
    };

    updateClock();
    setInterval(updateClock, 1000);
    renderTvDisplay();
  }

  /* ------------------------------------------------------------------------
     Cross-Tab Sync & Modal Close Handlers
     ------------------------------------------------------------------------ */
  function refreshActiveView() {
    renderPatientLiveStrip();
    renderAdminQueue();
    renderTvDisplay();
  }

  function initSharedModalsAndSync() {
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeModal(btn.getAttribute('data-close-modal'));
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          backdrop.classList.remove('open');
        }
      });
    });

    const printBtn = document.getElementById('rcpPrintBtn');
    if (printBtn) {
      printBtn.addEventListener('click', () => {
        window.print();
      });
    }

    if (syncChannel) {
      syncChannel.onmessage = () => {
        refreshActiveView();
      };
    }

    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) {
        refreshActiveView();
      } else if (e.key === LANG_KEY && e.newValue) {
        applyLanguage(e.newValue);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initLanguageToggle();
    initSharedModalsAndSync();
    initPatientPage();
    initAdminPage();
    initTvPage();
  });
})();

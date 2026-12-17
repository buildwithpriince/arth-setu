function makeMoneyLine(lang, facts) {
  const hasLoan = 'loan_amount' in facts;
  const hasSafer = 'safer_loan' in facts;
  if (lang === 'hi') {
    if (hasLoan && hasSafer) {
      return 'आप {{loan_amount}} तक का लोन मांग सकते हैं। आपके लिए {{safer_loan}} ज्यादा सुरक्षित है।';
    }
    return hasLoan ? 'आप {{loan_amount}} तक का लोन मांग सकते हैं।' : 'बैंक या संस्था से लोन की सीमा पूछें।';
  }
  if (lang === 'gu') {
    if (hasLoan && hasSafer) {
      return 'તમે {{loan_amount}} સુધીની લોન માંગી શકો છો. તમારા માટે {{safer_loan}} વધુ સુરક્ષિત છે.';
    }
    return hasLoan ? 'તમે {{loan_amount}} સુધીની લોન માંગી શકો છો.' : 'બેંક કે સંસ્થા પાસેથી લોનની મર્યાદા પૂછો.';
  }
  if (hasLoan && hasSafer) {
    return 'You can apply for up to {{loan_amount}}. A safer amount for you is {{safer_loan}}.';
  }
  return hasLoan ? 'You can apply for up to {{loan_amount}}.' : 'Ask your bank or agency how much loan you can get.';
}

function makeCustomersLine(lang, facts) {
  const hasPeople = 'people_nearby' in facts && 'radius_km' in facts;
  if (lang === 'hi') {
    return hasPeople
      ? 'लगभग {{people_nearby}} लोग {{radius_km}} किमी के अंदर रहते हैं। पहले अपने गांव के परिवारों से शुरू करें।'
      : 'अपने गांव के परिवारों और आस-पास की दुकानों से शुरुआत करें।';
  }
  if (lang === 'gu') {
    return hasPeople
      ? 'આશરે {{people_nearby}} લોકો {{radius_km}} કિમીની અંદર રહે છે. પહેલા તમારા ગામના પરિવારોથી શરૂ કરો.'
      : 'પહેલા તમારા ગામના પરિવારો અને આસપાસની દુકાનોથી શરૂઆત કરો.';
  }
  return hasPeople
    ? 'About {{people_nearby}} people live within {{radius_km}} km. Start with families in your own village.'
    : 'Start with families in your own village and nearby regular buyers.';
}

function makeCompetitionLine(lang, facts) {
  const hasShops = 'shops_nearby' in facts;
  if (lang === 'hi') {
    return hasShops
      ? 'नक्शे पर आस-पास {{shops_nearby}} ऐसी दुकानें दिखती हैं। असल गिनती के लिए खुद घूमकर देखें।'
      : 'नक्शे पर पूरी जानकारी नहीं है, इसलिए आस-पास घूमकर दुकानें गिनें।';
  }
  if (lang === 'gu') {
    return hasShops
      ? 'નકશામાં આસપાસ {{shops_nearby}} આવી દુકાનો દેખાય છે. સાચી સંખ્યા માટે જાતે ફરીને જુઓ.'
      : 'નકશામાં પૂરી માહિતી નથી, એટલે આસપાસ ફરીને દુકાનો ગણો.';
  }
  return hasShops
    ? 'The map shows at least {{shops_nearby}} similar shops. There may be more, so walk around and count.'
    : 'The map does not show all village shops, so walk around and count nearby sellers.';
}

function makeHeadline(business, lang, facts) {
  const hasSales = 'daily_sales_needed' in facts;
  const v = 'village_name' in facts ? '{{village_name}}' : '';
  if (lang === 'hi') {
    const names = { dairy: 'डेयरी', retail: 'किराना दुकान', textiles: 'सिलाई का काम' };
    const b = names[business] || names.dairy;
    return hasSales
      ? `${v ? `${v} में ` : ''}${b} चल सकता है, पर रोज {{daily_sales_needed}} की बिक्री जरूरी है।`
      : `${v ? `${v} में ` : ''}${b} शुरू करने से पहले अपनी रोज की बिक्री का अंदाजा जोड़ें।`;
  }
  if (lang === 'gu') {
    const names = { dairy: 'ડેરી', retail: 'કરિયાણાની દુકાન', textiles: 'સિલાઈનું કામ' };
    const b = names[business] || names.dairy;
    return hasSales
      ? `${v ? `${v} માં ` : ''}${b} ચાલી શકે છે, પણ રોજ {{daily_sales_needed}} નું વેચાણ જરૂરી છે.`
      : `${v ? `${v} માં ` : ''}${b} શરૂ કરતા પહેલા રોજના વેચાણનો અંદાજ ઉમેરો.`;
  }
  const names = { dairy: 'A dairy unit', retail: 'A local kirana shop', textiles: 'A tailoring business' };
  const b = names[business] || names.dairy;
  return hasSales
    ? `${b}${v ? ` in ${v}` : ''} can work, and you need {{daily_sales_needed}} in daily sales.`
    : `${b}${v ? ` in ${v}` : ''} can work. Add your expected sales to check your daily target.`;
}

const TEMPLATES = {
  en: {
    dairy: {
      chances: [
        { title: 'Home milk delivery', why: 'Families buy fresh milk every morning.', first_step: 'Ask five nearby families if they want daily milk.' },
        { title: 'Curd and paneer', why: 'Extra milk earns more when made into curd.', first_step: 'Test selling fresh curd to two tea stalls.' },
      ],
      swot: {
        strengths: ['You have your full share of the money.'],
        weaknesses: ['Milk spoils fast without cooling.'],
        opportunities: ['Supply fresh milk to nearby tea shops.'],
        threats: ['Green fodder prices can rise in summer.'],
      },
      risks: [
        { risk: 'Animal sickness', how_to_reduce: 'Keep a local vet number ready and insure animals.' },
        { risk: 'Single buyer delay', how_to_reduce: 'Sell to both homes and local shops.' },
      ],
      pricing: 'Ask three nearby milk sellers their daily rate before setting yours.',
      next_steps: ['Check green fodder prices with two farmers.', 'Talk to five families about daily milk.', 'Ask the loan office if you qualify.'],
    },
    retail: {
      chances: [
        { title: 'Fast-moving daily goods', why: 'Oil, soap, and tea sell every day.', first_step: 'List the ten items families buy most.' },
        { title: 'Early morning hours', why: 'Farm workers buy before leaving for work.', first_step: 'Open early for one week and track sales.' },
      ],
      swot: {
        strengths: ['Daily groceries sell all year round.'],
        weaknesses: ['Giving credit can lock up your cash.'],
        opportunities: ['Keep small packs that village buyers prefer.'],
        threats: ['Wholesale price jumps can shrink your savings.'],
      },
      risks: [
        { risk: 'Unpaid customer credit', how_to_reduce: 'Keep a strict cash-only rule at the start.' },
        { risk: 'Slow-moving stock', how_to_reduce: 'Buy small amounts first and restock weekly.' },
      ],
      pricing: 'Visit two wholesale markets to compare rates before buying stock.',
      next_steps: ['Check wholesale rates in your block town.', 'Ask two shopkeepers what sells fastest.', 'Keep a notebook for daily cash sales.'],
    },
    textiles: {
      chances: [
        { title: 'School uniforms', why: 'Schools need them every year.', first_step: 'Ask one school who makes its uniforms now.' },
        { title: 'Repairs and fitting', why: 'Small jobs bring people back.', first_step: 'Offer same-day repairs for one week and count jobs.' },
      ],
      swot: {
        strengths: ['You have your full share of the money.'],
        weaknesses: ['Orders drop during monsoon months.'],
        opportunities: ['Take orders before the wedding season.'],
        threats: ['Ready-made clothes may be cheaper.'],
      },
      risks: [
        { risk: 'Money stuck in cloth', how_to_reduce: 'Buy cloth only after you get orders.' },
        { risk: 'Quiet months', how_to_reduce: 'Save extra during the wedding season.' },
      ],
      pricing: 'Ask three nearby tailors their price before you set yours.',
      next_steps: ['Ask the loan office if you qualify.', 'Visit three similar shops.', 'Write down one week of likely orders.'],
    },
  },
  hi: {
    dairy: {
      chances: [
        { title: 'घर-घर दूध पहुंचाना', why: 'परिवार रोज सुबह ताजा दूध लेते हैं।', first_step: 'पास के पांच परिवारों से रोज दूध लेने की बात करें।' },
        { title: 'दही और पनीर', why: 'बचे दूध से दही बनाने पर ज्यादा बचत होती है।', first_step: 'दो चाय दुकानों पर ताजा दही बेचकर देखें।' },
      ],
      swot: {
        strengths: ['आपके पास अपना पूरा हिस्सा तैयार है।'],
        weaknesses: ['ठंडी जगह न हो तो दूध जल्दी खराब होता है।'],
        opportunities: ['पास की चाय दुकानों को रोज दूध दें।'],
        threats: ['गर्मी में चारा महंगा हो सकता है।'],
      },
      risks: [
        { risk: 'पशु का बीमार होना', how_to_reduce: 'पास के पशु डॉक्टर का नंबर रखें और बीमा कराएं।' },
        { risk: 'एक खरीदार पर निर्भरता', how_to_reduce: 'घरों और दुकानों दोनों को बेचें।' },
      ],
      pricing: 'भाव तय करने से पहले आस-पास के तीन दूध वालों से दाम पूछें।',
      next_steps: ['दो किसानों से चारे का भाव पूछें।', 'पांच परिवारों से रोज दूध की बात करें।', 'लोन दफ्तर में पात्रता पूछें।'],
    },
    retail: {
      chances: [
        { title: 'रोज बिकने वाला सामान', why: 'तेल, साबुन और चाय रोज बिकते हैं।', first_step: 'सबसे ज्यादा बिकने वाली दस चीजों की सूची बनाएं।' },
        { title: 'सुबह जल्दी दुकान खोलना', why: 'मजदूर काम पर जाने से पहले सामान लेते हैं।', first_step: 'एक हफ्ते सुबह जल्दी खोलकर बिक्री गिनें।' },
      ],
      swot: {
        strengths: ['किराने का सामान साल भर बिकता है।'],
        weaknesses: ['उधार देने से नकद पैसा फंस सकता है।'],
        opportunities: ['गांव के लिए छोटे पैकेट रखें।'],
        threats: ['थोक भाव बढ़ने से बचत घट सकती है।'],
      },
      risks: [
        { risk: 'उधार में पैसा फंसना', how_to_reduce: 'शुरुआत में सिर्फ नकद बिक्री का नियम रखें।' },
        { risk: 'सामान अटक जाना', how_to_reduce: 'पहले कम माल लाएं और हर हफ्ते भरें।' },
      ],
      pricing: 'सामान लाने से पहले दो थोक मंडियों में भाव पता करें।',
      next_steps: ['ब्लॉक बाजार में थोक भाव देखें।', 'दो दुकानदारों से पूछें कि क्या ज्यादा बिकता है।', 'रोज की नकद बिक्री की कॉपी रखें।'],
    },
    textiles: {
      chances: [
        { title: 'स्कूल यूनिफॉर्म', why: 'स्कूलों को हर साल इनकी जरूरत होती है।', first_step: 'एक स्कूल में पूछें कि अभी यूनिफॉर्म कौन सिलता है।' },
        { title: 'मरम्मत और फिटिंग', why: 'छोटे काम से ग्राहक बार-बार आते हैं।', first_step: 'एक हफ्ते उसी दिन मरम्मत की सुविधा देकर काम गिनें।' },
      ],
      swot: {
        strengths: ['आपके पास अपना पूरा हिस्सा तैयार है।'],
        weaknesses: ['बरसात के महीनों में काम कम रहता है।'],
        opportunities: ['शादी के सीजन से पहले ऑर्डर लें।'],
        threats: ['बने-बनाए कपड़े सस्ते मिल सकते हैं।'],
      },
      risks: [
        { risk: 'कपड़े में पैसा फंसना', how_to_reduce: 'ऑर्डर मिलने के बाद ही कपड़ा खरीदें।' },
        { risk: 'मंदी के महीने', how_to_reduce: 'शादी के सीजन में अतिरिक्त बचत अलग रखें।' },
      ],
      pricing: 'दाम तय करने से पहले पास के तीन दर्जियों से भाव पूछें।',
      next_steps: ['लोन दफ्तर में पात्रता पूछें।', 'आस-पास की तीन दुकानों पर जाएं।', 'एक हफ्ते के संभावित ऑर्डर लिखें।'],
    },
  },
  gu: {
    dairy: {
      chances: [
        { title: 'ઘરે-ઘરે દૂધ પહોંચાડવું', why: 'પરિવારો રોજ સવારે તાજું દૂધ લે છે.', first_step: 'આસપાસના પાંચ પરિવારોને રોજ દૂધ માટે પૂછો.' },
        { title: 'દહીં અને પનીર', why: 'વધેલા દૂધમાંથી દહીં બનાવવાથી વધુ બચત થાય છે.', first_step: 'બે ચાની દુકાનોમાં તાજું દહીં વેચી જુઓ.' },
      ],
      swot: {
        strengths: ['તમારી પાસે તમારો પૂરો હિસ્સો તૈયાર છે.'],
        weaknesses: ['ઠંડુ રાખવાની જગ્યા ન હોય તો દૂધ જલ્દી બગડે છે.'],
        opportunities: ['આસપાસની ચાની દુકાનોને રોજ દૂધ આપો.'],
        threats: ['ઉનાળામાં ઘાસચારો મોંઘો થઈ શકે છે.'],
      },
      risks: [
        { risk: 'પશુ બીમાર પડવું', how_to_reduce: 'સ્થાનિક પશુ ડોક્ટરનો નંબર રાખો અને વીમો કરાવો.' },
        { risk: 'એક જ ખરીદનાર પર આધાર', how_to_reduce: 'ઘરો અને દુકાનો બંનેને વેચાણ કરો.' },
      ],
      pricing: 'ભાવ નક્કી કરતા પહેલા આસપાસના ત્રણ દૂધ વેચનારાઓને ભાવ પૂછો.',
      next_steps: ['બે ખેડૂતો પાસેથી ઘાસચારાનો ભાવ પૂછો.', 'પાંચ પરિવારો સાથે રોજ દૂધની વાત કરો.', 'લોન ઓફિસમાં પાત્રતા પૂછો.'],
    },
    retail: {
      chances: [
        { title: 'રોજ વેચાતી વસ્તુઓ', why: 'તેલ, સાબુ અને ચા રોજ વેચાય છે.', first_step: 'સૌથી વધુ વેચાતી દસ વસ્તુઓની યાદી બનાવો.' },
        { title: 'સવારે વહેલી દુકાન', why: 'મજૂરો કામે જતા પહેલા ખરીદી કરે છે.', first_step: 'એક અઠવાડિયું વહેલા ખોલીને વેચાણ ગણો.' },
      ],
      swot: {
        strengths: ['કરિયાણાનો સામાન બારેમાસ વેચાય છે.'],
        weaknesses: ['ઉધાર આપવાથી રોકડા પૈસા અટકી શકે છે.'],
        opportunities: ['ગામના ગ્રાહકો માટે નાના પેકેટ રાખો.'],
        threats: ['જથ્થાબંધ ભાવ વધે તો બચત ઘટી શકે છે.'],
      },
      risks: [
        { risk: 'ઉધારમાં પૈસા અટકવા', how_to_reduce: 'શરૂઆતમાં ફક્ત રોકડ વેચાણનો નિયમ રાખો.' },
        { risk: 'માલ પડી રહેવો', how_to_reduce: 'પહેલા ઓછો માલ લાવો અને દર અઠવાડિયે ભરો.' },
      ],
      pricing: 'માલ ખરીદતા પહેલા બે જથ્થાબંધ બજારમાં ભાવ સરખાવો.',
      next_steps: ['તાલુકા બજારમાં જથ્થાબંધ ભાવ જુઓ.', 'બે દુકાનદારોને પૂછો કે શું વધુ વેચાય છે.', 'રોજના રોકડ વેચાણની નોંધ રાખો.'],
    },
    textiles: {
      chances: [
        { title: 'સ્કૂલ યુનિફોર્મ', why: 'શાળાઓને દર વર્ષે તેની જરૂર હોય છે.', first_step: 'એક શાળામાં પૂછો કે અત્યારે યુનિફોર્મ કોણ સીવે છે.' },
        { title: 'મરામત અને ફિટિંગ', why: 'નાના કામથી ગ્રાહકો વારંવાર આવે છે.', first_step: 'એક અઠવાડિયું તે જ દિવસે મરામત આપીને કામ ગણો.' },
      ],
      swot: {
        strengths: ['તમારી પાસે તમારો પૂરો હિસ્સો તૈયાર છે.'],
        weaknesses: ['ચોમાસામાં કામ ઓછું રહે છે.'],
        opportunities: ['લગ્નની સિઝન પહેલા ઓર્ડર લો.'],
        threats: ['તૈયાર કપડાં સસ્તા મળી શકે છે.'],
      },
      risks: [
        { risk: 'કપડાંમાં પૈસા અટકવા', how_to_reduce: 'ઓર્ડર મળ્યા પછી જ કાપડ ખરીદો.' },
        { risk: 'મંદીના મહિનાઓ', how_to_reduce: 'લગ્નની સિઝનમાં વધારાની બચત અલગ રાખો.' },
      ],
      pricing: 'ભાવ નક્કી કરતા પહેલા આસપાસના ત્રણ દરજીઓને ભાવ પૂછો.',
      next_steps: ['લોન ઓફિસમાં પાત્રતા પૂછો.', 'આસપાસની ત્રણ દુકાનોની મુલાકાત લો.', 'એક અઠવાડિયાના સંભવિત ઓર્ડર લખો.'],
    },
  },
};

/**
 * Returns deterministic ready-made advice matching contracts/report.response.json -> advice.
 * Uses safe fallback sentences whenever optional facts (like sales or people) are missing.
 */
export function getReadyMadeAdvice(business = 'dairy', language = 'en', facts = {}) {
  const lang = language in TEMPLATES ? language : 'en';
  const cat = business in TEMPLATES[lang] ? business : 'dairy';
  const base = TEMPLATES[lang][cat];

  return {
    headline: makeHeadline(cat, lang, facts),
    customers: makeCustomersLine(lang, facts),
    chances: base.chances,
    swot: base.swot,
    risks: base.risks,
    competition: makeCompetitionLine(lang, facts),
    pricing: base.pricing,
    money: makeMoneyLine(lang, facts),
    next_steps: base.next_steps,
  };
}

function makeMoneyLine(lang, facts) {
  const hasLoan = 'loan_amount' in facts;
  const hasSafer = 'safer_loan' in facts;
  const hasPmegp = 'pmegp_subsidy' in facts;
  if (lang === 'hi') {
    const base = hasLoan && hasSafer
      ? 'आप {{loan_amount}} तक का लोन मांग सकते हैं। आपके लिए {{safer_loan}} ज्यादा सुरक्षित है।'
      : hasLoan
        ? 'आप {{loan_amount}} तक का लोन मांग सकते हैं।'
        : 'बैंक या संस्था से लोन की सीमा पूछें।';
    return hasPmegp
      ? `${base} नए काम के लिए PMEGP में {{pmegp_subsidy}} तक सरकारी मदद की जांच भी करें।`
      : base;
  }
  if (lang === 'gu') {
    const base = hasLoan && hasSafer
      ? 'તમે {{loan_amount}} સુધીની લોન માંગી શકો છો. તમારા માટે {{safer_loan}} વધુ સુરક્ષિત છે.'
      : hasLoan
        ? 'તમે {{loan_amount}} સુધીની લોન માંગી શકો છો.'
        : 'બેંક કે સંસ્થા પાસેથી લોનની મર્યાદા પૂછો.';
    return hasPmegp
      ? `${base} નવા ધંધા માટે PMEGP માં {{pmegp_subsidy}} સુધી સરકારી મદદની તપાસ પણ કરો.`
      : base;
  }
  const base = hasLoan && hasSafer
    ? 'You can apply for up to {{loan_amount}}. A safer amount for you is {{safer_loan}}.'
    : hasLoan
      ? 'You can apply for up to {{loan_amount}}.'
      : 'Ask your bank or agency how much loan you can get.';
  return hasPmegp
    ? `${base} For a new unit, also ask your bank about {{pmegp_subsidy}} government help under PMEGP.`
    : base;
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

const OWN_COUNT_LINES = {
  en: 'You counted {{shops_user_counted}} similar shops. There may be more, so walk around and check.',
  hi: 'आपने ऐसी {{shops_user_counted}} दुकानें गिनी हैं। और भी हो सकती हैं, इसलिए घूमकर देखें।',
  gu: 'તમે આવી {{shops_user_counted}} દુકાનો ગણી છે. બીજી પણ હોઈ શકે છે, એટલે ફરીને જુઓ.',
};

function makeCompetitionLine(lang, facts) {
  const hasShops = 'shops_nearby' in facts;
  const hasOwnCount = !hasShops && 'shops_user_counted' in facts;
  if (hasOwnCount) return OWN_COUNT_LINES[lang];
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
    const names = {
      dairy: 'डेयरी',
      retail: 'किराना दुकान',
      textiles: 'सिलाई का काम',
      mill: 'आटा चक्की या मसाला मिल',
      repair: 'मरम्मत की दुकान',
      other: 'यह छोटा व्यापार',
    };
    const b = names[business] || names.other;
    return hasSales
      ? `${v ? `${v} में ` : ''}${b} चल सकता है, पर रोज {{daily_sales_needed}} की बिक्री जरूरी है।`
      : `${v ? `${v} में ` : ''}${b} शुरू करने से पहले अपनी रोज की बिक्री का अंदाजा जोड़ें।`;
  }
  if (lang === 'gu') {
    const names = {
      dairy: 'ડેરી',
      retail: 'કરિયાણાની દુકાન',
      textiles: 'સિલાઈનું કામ',
      mill: 'લોટની ઘંટી કે મસાલા મિલ',
      repair: 'રિપેરિંગની દુકાન',
      other: 'આ નાનો ધંધો',
    };
    const b = names[business] || names.other;
    return hasSales
      ? `${v ? `${v} માં ` : ''}${b} ચાલી શકે છે, પણ રોજ {{daily_sales_needed}} નું વેચાણ જરૂરી છે.`
      : `${v ? `${v} માં ` : ''}${b} શરૂ કરતા પહેલા રોજના વેચાણનો અંદાજ ઉમેરો.`;
  }
  const names = {
    dairy: 'A dairy unit',
    retail: 'A local kirana shop',
    textiles: 'A tailoring business',
    mill: 'A flour or spice mill',
    repair: 'A repair workshop',
    other: 'This local business',
  };
  const b = names[business] || names.other;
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
      next_steps: ['Check green fodder prices with two farmers.', 'Talk to five families about daily milk.', 'Ask the agency or bank if you qualify for the loan scheme.'],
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
      next_steps: ['Check wholesale rates in your block town.', 'Ask two shopkeepers what sells fastest.', 'Check the loan scheme and Mudra loan rules with your bank.'],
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
      next_steps: ['Ask the loan office if you qualify for the loan scheme.', 'Visit three similar shops.', 'Write down one week of likely orders.'],
    },
    mill: {
      chances: [
        { title: 'Daily grain grinding', why: 'Every home needs fresh wheat and millet flour.', first_step: 'Ask ten families how much grain they grind weekly.' },
        { title: 'Clean spice packets', why: 'Chilli and turmeric powder earn better savings.', first_step: 'Pack small bags for two nearby kirana shops.' },
      ],
      swot: {
        strengths: ['Grain and spices are used every single day.'],
        weaknesses: ['Power cuts can stop the mill motor.'],
        opportunities: ['Offer home pickup and drop for heavy grain sacks.'],
        threats: ['Machine repairs can delay work if parts are far away.'],
      },
      risks: [
        { risk: 'High electricity bills', how_to_reduce: 'Run heavy grinding batches together to save power.' },
        { risk: 'Moisture spoiling flour', how_to_reduce: 'Keep grain dry and grind fresh on order.' },
      ],
      pricing: 'Check the per-kilo grinding rate at two nearby mills first.',
      next_steps: ['Check electricity connection load before buying the motor.', 'Ask the District Industries Centre about the loan scheme and PMEGP.', 'Compare prices from two machine dealers.'],
    },
    repair: {
      chances: [
        { title: 'Quick doorstep fixes', why: 'Farmers and riders hate waiting days for repairs.', first_step: 'Keep common spare parts ready for same-day service.' },
        { title: 'Seasonal machine service', why: 'Pumps and bikes need checks before sowing and harvest.', first_step: 'Offer a basic checkup rate before farm season.' },
      ],
      swot: {
        strengths: ['Skill-based work keeps more savings from every rupee.'],
        weaknesses: ['Income depends on your own working hours.'],
        opportunities: ['Stock fast-moving parts like belts, plugs, and tubes.'],
        threats: ['Cheap replacements can reduce repair demand.'],
      },
      risks: [
        { risk: 'Money stuck in rare spare parts', how_to_reduce: 'Buy rare parts only after taking an advance.' },
        { risk: 'Slow off-season weeks', how_to_reduce: 'Save part of busy-season earnings for quiet months.' },
      ],
      pricing: 'Ask two nearby workshops their labour charge before setting your rate.',
      next_steps: ['List the tools you already own versus what you must buy.', 'Check wholesale spare-part rates in your block town.', 'Ask your bank about the loan scheme or Mudra support.'],
    },
    other: {
      chances: [
        { title: 'Repeat local buyers', why: 'Regular weekly buyers keep cash steady.', first_step: 'Talk to ten local households about what they need.' },
        { title: 'Small starter packs', why: 'Low-cost packs help new buyers try your service.', first_step: 'Test your offer for one week before buying big stock.' },
      ],
      swot: {
        strengths: ['You are starting with clear savings and a local base.'],
        weaknesses: ['New businesses take time to build trust.'],
        opportunities: ['Serve nearby villages that lack this service.'],
        threats: ['Rising raw material costs can squeeze your savings.'],
      },
      risks: [
        { risk: 'Buying too much stock early', how_to_reduce: 'Start small and restock only what sells.' },
        { risk: 'Delayed customer payments', how_to_reduce: 'Keep clear cash terms from day one.' },
      ],
      pricing: 'Check prices at three nearby sellers and add your daily costs before quoting.',
      next_steps: ['Write down your exact equipment and stock list.', 'Talk to five potential buyers this week.', 'Visit the bank or agency to check loan scheme rules.'],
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
      next_steps: ['दो किसानों से चारे का भाव पूछें।', 'पांच परिवारों से रोज दूध की बात करें।', 'लोन योजना की पात्रता के लिए बैंक या संस्था से पूछें।'],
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
      next_steps: ['ब्लॉक बाजार में थोक भाव देखें।', 'दो दुकानदारों से पूछें कि क्या ज्यादा बिकता है।', 'अपने बैंक से सरकारी लोन योजना और मुद्रा लोन के नियम पूछें।'],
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
      next_steps: ['लोन योजना की पात्रता के लिए लोन दफ्तर में पूछें।', 'आस-पास की तीन दुकानों पर जाएं।', 'एक हफ्ते के संभावित ऑर्डर लिखें।'],
    },
    mill: {
      chances: [
        { title: 'रोज अनाज पिसाई', why: 'हर घर को ताजा आटा चाहिए।', first_step: 'दस परिवारों से पूछें कि वे हफ्ते में कितना अनाज पिसवाते हैं।' },
        { title: 'साफ मसाला पैकेट', why: 'हल्दी और मिर्च पैकेट में ज्यादा बचत होती है।', first_step: 'पास की दो किराना दुकानों में छोटे पैकेट रखकर देखें।' },
      ],
      swot: {
        strengths: ['आटा और मसाले हर दिन इस्तेमाल होते हैं।'],
        weaknesses: ['बिजली कटने से चक्की रुक सकती है।'],
        opportunities: ['भारी बोरियों के लिए घर से लाने-ले जाने की सुविधा दें।'],
        threats: ['मशीन खराब होने पर पुर्जे दूर से लाने पड़ सकते हैं।'],
      },
      risks: [
        { risk: 'बिजली का ज्यादा बिल', how_to_reduce: 'बिजली बचाने के लिए अनाज इकट्ठा करके एक साथ पीसें।' },
        { risk: 'नमी से आटा खराब होना', how_to_reduce: 'अनाज सूखा रखें और ऑर्डर पर ताजा पीसें।' },
      ],
      pricing: 'पहले आस-पास की दो चक्कियों से प्रति किलो पिसाई का भाव पूछें।',
      next_steps: ['मोटर लेने से पहले बिजली कनेक्शन की क्षमता जांचें।', 'लोन योजना और PMEGP के लिए जिला उद्योग केंद्र में पूछें।', 'दो मशीन विक्रेताओं से दाम की तुलना करें।'],
    },
    repair: {
      chances: [
        { title: 'उसी दिन मरम्मत', why: 'किसान और चालक कई दिन इंतजार नहीं करना चाहते।', first_step: 'जरूरी पुर्जे दुकान में तैयार रखें।' },
        { title: 'सीजन से पहले सर्विस', why: 'बुवाई और कटाई से पहले पंप और गाड़ियों की जांच होती है।', first_step: 'खेती के सीजन से पहले जांच का तय दाम रखें।' },
      ],
      swot: {
        strengths: ['हुनर वाले काम में हर रुपये पर ज्यादा बचत होती है।'],
        weaknesses: ['कमाई आपके काम के घंटों पर निर्भर करती है।'],
        opportunities: ['जल्दी खराब होने वाले पुर्जे साथ रखें।'],
        threats: ['सस्ते नए सामान से मरम्मत की मांग घट सकती है।'],
      },
      risks: [
        { risk: 'महंगे पुर्जों में पैसा फंसना', how_to_reduce: 'खास पुर्जे ग्राहक से बयाना लेकर ही मंगाएं।' },
        { risk: 'मंदी के हफ्ते', how_to_reduce: 'तेजी के दिनों की बचत अलग रखें।' },
      ],
      pricing: 'अपना भाव तय करने से पहले आस-पास की दो दुकानों से मजदूरी पूछें।',
      next_steps: ['अपने पास मौजूद औजार और नए औजारों की सूची बनाएं।', 'ब्लॉक बाजार में पुर्जों का थोक भाव देखें।', 'बैंक से लोन योजना या मुद्रा मदद के बारे में पूछें।'],
    },
    other: {
      chances: [
        { title: 'नियमित स्थानीय ग्राहक', why: 'हर हफ्ते आने वाले ग्राहक आमदनी पक्की रखते हैं।', first_step: 'दस स्थानीय परिवारों से उनकी जरूरत पूछें।' },
        { title: 'छोटे पैकेट से शुरुआत', why: 'कम दाम से नए ग्राहक आसानी से जुड़ते हैं।', first_step: 'बड़ा माल लेने से पहले एक हफ्ते काम आजमाएं।' },
      ],
      swot: {
        strengths: ['आप अपनी बचत और स्थानीय पहचान के साथ शुरू कर रहे हैं।'],
        weaknesses: ['नए काम में भरोसा बनने में समय लगता है।'],
        opportunities: ['आस-पास के उन गांवों तक पहुंचें जहां यह सेवा नहीं है।'],
        threats: ['कच्चे माल के दाम बढ़ने से बचत घट सकती है।'],
      },
      risks: [
        { risk: 'शुरू में ज्यादा माल खरीदना', how_to_reduce: 'कम से शुरू करें और जो बिके वही फिर लाएं।' },
        { risk: 'ग्राहक से देर से पैसा मिलना', how_to_reduce: 'पहले दिन से नकद भुगतान की साफ बात रखें।' },
      ],
      pricing: 'भाव बताने से पहले तीन विक्रेताओं के दाम देखें और अपना रोज का खर्च जोड़ें।',
      next_steps: ['जरूरी मशीन और सामान की पक्की सूची लिखें।', 'इस हफ्ते पांच संभावित ग्राहकों से बात करें।', 'लोन योजना के नियमों के लिए बैंक या संस्था जाएं।'],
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
      next_steps: ['બે ખેડૂતો પાસેથી ઘાસચારાનો ભાવ પૂછો.', 'પાંચ પરિવારો સાથે રોજ દૂધની વાત કરો.', 'લોન યોજનાની પાત્રતા માટે બેંક કે સંસ્થાને પૂછો.'],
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
      next_steps: ['તાલુકા બજારમાં જથ્થાબંધ ભાવ જુઓ.', 'બે દુકાનદારોને પૂછો કે શું વધુ વેચાય છે.', 'તમારી બેંક પાસેથી સરકારી લોન યોજના અને મુદ્રા લોનના નિયમો પૂછો.'],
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
      next_steps: ['લોન યોજનાની પાત્રતા માટે લોન ઓફિસમાં પૂછો.', 'આસપાસની ત્રણ દુકાનોની મુલાકાત લો.', 'એક અઠવાડિયાના સંભવિત ઓર્ડર લખો.'],
    },
    mill: {
      chances: [
        { title: 'રોજ અનાજ દળવું', why: 'દરેક ઘરને તાજો લોટ જોઈએ છે.', first_step: 'દસ પરિવારોને પૂછો કે તેઓ અઠવાડિયે કેટલું અનાજ દળાવે છે.' },
        { title: 'ચોખ્ખા મસાલા પેકેટ', why: 'હળદર અને મરચાના પેકેટમાં સારી બચત થાય છે.', first_step: 'આસપાસની બે કરિયાણાની દુકાનોમાં નાના પેકેટ મૂકી જુઓ.' },
      ],
      swot: {
        strengths: ['લોટ અને મસાલા રોજબરોજ વપરાય છે.'],
        weaknesses: ['વીજળી જાય ત્યારે ઘંટી બંધ રહી શકે છે.'],
        opportunities: ['ભારે અનાજની ગુણ માટે ઘરેથી લાવવા-મૂકવાની સગવડ આપો.'],
        threats: ['મશીન બગડે તો સ્પેરપાર્ટ્સ દૂરથી લાવવા પડી શકે છે.'],
      },
      risks: [
        { risk: 'વીજળીનું વધુ બિલ', how_to_reduce: 'વીજળી બચાવવા અનાજ ભેગું કરીને એકસાથે દળો.' },
        { risk: 'ભેજથી લોટ બગડવો', how_to_reduce: 'અનાજ સૂકું રાખો અને ઓર્ડર મુજબ તાજું દળો.' },
      ],
      pricing: 'પહેલા આસપાસની બે ઘંટીઓમાંથી કિલો દીઠ દળામણીનો ભાવ પૂછો.',
      next_steps: ['મોટર લેતા પહેલા વીજળી કનેક્શનની ક્ષમતા તપાસો.', 'લોન યોજના અને PMEGP માટે જિલ્લા ઉદ્યોગ કેન્દ્રમાં પૂછો.', 'બે મશીન વેચનારાઓ પાસેથી ભાવ સરખાવો.'],
    },
    repair: {
      chances: [
        { title: 'તે જ દિવસે રિપેરિંગ', why: 'ખેડૂતો અને ચાલકો દિવસો સુધી રાહ જોવા નથી માંગતા.', first_step: 'જરૂરી સ્પેરપાર્ટ્સ દુકાનમાં તૈયાર રાખો.' },
        { title: 'સિઝન પહેલા સર્વિસ', why: 'વાવણી અને લણણી પહેલા પંપ અને વાહનોની તપાસ થાય છે.', first_step: 'ખેતીની સિઝન પહેલા તપાસનો નક્કી ભાવ રાખો.' },
      ],
      swot: {
        strengths: ['કારીગરીના કામમાં દરેક રૂપિયે વધુ બચત થાય છે.'],
        weaknesses: ['આવક તમારા કામના કલાકો પર આધાર રાખે છે.'],
        opportunities: ['જલ્દી બગડતા સ્પેરપાર્ટ્સ સાથે રાખો.'],
        threats: ['સસ્તા નવા સામાનથી રિપેરિંગની માંગ ઘટી શકે છે.'],
      },
      risks: [
        { risk: 'મોંઘા પાર્ટ્સમાં પૈસા અટકવા', how_to_reduce: 'ખાસ પાર્ટ્સ ગ્રાહક પાસેથી એડવાન્સ લઈને જ મંગાવો.' },
        { risk: 'મંદીના અઠવાડિયા', how_to_reduce: 'તેજીના દિવસોની બચત અલગ રાખો.' },
      ],
      pricing: 'તમારો ભાવ નક્કી કરતા પહેલા આસપાસની બે દુકાનોમાંથી મજૂરીનો દર પૂછો.',
      next_steps: ['તમારી પાસે રહેલા અને નવા જરૂરી ઓજારોની યાદી બનાવો.', 'તાલુકા બજારમાં સ્પેરપાર્ટ્સનો જથ્થાબંધ ભાવ જુઓ.', 'બેંકને લોન યોજના અથવા મુદ્રા મદદ વિશે પૂછો.'],
    },
    other: {
      chances: [
        { title: 'નિયમિત સ્થાનિક ગ્રાહકો', why: 'દર અઠવાડિયે આવતા ગ્રાહકો આવક સ્થિર રાખે છે.', first_step: 'દસ સ્થાનિક પરિવારોને તેમની જરૂરિયાત પૂછો.' },
        { title: 'નાના પેકેટથી શરૂઆત', why: 'ઓછી કિંમતથી નવા ગ્રાહકો સહેલાઈથી જોડાય છે.', first_step: 'મોટો માલ ખરીદતા પહેલા એક અઠવાડિયું કામ અજમાવો.' },
      ],
      swot: {
        strengths: ['તમે તમારી બચત અને સ્થાનિક ઓળખ સાથે શરૂઆત કરી રહ્યા છો.'],
        weaknesses: ['નવા ધંધામાં વિશ્વાસ બનતા સમય લાગે છે.'],
        opportunities: ['આસપાસના એવા ગામોમાં સેવા આપો જ્યાં આ સુવિધા નથી.'],
        threats: ['કાચા માલના ભાવ વધે તો બચત ઘટી શકે છે.'],
      },
      risks: [
        { risk: 'શરૂઆતમાં વધુ માલ ખરીદવો', how_to_reduce: 'ઓછાથી શરૂ કરો અને જે વેચાય તે જ ફરી લાવો.' },
        { risk: 'ગ્રાહક પાસેથી મોડા પૈસા આવવા', how_to_reduce: 'પહેલા દિવસથી જ રોકડ ચૂકવણીની સ્પષ્ટ વાત રાખો.' },
      ],
      pricing: 'ભાવ આપતા પહેલા ત્રણ વેચનારાઓના ભાવ જુઓ અને તમારો રોજનો ખર્ચ ઉમેરો.',
      next_steps: ['જરૂરી સાધનો અને માલની પાક્કી યાદી લખો.', 'આ અઠવાડિયે પાંચ સંભવિત ગ્રાહકો સાથે વાત કરો.', 'લોન યોજનાના નિયમો માટે બેંક કે સંસ્થામાં જાઓ.'],
    },
  },
};

/**
 * Returns deterministic ready-made advice matching contracts/report.response.json -> advice
 * for all 6 businesses x 3 languages, with safe fallback when optional facts are missing.
 */
export function getReadyMadeAdvice(business = 'dairy', language = 'en', facts = {}) {
  const lang = language in TEMPLATES ? language : 'en';
  const cat = business in TEMPLATES[lang] ? business : 'other';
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

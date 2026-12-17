const EN_ADVICE = {
  dairy: {
    summary:
      'With {{own_money}}, you can start a dairy unit in {{village_name}} with a loan of {{loan_amount}}. You need daily sales of {{daily_sales_needed}} to repay on time.',
    good_points: [
      'Milk is a daily need in {{village_name}} and nearby villages.',
      'Your own money of {{own_money}} unlocks {{loan_amount}} under {{scheme_name}}.',
    ],
    weak_points: [
      'Milk spoils fast if you do not have cold storage.',
      'Feed and fodder costs can rise in dry summer months.',
    ],
    chances: [
      'Sell fresh milk directly to homes and tea stalls in {{block_name}}.',
      'Make paneer or curd from extra milk for higher daily savings.',
    ],
    risks: [
      'Animal sickness can stop milk supply suddenly.',
      'Selling to only one buyer can delay your cash.',
    ],
    next_steps: [
      'Check green fodder prices with two local farmers.',
      'Talk to five nearby families about daily milk delivery.',
    ],
  },
  retail: {
    summary:
      'With {{own_money}}, you can open a local shop in {{village_name}} with a loan of {{loan_amount}}. You need daily sales of {{daily_sales_needed}} to cover costs and repay.',
    good_points: [
      'Daily groceries sell all year round in {{village_name}}.',
      'Your own money of {{own_money}} helps you get {{loan_amount}} under {{scheme_name}}.',
    ],
    weak_points: [
      'Giving goods on credit to neighbours can block your cash.',
      'Small shops earn less per item than big town stores.',
    ],
    chances: [
      'Keep fast-moving items like oil, soap, and tea packets.',
      'Open early and stay open late for farm workers.',
    ],
    risks: [
      'Too many similar shops nearby can split your customers.',
      'Wholesale price jumps can reduce your daily savings.',
    ],
    next_steps: [
      'Visit two wholesale markets in {{block_name}} to compare rates.',
      'Keep a strict rule for cash-only sales at the start.',
    ],
  },
  textiles: {
    summary:
      'With {{own_money}}, you can start a tailoring or cloth unit in {{village_name}} with a loan of {{loan_amount}}. You need daily sales of {{daily_sales_needed}} to repay safely.',
    good_points: [
      'Festival and wedding seasons bring steady stitching work.',
      'Your own money of {{own_money}} unlocks {{loan_amount}} under {{scheme_name}}.',
    ],
    weak_points: [
      'Orders drop during monsoon and off-season months.',
      'Power cuts can slow down electric sewing machines.',
    ],
    chances: [
      'Stitch school uniforms and daily wear for {{village_name}}.',
      'Offer quick alterations to bring repeat customers.',
    ],
    risks: [
      'Cloth and thread prices change often.',
      'Late customer payments can delay your payment every three months.',
    ],
    next_steps: [
      'Ask local schools about uniform stitching orders.',
      'Save part of your festival earnings for slow months.',
    ],
  },
};

const HI_ADVICE = {
  dairy: {
    summary:
      'आपके अपने पैसे {{own_money}} से आप {{village_name}} में {{loan_amount}} लोन के साथ डेयरी शुरू कर सकते हैं। समय पर किस्त भरने के लिए रोज {{daily_sales_needed}} की बिक्री जरूरी है।',
    good_points: [
      '{{village_name}} और आस-पास के गांवों में दूध की रोज मांग रहती है।',
      'आपके अपने पैसे {{own_money}} से {{scheme_name}} में {{loan_amount}} लोन मिल सकता है।',
    ],
    weak_points: [
      'ठंडा रखने की जगह न हो तो दूध जल्दी खराब होता है।',
      'गर्मी में हरा चारा और दाना महंगा हो सकता है।',
    ],
    chances: [
      '{{block_name}} के घरों और चाय दुकानों पर सीधे ताजा दूध बेचें।',
      'बचे हुए दूध से दही या पनीर बनाकर रोज की बचत बढ़ाएं।',
    ],
    risks: [
      'पशु बीमार होने से दूध की मात्रा अचानक कम हो सकती है।',
      'सिर्फ एक खरीदार पर निर्भर रहने से पैसा अटक सकता है।',
    ],
    next_steps: [
      'दो स्थानीय किसानों से चारे का भाव पता करें।',
      'आस-पास के परिवारों से रोज दूध लेने की बात करें।',
    ],
  },
  retail: {
    summary:
      'आपके अपने पैसे {{own_money}} से आप {{village_name}} में {{loan_amount}} लोन के साथ किराना दुकान खोल सकते हैं। खर्च और किस्त के लिए रोज {{daily_sales_needed}} की बिक्री जरूरी है।',
    good_points: [
      '{{village_name}} में रोजमर्रा के सामान की बिक्री साल भर चलती है।',
      'आपके अपने पैसे {{own_money}} से {{scheme_name}} में {{loan_amount}} लोन मिल सकता है।',
    ],
    weak_points: [
      'उधार देने से दुकान का नकद पैसा फंस सकता है।',
      'छोटी दुकान में हर सामान पर बचत कम होती है।',
    ],
    chances: [
      'तेल, साबुन और चाय पत्ती जैसे जल्दी बिकने वाले सामान रखें।',
      'खेती के मजदूरों के लिए सुबह जल्दी और शाम देर तक दुकान खोलें।',
    ],
    risks: [
      'आस-पास ऐसी ही दुकानें बढ़ने से ग्राहक बंट सकते हैं।',
      'थोक भाव बढ़ने से रोज की बचत घट सकती है।',
    ],
    next_steps: [
      '{{block_name}} की दो थोक मंडियों में सामान का भाव देखें।',
      'शुरुआत में सिर्फ नकद बिक्री का पक्का नियम रखें।',
    ],
  },
  textiles: {
    summary:
      'आपके अपने पैसे {{own_money}} से आप {{village_name}} में {{loan_amount}} लोन के साथ सिलाई या कपड़े का काम शुरू कर सकते हैं। सुरक्षित किस्त के लिए रोज {{daily_sales_needed}} की बिक्री जरूरी है।',
    good_points: [
      'त्योहार और शादी के समय सिलाई का अच्छा काम मिलता है।',
      'आपके अपने पैसे {{own_money}} से {{scheme_name}} में {{loan_amount}} लोन मिल सकता है।',
    ],
    weak_points: [
      'बरसात और मंदी के महीनों में काम कम हो जाता है।',
      'बिजली कटने से सिलाई मशीन का काम रुक सकता है।',
    ],
    chances: [
      '{{village_name}} के लिए स्कूल यूनिफॉर्म और रोज के कपड़े सिलें।',
      'कपड़ों की मरम्मत से बार-बार आने वाले ग्राहक बढ़ाएं।',
    ],
    risks: [
      'कपड़े और धागे के दाम बार-बार बदल सकते हैं।',
      'ग्राहक से देर से पैसा मिलने पर हर तीन महीने की किस्त अटक सकती है।',
    ],
    next_steps: [
      'आस-पास के स्कूलों में यूनिफॉर्म सिलाई के बारे में बात करें।',
      'तेजी के महीनों की बचत मंदी के समय के लिए अलग रखें।',
    ],
  },
};

const GU_ADVICE = {
  dairy: {
    summary:
      'તમારા પોતાના પૈસા {{own_money}} સાથે તમે {{village_name}} માં {{loan_amount}} લોનથી ડેરી શરૂ કરી શકો છો. સમયસર હપ્તો ભરવા રોજ {{daily_sales_needed}} નું વેચાણ જરૂરી છે.',
    good_points: [
      '{{village_name}} અને આસપાસના ગામોમાં દૂધની રોજ જરૂર રહે છે.',
      'તમારા પોતાના પૈસા {{own_money}} થી {{scheme_name}} હેઠળ {{loan_amount}} લોન મળી શકે છે.',
    ],
    weak_points: [
      'ઠંડુ રાખવાની વ્યવસ્થા ન હોય તો દૂધ જલ્દી બગડે છે.',
      'ઉનાળામાં લીલા ઘાસચારાનો ખર્ચ વધી શકે છે.',
    ],
    chances: [
      '{{block_name}} માં ઘરો અને ચાની દુકાનોને સીધું તાજું દૂધ વેચો.',
      'વધેલા દૂધમાંથી દહીં કે પનીર બનાવી રોજની બચત વધારો.',
    ],
    risks: [
      'પશુ બીમાર પડે તો દૂધની આવક અચાનક ઘટી શકે છે.',
      'ફક્ત એક જ ખરીદનાર પર આધાર રાખવાથી પૈસા અટકી શકે છે.',
    ],
    next_steps: [
      'બે સ્થાનિક ખેડૂતો પાસેથી ઘાસચારાનો ભાવ પૂછી લો.',
      'આસપાસના પરિવારો સાથે રોજ દૂધ આપવાની વાત કરો.',
    ],
  },
  retail: {
    summary:
      'તમારા પોતાના પૈસા {{own_money}} સાથે તમે {{village_name}} માં {{loan_amount}} લોનથી કરિયાણાની દુકાન ખોલી શકો છો. ખર્ચ અને હપ્તા માટે રોજ {{daily_sales_needed}} નું વેચાણ જરૂરી છે.',
    good_points: [
      '{{village_name}} માં રોજબરોજની વસ્તુઓનું વેચાણ બારેમાસ ચાલે છે.',
      'તમારા પોતાના પૈસા {{own_money}} થી {{scheme_name}} હેઠળ {{loan_amount}} લોન મળી શકે છે.',
    ],
    weak_points: [
      'ઉધાર માલ આપવાથી દુકાનના રોકડા પૈસા અટકી શકે છે.',
      'નાની દુકાનમાં દરેક વસ્તુ પર બચત ઓછી રહે છે.',
    ],
    chances: [
      'તેલ, સાબુ અને ચા જેવી ઝડપથી વેચાતી વસ્તુઓ રાખો.',
      'ખેતમજૂરો માટે સવારે વહેલા અને સાંજે મોડે સુધી દુકાન ખુલ્લી રાખો.',
    ],
    risks: [
      'આસપાસ આવી દુકાનો વધે તો ગ્રાહકો વહેંચાઈ શકે છે.',
      'જથ્થાબંધ ભાવ વધે તો રોજની બચત ઘટી શકે છે.',
    ],
    next_steps: [
      '{{block_name}} ના બે જથ્થાબંધ બજારમાં ભાવ સરખાવો.',
      'શરૂઆતમાં ફક્ત રોકડ વેચાણનો નિયમ રાખો.',
    ],
  },
  textiles: {
    summary:
      'તમારા પોતાના પૈસા {{own_money}} સાથે તમે {{village_name}} માં {{loan_amount}} લોનથી સિલાઈ કે કપડાંનું કામ શરૂ કરી શકો છો. સુરક્ષિત હપ્તા માટે રોજ {{daily_sales_needed}} નું વેચાણ જરૂરી છે.',
    good_points: [
      'તહેવાર અને લગ્નની સિઝનમાં સિલાઈનું સારું કામ મળે છે.',
      'તમારા પોતાના પૈસા {{own_money}} થી {{scheme_name}} હેઠળ {{loan_amount}} લોન મળી શકે છે.',
    ],
    weak_points: [
      'ચોમાસા અને મંદીના મહિનાઓમાં કામ ઓછું રહે છે.',
      'વીજળી જાય ત્યારે સિલાઈ મશીનનું કામ ધીમું પડી શકે છે.',
    ],
    chances: [
      '{{village_name}} માટે સ્કૂલ યુનિફોર્મ અને રોજના કપડાં સીવો.',
      'કપડાંની નાની મરામત કરીને નિયમિત ગ્રાહકો બનાવો.',
    ],
    risks: [
      'કપડાં અને દોરાના ભાવ વારંવાર બદલાઈ શકે છે.',
      'ગ્રાહકો પાસેથી મોડા પૈસા આવે તો દર ત્રણ મહિને હપ્તો અટકી શકે છે.',
    ],
    next_steps: [
      'સ્થાનિક શાળાઓમાં યુનિફોર્મ સિલાઈના કામ માટે પૂછો.',
      'તેજીના મહિનાઓની બચત મંદીના સમય માટે અલગ રાખો.',
    ],
  },
};

const BY_LANGUAGE = {
  en: EN_ADVICE,
  hi: HI_ADVICE,
  gu: GU_ADVICE,
};

/**
 * Returns deterministic ready-made advice for any of the 9 business x language pairs.
 */
export function getReadyMadeAdvice(business = 'dairy', language = 'en') {
  const langTable = BY_LANGUAGE[language] || EN_ADVICE;
  return langTable[business] || langTable.dairy;
}

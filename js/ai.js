export const AI_LANGS = [
  { key: 'en', label: 'English' },
  { key: 'hg', label: 'Hinglish' },
  { key: 'hi', label: 'हिंदी' },
  { key: 'gu', label: 'ગુજરાતી' },
];

export const AI_STRINGS = {
  en: {
    welcome: "Hi! I'm Saarthi AI. No question is too small here — I'll guide you step by step using your teacher's notes, and I won't just hand over an answer.",
    thinking: 'Thinking...',
    placeholder: 'Type your question — any language works',
    stepLabel: (i, n) => `Step ${i} of ${n}`,
    validate: "That's a very common point of confusion — let's break it down from scratch.",
    stepPrompt: 'Does this step make sense?',
    yesNext: 'Yes, next step',
    yesDone: 'Yes, got it',
    notQuite: 'Not quite',
    retryLead: "No problem — wrong steps are how we learn. Let's slow down.",
    complete: "That's the whole idea. Now try a similar question on your own — you've got this.",
    grounded: (title, by) => `Grounded in: ${title} · ${by}`,
    notGrounded: "Not in your teacher's notes yet",
    generalSource: 'General explanation — not from class notes',
    verifyTag: 'Verify with teacher',
    guardLead: "I won't write essays or code for you — that's not how the learning sticks.",
    guardText: 'But I can guide you step by step. Ask me a concept question from your syllabus.',
    lowLead: "I couldn't find this in your teacher's notes yet, so I don't want to guess.",
    lowText: (teacher) => `Send it to ${teacher} with one tap and they'll explain it your way.`,
    capLead: (n, topic) => `You've used today's ${n} AI hints on ${topic}.`,
    capText: 'Take a short break, ask a classmate, or send this to your teacher.',
    escalateTitle: 'Still stuck?',
    escalateText: (teacher) => `Send this chat summary to ${teacher} — it stays anonymous.`,
    escalateBtn: (teacher) => `Send to ${teacher} anonymously`,
    escalated: (teacher) => `Sent anonymously to ${teacher}. Their reply will appear in My Doubts.`,
    newChat: 'New question',
    subjectLabel: 'Subject',
    langLabel: 'Language',
    aiName: 'Saarthi AI',
    anonymousTag: 'Anonymous · via Saarthi AI',
    tappable: (text) => `Try asking: "${text}"`,
    voiceAsk: 'Ask by voice',
    voiceStop: 'Stop listening',
    voiceListening: 'Listening... speak your question',
    voiceUnsupported: 'Voice input is not supported in this browser. Please type your question.',
    voiceDenied: 'Allow microphone access to ask by voice.',
    voiceError: "Didn't catch that. Tap the microphone and try again.",
  },
  hg: {
    welcome: 'Hi! Main Saarthi AI hoon. Yahan koi bhi sawaal chhota nahi hota — main tumhare teacher ke notes se step by step samjhaunga, seedha answer nahi dunga.',
    thinking: 'Soch raha hoon...',
    placeholder: 'Apna sawaal likho — kisi bhi language mein',
    stepLabel: (i, n) => `Step ${i} / ${n}`,
    validate: 'Yeh bahut common confusion hai — chalo shuru se samajhte hain.',
    stepPrompt: 'Yeh step samajh aaya?',
    yesNext: 'Haan, aage badho',
    yesDone: 'Haan, samajh gaya',
    notQuite: 'Thoda samajh nahi aaya',
    retryLead: 'Koi baat nahi — galti se hi seekhte hain. Chalo thoda dheere chalte hain.',
    complete: 'Bas yahi poori idea hai. Ab ek aisa hi sawaal khud try karo — tum kar loge!',
    grounded: (title, by) => `Aadhaar: ${title} · ${by}`,
    notGrounded: 'Abhi tumhare teacher ke notes mein nahi hai',
    generalSource: 'Aam jankari se — class notes se nahi',
    verifyTag: 'Teacher se verify karo',
    guardLead: 'Main tumhare liye essay ya code nahi likhunga — usse seekhna nahi hota.',
    guardText: 'Lekin main step by step guide kar sakta hoon. Syllabus ka koi concept poochho.',
    lowLead: 'Yeh tumhare teacher ke notes mein nahi mila, isliye main andaza nahi lagaunga.',
    lowText: (teacher) => `Ek tap mein ${teacher} ko bhejo, woh tumhare tarike se samjhayenge.`,
    capLead: (n, topic) => `Aaj ke ${n} AI hints ${topic} ke liye use ho gaye.`,
    capText: 'Thoda break lo, kisi classmate se poochho, ya teacher ko bhejo.',
    escalateTitle: 'Ab bhi atke ho?',
    escalateText: (teacher) => `Yeh chat summary ${teacher} ko bhejo — anonymous rehti hai.`,
    escalateBtn: (teacher) => `${teacher} ko anonymously bhejo`,
    escalated: (teacher) => `${teacher} ko anonymously bhej diya. Jawab "My Doubts" mein aayega.`,
    newChat: 'Naya sawaal',
    subjectLabel: 'Subject',
    langLabel: 'Language',
    aiName: 'Saarthi AI',
    anonymousTag: 'Anonymous · Saarthi AI se',
    tappable: (text) => `Try asking: "${text}"`,
    voiceAsk: 'Bolkar poochho',
    voiceStop: 'Sunna band karo',
    voiceListening: 'Sun raha hoon... apna sawaal bolo',
    voiceUnsupported: 'Is browser mein voice input support nahi hai. Sawaal type karo.',
    voiceDenied: 'Voice se poochhne ke liye microphone access do.',
    voiceError: 'Sawaal samajh nahi aaya. Mic tap karke phir try karo.',
  },
  hi: {
    welcome: 'नमस्ते! मैं Saarthi AI हूँ। यहाँ कोई भी सवाल छोटा नहीं होता — मैं आपके शिक्षक के नोट्स से एक-एक कदम समझाऊँगा, सीधा जवाब नहीं दूँगा।',
    thinking: 'सोच रहा हूँ...',
    placeholder: 'अपना सवाल लिखें — किसी भी भाषा में',
    stepLabel: (i, n) => `कदम ${i} / ${n}`,
    validate: 'यह बहुत आम उलझन है — चलिए शुरू से समझते हैं।',
    stepPrompt: 'क्या यह कदम समझ आया?',
    yesNext: 'हाँ, आगे बढ़ें',
    yesDone: 'हाँ, समझ गया',
    notQuite: 'थोड़ा समझ नहीं आया',
    retryLead: 'कोई बात नहीं — गलतियों से ही सीखते हैं। चलिए थोड़ा धीरे चलते हैं।',
    complete: 'बस यही पूरा विचार है। अब ऐसा ही एक सवाल खुद हल करके देखिए — आप कर लेंगे!',
    grounded: (title, by) => `आधार: ${title} · ${by}`,
    notGrounded: 'अभी आपके शिक्षक के नोट्स में नहीं है',
    generalSource: 'सामान्य जानकारी — कक्षा नोट्स से नहीं',
    verifyTag: 'शिक्षक से जाँचें',
    guardLead: 'मैं आपके लिए निबंध या कोड नहीं लिखूँगा — उससे सीखना नहीं होता।',
    guardText: 'लेकिन मैं कदम-दर-कदम मार्गदर्शन कर सकता हूँ। पाठ्यक्रम से कोई अवधारणा पूछिए।',
    lowLead: 'यह आपके शिक्षक के नोट्स में नहीं मिला, इसलिए मैं अंदाज़ा नहीं लगाऊँगा।',
    lowText: (teacher) => `एक टैप में ${teacher} को भेजिए, वे आपके तरीके से समझाएँगे।`,
    capLead: (n, topic) => `आज के ${n} AI संकेत ${topic} के लिए पूरे हो गए।`,
    capText: 'थोड़ा विराम लीजिए, किसी सहपाठी से पूछिए, या शिक्षक को भेजिए।',
    escalateTitle: 'अब भी अटके हैं?',
    escalateText: (teacher) => `यह चैट सारांश ${teacher} को भेजिए — यह गुमनाम रहता है।`,
    escalateBtn: (teacher) => `${teacher} को गुमनाम रूप से भेजें`,
    escalated: (teacher) => `${teacher} को गुमनाम रूप से भेज दिया गया। जवाब "My Doubts" में दिखेगा।`,
    newChat: 'नया सवाल',
    subjectLabel: 'विषय',
    langLabel: 'भाषा',
    aiName: 'Saarthi AI',
    anonymousTag: 'गुमनाम · Saarthi AI से',
    tappable: (text) => `Try asking: "${text}"`,
    voiceAsk: 'बोलकर पूछिए',
    voiceStop: 'सुनना बंद करें',
    voiceListening: 'सुन रहा हूँ... अपना सवाल बोलिए',
    voiceUnsupported: 'इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है। कृपया अपना सवाल टाइप कीजिए।',
    voiceDenied: 'बोलकर पूछने के लिए माइक्रोफ़ोन की अनुमति दीजिए।',
    voiceError: 'सवाल समझ नहीं आया। माइक्रोफ़ोन दबाकर फिर कोशिश कीजिए।',
  },
  gu: {
    welcome: 'નમસ્તે! હું Saarthi AI છું. અહીં કોઈ પણ સવાલ નાનો નથી હોતો — હું તમારા શિક્ષકની નોંધોમાંથી એક-એક પગલું સમજાવીશ, સીધો જવાબ નહીં આપું.',
    thinking: 'વિચારી રહ્યો છું...',
    placeholder: 'તમારો સવાલ લખો — કોઈ પણ ભાષામાં',
    stepLabel: (i, n) => `પગલું ${i} / ${n}`,
    validate: 'આ ખૂબ સામાન્ય ગૂંચ છે — ચાલો શરૂઆતથી સમજીએ.',
    stepPrompt: 'શું આ પગલું સમજાયું?',
    yesNext: 'હા, આગળ વધો',
    yesDone: 'હા, સમજાઈ ગયું',
    notQuite: 'બરાબર સમજાયું નહીં',
    retryLead: 'કોઈ વાંધો નહીં — ભૂલોમાંથી જ શીખીએ છીએ. ચાલો થોડું ધીમે ચાલીએ.',
    complete: 'બસ આખો વિચાર આ જ છે. હવે આવો જ એક સવાલ જાતે કરી જુઓ — તમે કરી શકશો!',
    grounded: (title, by) => `આધાર: ${title} · ${by}`,
    notGrounded: 'હજી તમારા શિક્ષકની નોંધોમાં નથી',
    generalSource: 'સામાન્ય માહિતી — ક્લાસ નોંધોમાંથી નહીં',
    verifyTag: 'શિક્ષક સાથે ચકાસો',
    guardLead: 'હું તમારા માટે નિબંધ કે કોડ લખીશ નહીં — તેનાથી શીખવું નથી થતું.',
    guardText: 'પણ હું પગલે-પગલે માર્ગદર્શન આપી શકું છું. અભ્યાસક્રમમાંથી કોઈ વિભાવના પૂછો.',
    lowLead: 'આ તમારા શિક્ષકની નોંધોમાં મળ્યું નહીં, તેથી હું અંદાજ નહીં લગાવું.',
    lowText: (teacher) => `એક ટૅપમાં ${teacher} ને મોકલો, તેઓ તમારી રીતે સમજાવશે.`,
    capLead: (n, topic) => `આજના ${n} AI સંકેત ${topic} માટે પૂરા થયા.`,
    capText: 'થોડો વિરામ લો, કોઈ સહપાઠીથી પૂછો, અથવા શિક્ષકને મોકલો.',
    escalateTitle: 'હજી પણ અટક્યા છો?',
    escalateText: (teacher) => `આ ચેટ સારાંશ ${teacher} ને મોકલો — તે અનામી રહે છે.`,
    escalateBtn: (teacher) => `${teacher} ને અનામી રીતે મોકલો`,
    escalated: (teacher) => `${teacher} ને અનામી રીતે મોકલી દીધું. જવાબ "My Doubts" માં દેખાશે.`,
    newChat: 'નવો સવાલ',
    subjectLabel: 'વિષય',
    langLabel: 'ભાષા',
    aiName: 'Saarthi AI',
    anonymousTag: 'અનામી · Saarthi AI થી',
    tappable: (text) => `Try asking: "${text}"`,
    voiceAsk: 'બોલીને પૂછો',
    voiceStop: 'સાંભળવાનું બંધ કરો',
    voiceListening: 'સાંભળી રહ્યો છું... તમારો સવાલ બોલો',
    voiceUnsupported: 'આ બ્રાઉઝરમાં વોઇસ ઇનપુટ સમર્થિત નથી. કૃપા કરીને તમારો સવાલ ટાઇપ કરો.',
    voiceDenied: 'બોલીને પૂછવા માટે માઇક્રોફોનની પરવાનગી આપો.',
    voiceError: 'સવાલ સમજાયો નહીં. માઇક્રોફોન દબાવીને ફરી પ્રયત્ન કરો.',
  },
};

export function aiStrings(lang) {
  return AI_STRINGS[lang] || AI_STRINGS.en;
}

export const AI_SUGGESTIONS = {
  school: [
    'Why do we take LCM when adding fractions?',
    'Why is acceleration zero at constant velocity?',
    'How do I decide between factorising and the quadratic formula?',
    'How do I form an equation from a word problem?',
  ],
  college: [
    'What should I do when a limit gives 0/0?',
    'Why is vertical velocity zero at the highest point?',
    'What is the difference between electric potential and electric field?',
    'How do I differentiate x³ at a point?',
  ],
};

export const CONCEPTS = [
  {
    key: 'linear-equations',
    institution: 'school',
    topic: 'Linear Equations',
    subject: 'Mathematics',
    match: ['linear equation', 'word problem', 'pen', 'pencil', 'forming equation', '2x', 'one variable', 'both sides'],
    ground: ['linear equation'],
    steps: {
      en: [
        'First, name the unknown. In the pen-and-pencil problem, let the pencil cost ₹p. Then the pen costs ₹(p + 2).',
        "Now translate the sentence 'together they cost ₹18' into an equation: p + (p + 2) = 18. The words tell you exactly how to write it.",
        'Solve it step by step: p + p + 2 = 18, so 2p = 16 and p = 8. The pencil costs ₹8 and the pen ₹10. Check: 8 + 10 = 18.',
      ],
      hg: [
        'Sabse pehle unknown ko naam do. Pen-pencil wale sawaal mein pencil ka daam ₹p maano, toh pen ka daam ₹(p + 2) hoga.',
        "Ab 'dono milakar ₹18 ke hain' ko equation mein likho: p + (p + 2) = 18. Shabd hi batate hain ki equation kaise banegi.",
        'Ab dheere-dheere solve karo: p + p + 2 = 18, yaani 2p = 16, isliye p = 8. Pencil ₹8 ki aur pen ₹10 ka. Check karo: 8 + 10 = 18.',
      ],
      hi: [
        'सबसे पहले अज्ञात (unknown) को नाम दो। पेन-पेंसिल वाले सवाल में पेंसिल का दाम ₹p मानो, तो पेन का दाम ₹(p + 2) होगा।',
        "अब 'दोनों मिलकर ₹18 के हैं' को समीकरण में बदलो: p + (p + 2) = 18। शब्द ही बताते हैं कि समीकरण कैसे बनेगा।",
        'अब धीरे-धीरे हल करो: p + p + 2 = 18, यानी 2p = 16, इसलिए p = 8। पेंसिल ₹8 की और पेन ₹10 का। जाँच करो: 8 + 10 = 18।',
      ],
      gu: [
        'પહેલાં અજાણ્યાને નામ આપો. પેન-પેન્સિલવાળા સવાલમાં પેન્સિલનો ભાવ ₹p ધારો, તો પેનનો ભાવ ₹(p + 2) થશે.',
        "હવે 'બંને મળીને ₹18 થાય છે' ને સમીકરણમાં લખો: p + (p + 2) = 18. શબ્દો જ કહે છે કે સમીકરણ કેવી રીતે બનશે.",
        'હવે ધીમે-ધીમે ઉકેલો: p + p + 2 = 18, એટલે 2p = 16, તેથી p = 8. પેન્સિલ ₹8ની અને પેન ₹10ની. ચકાસો: 8 + 10 = 18.',
      ],
    },
    retry: {
      en: "No problem — let's go slower. Forget equations for a second: if a pencil costs p and a pen is ₹2 more, how would you write the pen's price? Then we add them and set it equal to 18.",
      hg: 'Koi baat nahi — thoda dheere chalte hain. Equation bhoolo ek second: pencil ₹p ki hai aur pen ₹2 zyada ka, toh pen ka daam kaise likhoge? Phir dono ko jodkar 18 ke barabar rakho.',
      hi: 'कोई बात नहीं — थोड़ा धीरे चलते हैं। समीकरण एक पल के लिए भूलो: पेंसिल ₹p की है और पेन ₹2 ज़्यादा का, तो पेन का दाम कैसे लिखोगे? फिर दोनों को जोड़कर 18 के बराबर रखो।',
      gu: 'કોઈ વાંધો નહીં — થોડું ધીમે ચાલીએ. સમીકરણ એક ક્ષણ માટે ભૂલો: પેન્સિલ ₹pની છે અને પેન ₹2 વધારેની, તો પેનનો ભાવ કેવી રીતે લખશો? પછી બંને જોડીને 18 બરાબર મૂકો.',
    },
  },
  {
    key: 'fractions',
    institution: 'school',
    topic: 'Fractions',
    subject: 'Mathematics',
    match: ['fraction', 'denominator', 'numerator', 'lcm', 'reciprocal', 'common denominator'],
    ground: ['fraction'],
    steps: {
      en: [
        'First ask: what are the denominators? To add fractions like 1/2 + 1/3, they must be the same, because we can only add equal-sized parts.',
        'Find the LCM of the denominators. LCM of 2 and 3 is 6. Rewrite each fraction with 6 on the bottom: 1/2 = 3/6 and 1/3 = 2/6.',
        'Now the parts are equal, so just add the tops: 3/6 + 2/6 = 5/6. For multiplication multiply top and bottom separately; for division, multiply by the reciprocal.',
      ],
      hg: [
        'Pehle dekho: denominator kya hain? 1/2 + 1/3 jodne ke liye neeche wala number same hona chahiye, kyunki hum sirf barabar size ke hisse jod sakte hain.',
        'Denominators ka LCM nikalo. 2 aur 3 ka LCM 6 hai. Har fraction ko neeche 6 ke saath likho: 1/2 = 3/6 aur 1/3 = 2/6.',
        'Ab hisse barabar hain, toh upar wale jod do: 3/6 + 2/6 = 5/6. Multiply mein upar-neeche alag-alag multiply karo; divide mein ulta fraction se multiply karo.',
      ],
      hi: [
        'पहले देखो: हर (denominator) क्या हैं? 1/2 + 1/3 जोड़ने के लिए नीचे वाला नंबर समान होना चाहिए, क्योंकि हम सिर्फ़ बराबर आकार के हिस्से जोड़ सकते हैं।',
        'हरों का LCM निकालो। 2 और 3 का LCM 6 है। हर भिन्न को नीचे 6 के साथ लिखो: 1/2 = 3/6 और 1/3 = 2/6।',
        'अब हिस्से बराबर हैं, तो ऊपर वाले जोड़ दो: 3/6 + 2/6 = 5/6। गुणा में ऊपर-नीचे अलग-अलग गुणा करो; भाग में उलटी भिन्न से गुणा करो।',
      ],
      gu: [
        'પહેલાં જુઓ: છેદ (denominator) શું છે? 1/2 + 1/3 ઉમેરવા માટે નીચેની સંખ્યા સરખી હોવી જોઈએ, કારણ કે આપણે ફક્ત સરખા કદના ભાગ જ ઉમેરી શકીએ.',
        'છેદોનો LCM શોધો. 2 અને 3નો LCM 6 છે. દરેક અપૂર્ણાંકને નીચે 6 સાથે લખો: 1/2 = 3/6 અને 1/3 = 2/6.',
        'હવે ભાગ સરખા છે, તો ઉપરવાળા ઉમેરો: 3/6 + 2/6 = 5/6. ગુણાકારમાં ઉપર-નીચે અલગ અલગ ગુણો; ભાગાકારમાં ઊલટા અપૂર્ણાંકથી ગુણો.',
      ],
    },
    retry: {
      en: "Let's take it slowly. Picture a pizza cut into 2 equal parts and another cut into 3 equal parts. Could you add one slice of each directly? Why or why not?",
      hg: 'Dheere chalte hain. Socho ek pizza 2 barabar hisson mein kata hai aur doosra 3 mein. Kya tum dono mein se ek-ek slice seedha jod sakte ho? Kyun ya kyun nahi?',
      hi: 'धीरे चलते हैं। सोचो एक पिज़्ज़ा 2 बराबर हिस्सों में कटा है और दूसरा 3 में। क्या तुम दोनों में से एक-एक स्लाइस सीधे जोड़ सकते हो? क्यों या क्यों नहीं?',
      gu: 'ધીમે ચાલીએ. વિચારો એક પિઝા 2 સરખા ભાગમાં કપાયો છે અને બીજો 3 માં. શું તમે બંનેમાંથી એક-એક સ્લાઇસ સીધા ઉમેરી શકો? કેમ કે નહીં?',
    },
  },
  {
    key: 'motion',
    institution: 'school',
    topic: 'Motion',
    subject: 'Science',
    match: ['acceleration', 'velocity', 'uniform motion', 'speed', 'speeding', 'constant velocity', 'moving steadily'],
    ground: ['motion'],
    steps: {
      en: [
        "Let's check what velocity means: it is speed in a particular direction. Moving does not always mean speeding up.",
        'Acceleration is the change in velocity divided by the time taken. Constant velocity means the change is zero.',
        'Zero change divided by any time is zero. So a car moving steadily at 40 km/h has zero acceleration, even though it is moving.',
      ],
      hg: [
        'Pehle samjho velocity kya hai: ek khaas direction mein speed. Sirf chalna hi speeding up nahi hota.',
        'Acceleration = velocity mein badlav ÷ liya gaya time. Constant velocity ka matlab badlav zero hai.',
        'Zero badlav ko kisi bhi time se divide karo toh zero aata hai. Toh 40 km/h se steady chalti car ka acceleration zero hota hai, chahe woh chal rahi ho.',
      ],
      hi: [
        'पहले समझो वेग (velocity) क्या है: किसी ख़ास दिशा में चाल। सिर्फ़ चलना ही गति बढ़ाना नहीं होता।',
        'त्वरण (acceleration) = वेग में बदलाव ÷ लगा समय। स्थिर वेग का मतलब बदलाव शून्य है।',
        'शून्य बदलाव को किसी भी समय से भाग दो तो शून्य आता है। यानी 40 km/h से लगातार चलती कार का त्वरण शून्य है, भले वह चल रही हो।',
      ],
      gu: [
        'પહેલાં સમજો વેગ (velocity) શું છે: ચોક્કસ દિશામાં ઝડપ. ફક્ત ચાલવું એ જ ઝડપ વધારવું નથી હોતું.',
        'પ્રવેગ (acceleration) = વેગમાં ફેરફાર ÷ લાગેલો સમય. અચળ વેગ એટલે ફેરફાર શૂન્ય.',
        'શૂન્ય ફેરફારને કોઈ પણ સમયથી ભાગો તો શૂન્ય જ આવે. એટલે 40 km/hથી સ્થિર ચાલતી કારનો પ્રવેગ શૂન્ય છે, ભલે તે ચાલતી હોય.',
      ],
    },
    retry: {
      en: 'Think of a car on cruise control at 40 km/h. Each second its velocity is still 40 km/h. How much did the velocity change? Now use acceleration = change in velocity ÷ time.',
      hg: 'Cruise control wali car socho jo 40 km/h par hai. Har second uski velocity 40 km/h hi hai. Velocity kitni badli? Ab lagao: acceleration = velocity mein badlav ÷ time.',
      hi: 'क्रूज़ कंट्रोल वाली कार सोचो जो 40 km/h पर है। हर सेकंड उसका वेग 40 km/h ही है। वेग कितना बदला? अब लगाओ: त्वरण = वेग में बदलाव ÷ समय।',
      gu: 'ક્રૂઝ કંટ્રોલવાળી કાર વિચારો જે 40 km/h પર છે. દર સેકન્ડે તેનો વેગ 40 km/h જ છે. વેગ કેટલો બદલાયો? હવે વાપરો: પ્રવેગ = વેગમાં ફેરફાર ÷ સમય.',
    },
  },
  {
    key: 'quadratic-equations',
    institution: 'school',
    topic: 'Quadratic Equations',
    subject: 'Mathematics',
    match: ['quadratic', 'factoris', 'factoriz', 'discriminant', 'roots', 'quadratic formula', 'x²', 'x^2'],
    ground: ['quadratic'],
    steps: {
      en: [
        'First, is the equation in the form ax² + bx + c = 0? If yes, look at the numbers: try factorising when a, b and c are small and friendly.',
        'Try splitting the middle term: find two numbers that multiply to c and add to b. For x² − 5x + 6, those numbers are −2 and −3.',
        'So x² − 5x + 6 = (x − 2)(x − 3) = 0, giving x = 2 or x = 3. If splitting is hard or b² − 4ac is negative, use the formula x = (−b ± √(b² − 4ac)) / 2a.',
      ],
      hg: [
        'Pehle check karo: equation ax² + bx + c = 0 ke form mein hai? Haan toh numbers dekho — jab a, b, c chhote aur friendly hon, factorising try karo.',
        'Middle term ko todo: aise do number dhoondho jinka product c ho aur sum b ho. x² − 5x + 6 ke liye woh −2 aur −3 hain.',
        'Toh x² − 5x + 6 = (x − 2)(x − 3) = 0, yaani x = 2 ya x = 3. Agar splitting mushkil ho ya b² − 4ac negative ho, toh formula lagao: x = (−b ± √(b² − 4ac)) / 2a.',
      ],
      hi: [
        'पहले जाँचो: समीकरण ax² + bx + c = 0 के रूप में है? हाँ तो संख्याएँ देखो — जब a, b, c छोटे और आसान हों, गुणनखंड (factorising) आज़माओ।',
        'मध्य पद को तोड़ो: ऐसी दो संख्याएँ ढूँढो जिनका गुणनफल c हो और योग b हो। x² − 5x + 6 के लिए वे −2 और −3 हैं।',
        'तो x² − 5x + 6 = (x − 2)(x − 3) = 0, यानी x = 2 या x = 3। अगर तोड़ना मुश्किल हो या b² − 4ac ऋणात्मक हो, तो सूत्र लगाओ: x = (−b ± √(b² − 4ac)) / 2a।',
      ],
      gu: [
        'પહેલાં ચકાસો: સમીકરણ ax² + bx + c = 0 ના સ્વરૂપમાં છે? હા તો સંખ્યાઓ જુઓ — જ્યારે a, b, c નાના અને સરળ હોય, અવયવીકરણ (factorising) પ્રયત્ન કરો.',
        'મધ્ય પદને તોડો: એવી બે સંખ્યાઓ શોધો જેમનો ગુણાકાર c થાય અને સરવાળો b થાય. x² − 5x + 6 માટે તે −2 અને −3 છે.',
        'તેથી x² − 5x + 6 = (x − 2)(x − 3) = 0, એટલે x = 2 અથવા x = 3. જો તોડવું અઘરું હોય અથવા b² − 4ac ઋણ હોય, તો સૂત્ર વાપરો: x = (−b ± √(b² − 4ac)) / 2a.',
      ],
    },
    retry: {
      en: "Let's slow down. Start with x² − 5x + 6 = 0. Which two numbers add up to −5 and multiply to 6? Try listing factor pairs of 6.",
      hg: 'Dheere chalte hain. x² − 5x + 6 = 0 se shuru karo. Kaunse do number ka sum −5 aur product 6 hai? 6 ke factor pairs likh ke dekho.',
      hi: 'धीरे चलते हैं। x² − 5x + 6 = 0 से शुरू करो। कौन सी दो संख्याओं का योग −5 और गुणनफल 6 है? 6 के गुणनखंड जोड़े लिखकर देखो।',
      gu: 'ધીમે ચાલીએ. x² − 5x + 6 = 0 થી શરૂ કરો. કઈ બે સંખ્યાઓનો સરવાળો −5 અને ગુણાકાર 6 છે? 6 ના અવયવ જોડકાં લખીને જુઓ.',
    },
  },
  {
    key: 'limits',
    institution: 'college',
    topic: 'Limits & Continuity',
    subject: 'Mathematics',
    match: ['limit', '0/0', 'denominator becomes zero', 'denominator zero', 'continuity', 'continuous', 'substitute'],
    ground: ['limit'],
    steps: {
      en: [
        'First try direct substitution. If you get a normal number, that is the limit.',
        "If you get 0/0, don't stop. The factor that makes the denominator zero is hiding in the numerator. In (x² − 4)/(x − 2), x² − 4 = (x − 2)(x + 2).",
        'Cancel the common factor (x − 2), which is allowed for x ≠ 2. Now substitute: x + 2 at x = 2 gives 4. So the limit is 4.',
      ],
      hg: [
        'Pehle direct substitution try karo. Normal number aaya toh wahi limit hai.',
        'Agar 0/0 aaya toh rukna mat. Jo factor denominator ko zero karta hai woh numerator mein chhupa hai. (x² − 4)/(x − 2) mein x² − 4 = (x − 2)(x + 2).',
        'Common factor (x − 2) cancel karo — x ≠ 2 ke liye yeh allowed hai. Ab substitute karo: x + 2, x = 2 par 4 deta hai. Toh limit 4 hai.',
      ],
      hi: [
        'पहले सीधा मान रखकर देखो (direct substitution)। सामान्य संख्या आई तो वही सीमा है।',
        'अगर 0/0 आया तो रुको मत। जो गुणनखंड हर को शून्य करता है वह अंश में छिपा है। (x² − 4)/(x − 2) में x² − 4 = (x − 2)(x + 2)।',
        'उभयनिष्ठ गुणनखंड (x − 2) काट दो — x ≠ 2 के लिए यह मान्य है। अब मान रखो: x + 2, x = 2 पर 4 देता है। तो सीमा 4 है।',
      ],
      gu: [
        'પહેલાં સીધું મૂલ્ય મૂકીને જુઓ (direct substitution). સામાન્ય સંખ્યા આવે તો તે જ સીમા છે.',
        'જો 0/0 આવે તો અટકશો નહીં. જે અવયવ છેદને શૂન્ય કરે છે તે અંશમાં છુપાયેલો છે. (x² − 4)/(x − 2) માં x² − 4 = (x − 2)(x + 2).',
        'સામાન્ય અવયવ (x − 2) કાઢી નાખો — x ≠ 2 માટે આ માન્ય છે. હવે મૂલ્ય મૂકો: x + 2, x = 2 પર 4 આપે છે. તેથી સીમા 4 છે.',
      ],
    },
    retry: {
      en: 'Take it one step at a time. Plug x = 2 into (x² − 4)/(x − 2). What do you get on top and on the bottom?',
      hg: 'Ek-ek step karo. (x² − 4)/(x − 2) mein x = 2 rakho. Upar aur neeche kya aata hai?',
      hi: 'एक-एक कदम करो। (x² − 4)/(x − 2) में x = 2 रखो। ऊपर और नीचे क्या आता है?',
      gu: 'એક-એક પગલું કરો. (x² − 4)/(x − 2) માં x = 2 મૂકો. ઉપર અને નીચે શું આવે છે?',
    },
  },
  {
    key: 'derivatives',
    institution: 'college',
    topic: 'Derivatives',
    subject: 'Mathematics',
    match: ['derivative', 'differentiate', 'dy/dx', 'power rule', 'sin x', 'x³', 'x^3', 'rate of change'],
    ground: ['derivative'],
    steps: {
      en: [
        'A derivative is just the rate at which y changes with x. For a power like x³, the power rule says bring the power down and reduce it by one.',
        'So d/dx (x³) = 3x². Differentiate first, then substitute the x-value.',
        'At x = 2: 3 × 2² = 12. That is dy/dx at that point. For sin x the same idea gives cos x.',
      ],
      hg: [
        'Derivative bas yeh batata hai ki x badalne par y kitni tezi se badalta hai. x³ jaise power ke liye power rule: power ko aage lao aur ek kam kar do.',
        'Toh d/dx (x³) = 3x². Pehle differentiate karo, phir x ki value rakho.',
        'x = 2 par: 3 × 2² = 12. Yahi us point par dy/dx hai. sin x ke liye yahi idea cos x deta hai.',
      ],
      hi: [
        'अवकलज (derivative) बस यह बताता है कि x बदलने पर y कितनी तेज़ी से बदलता है। x³ जैसी घात के लिए घात नियम: घात को आगे लाओ और एक कम कर दो।',
        'तो d/dx (x³) = 3x²। पहले अवकलन करो, फिर x का मान रखो।',
        'x = 2 पर: 3 × 2² = 12। यही उस बिंदु पर dy/dx है। sin x के लिए यही विचार cos x देता है।',
      ],
      gu: [
        'વિકલજ (derivative) ફક્ત એ કહે છે કે x બદલાય ત્યારે y કેટલી ઝડપથી બદલાય છે. x³ જેવી ઘાત માટે ઘાત નિયમ: ઘાતને આગળ લાવો અને એક ઘટાડો.',
        'તેથી d/dx (x³) = 3x². પહેલાં વિકલન કરો, પછી x નું મૂલ્ય મૂકો.',
        'x = 2 પર: 3 × 2² = 12. તે જ તે બિંદુ પર dy/dx છે. sin x માટે આ જ વિચાર cos x આપે છે.',
      ],
    },
    retry: {
      en: 'Start small. Write x³ as x × x × x. When you differentiate, bring 3 to the front and make the power 3 − 1. What do you get?',
      hg: 'Chhote se shuru karo. x³ ko x × x × x likho. Differentiate karte waqt 3 aage lao aur power 3 − 1 karo. Kya milta hai?',
      hi: 'छोटे से शुरू करो। x³ को x × x × x लिखो। अवकलन करते समय 3 आगे लाओ और घात 3 − 1 करो। क्या मिलता है?',
      gu: 'નાનાથી શરૂ કરો. x³ ને x × x × x લખો. વિકલન કરતી વખતે 3 આગળ લાવો અને ઘાત 3 − 1 કરો. શું મળે છે?',
    },
  },
  {
    key: 'projectile-motion',
    institution: 'college',
    topic: 'Projectile Motion',
    subject: 'Physics',
    match: ['projectile', 'highest point', 'vertical velocity', 'horizontal velocity', 'range', 'launch', 'trajectory', 'angle'],
    ground: ['projectile'],
    steps: {
      en: [
        'Break the launch velocity into two parts: horizontal u cos θ and vertical u sin θ. They work independently.',
        'Gravity pulls only on the vertical part. So the vertical velocity keeps falling by g every second, while the horizontal part stays constant.',
        "At the highest point the vertical velocity has become zero (only the horizontal part remains). The ball is still moving sideways, so it doesn't stop completely.",
      ],
      hg: [
        'Launch velocity ko do hisson mein todo: horizontal u cos θ aur vertical u sin θ. Dono alag-alag kaam karte hain.',
        'Gravity sirf vertical hisse par lagti hai. Isliye vertical velocity har second g se girti hai, jabki horizontal hissa constant rehta hai.',
        'Sabse upar wale point par vertical velocity zero ho jaati hai (sirf horizontal hissa bachta hai). Ball side mein ab bhi chal rahi hai, isliye poori tarah rukti nahi.',
      ],
      hi: [
        'प्रक्षेपण वेग को दो हिस्सों में तोड़ो: क्षैतिज u cos θ और ऊर्ध्वाधर u sin θ। दोनों स्वतंत्र रूप से काम करते हैं।',
        'गुरुत्व केवल ऊर्ध्वाधर हिस्से पर लगता है। इसलिए ऊर्ध्वाधर वेग हर सेकंड g से घटता है, जबकि क्षैतिज हिस्सा स्थिर रहता है।',
        'सबसे ऊँचे बिंदु पर ऊर्ध्वाधर वेग शून्य हो जाता है (केवल क्षैतिज हिस्सा बचता है)। गेंद अभी भी किनारे की ओर चल रही है, इसलिए वह पूरी तरह नहीं रुकती।',
      ],
      gu: [
        'પ્રક્ષેપણ વેગને બે ભાગમાં તોડો: સમક્ષિતિજ u cos θ અને ઊર્ધ્વ u sin θ. બંને સ્વતંત્ર રીતે કામ કરે છે.',
        'ગુરુત્વ ફક્ત ઊર્ધ્વ ભાગ પર લાગે છે. તેથી ઊર્ધ્વ વેગ દર સેકન્ડે g જેટલો ઘટે છે, જ્યારે સમક્ષિતિજ ભાગ અચળ રહે છે.',
        'સૌથી ઊંચા બિંદુ પર ઊર્ધ્વ વેગ શૂન્ય થઈ જાય છે (ફક્ત સમક્ષિતિજ ભાગ રહે છે). દડો હજી બાજુમાં ચાલતો હોય છે, તેથી તે સંપૂર્ણપણે અટકતો નથી.',
      ],
    },
    retry: {
      en: 'Imagine throwing a ball upward. At the very top it is neither going up nor coming down for an instant. What must its vertical velocity be at that instant?',
      hg: 'Socho tum ball ko upar phenkte ho. Bilkul top par ek pal ke liye woh na upar ja rahi hai na neeche aa rahi hai. Us pal uski vertical velocity kitni hogi?',
      hi: 'सोचो तुम गेंद को ऊपर फेंकते हो। बिल्कुल ऊपर एक पल के लिए वह न ऊपर जा रही है न नीचे आ रही है। उस पल उसका ऊर्ध्वाधर वेग कितना होगा?',
      gu: 'વિચારો તમે દડો ઉપર ફેંકો છો. બિલકુલ ટોચ પર એક ક્ષણ માટે તે ન ઉપર જાય છે ન નીચે આવે છે. તે ક્ષણે તેનો ઊર્ધ્વ વેગ કેટલો હશે?',
    },
  },
  {
    key: 'electric-potential-field',
    institution: 'college',
    topic: 'Electric Potential & Field',
    subject: 'Physics',
    match: ['electric potential', 'potential difference', 'electric field', 'voltage', 'potential and field', 'field and potential'],
    ground: ['electric potential', 'potential vs field'],
    steps: {
      en: [
        'Electric field is a vector: it tells you the force per unit positive charge, and it points from positive to negative.',
        'Electric potential is a scalar: it tells you the work done per unit charge to bring the charge there. It has a value but no direction.',
        "That's the key difference: field has direction and uses force; potential has no direction and uses energy (work). Both are measured at a point in space.",
      ],
      hg: [
        'Electric field ek vector hai: yeh per unit positive charge force batata hai, aur positive se negative ki taraf point karta hai.',
        'Electric potential ek scalar hai: charge ko wahan laane mein per unit charge jo work hua woh batata hai. Iski value hoti hai par direction nahi.',
        'Yahi main farq hai: field mein direction hoti hai aur woh force se juda hai; potential mein direction nahi hoti aur woh energy (work) se juda hai. Dono kisi point par measure hote hain.',
      ],
      hi: [
        'विद्युत क्षेत्र (electric field) एक सदिश है: यह प्रति इकाई धनावेश पर बल बताता है, और धनात्मक से ऋणात्मक की ओर इंगित करता है।',
        'विद्युत विभव (electric potential) एक अदिश है: आवेश को वहाँ लाने में प्रति इकाई आवेश हुआ कार्य बताता है। इसका मान होता है पर दिशा नहीं।',
        'यही मुख्य अंतर है: क्षेत्र में दिशा होती है और वह बल से जुड़ा है; विभव में दिशा नहीं होती और वह ऊर्जा (कार्य) से जुड़ा है। दोनों किसी बिंदु पर मापे जाते हैं।',
      ],
      gu: [
        'વિદ્યુત ક્ષેત્ર (electric field) એ સદિશ છે: તે પ્રતિ એકમ ધનાવેશ પર બળ બતાવે છે, અને ધનથી ઋણ તરફ નિર્દેશ કરે છે.',
        'વિદ્યુત સ્થિતિમાન (electric potential) અદિશ છે: આવેશને ત્યાં લાવવામાં પ્રતિ એકમ આવેશ થયેલું કાર્ય બતાવે છે. તેનું મૂલ્ય હોય છે પણ દિશા નહીં.',
        'આ જ મુખ્ય ફરક છે: ક્ષેત્રમાં દિશા હોય અને તે બળ સાથે જોડાયેલું હોય; સ્થિતિમાનમાં દિશા ન હોય અને તે ઊર્જા (કાર્ય) સાથે જોડાયેલું હોય. બંને અવકાશના કોઈ બિંદુ પર માપવામાં આવે છે.',
      ],
    },
    retry: {
      en: 'Compare with gravity. The pull on a mass is like the electric field; height (which stores energy per kg) is like electric potential. Which one points in a direction?',
      hg: 'Gravity se compare karo. Mass par khinchav electric field jaisa hai; height (jo per kg energy rakhti hai) electric potential jaisi hai. Inme se kiski direction hoti hai?',
      hi: 'गुरुत्व से तुलना करो। द्रव्यमान पर खिंचाव विद्युत क्षेत्र जैसा है; ऊँचाई (जो प्रति kg ऊर्जा रखती है) विद्युत विभव जैसी है। इनमें से किसकी दिशा होती है?',
      gu: 'ગુરુત્વ સાથે સરખાવો. દળ પરનું ખેંચાણ વિદ્યુત ક્ષેત્ર જેવું છે; ઊંચાઈ (જે પ્રતિ kg ઊર્જા રાખે છે) વિદ્યુત સ્થિતિમાન જેવી છે. આમાંથી કોની દિશા હોય છે?',
    },
  },
];

const GUARD_NOUNS = 'essay|article|speech|paragraph|story|poem|script|code|program|app|project|homework|assignment';
const GUARD_VERBS = 'write|make|create|generate|give|build|finish|complete|do';

export function guardrailHit(text) {
  const t = String(text || '').toLowerCase();
  const a = new RegExp(`\\b(${GUARD_VERBS})\\b[^.!?]{0,32}\\b(${GUARD_NOUNS})\\b`);
  const b = /\b(essay|article|speech|paragraph|story|poem|script|code|program)\b[^.!?]{0,20}\b(for me|for my)\b/;
  const c = /\b(essay|code|program|script)\b[^.!?]{0,20}\b(write|make|create|generate)\b/;
  return a.test(t) || b.test(t) || c.test(t);
}

export function detectConcept(institutionType, text, subject) {
  const t = ` ${String(text || '').toLowerCase()} `;
  let best = null;
  let bestScore = 0;
  for (const concept of CONCEPTS) {
    if (concept.institution !== institutionType) continue;
    let score = 0;
    for (const phrase of concept.match) {
      if (t.includes(phrase)) score += phrase.includes(' ') ? 2 : 1;
    }
    if (score > 0 && subject && concept.subject === subject) score += 0.5;
    if (score > bestScore) {
      best = concept;
      bestScore = score;
    }
  }
  return bestScore >= 1 ? best : null;
}

export function findConcept(key) {
  return CONCEPTS.find((c) => c.key === key) || null;
}

export function conceptStep(concept, lang, index) {
  const steps = concept.steps[lang] || concept.steps.en;
  return steps[Math.min(index, steps.length - 1)];
}

export function conceptStepCount(concept) {
  return concept.steps.en.length;
}

export function conceptRetry(concept, lang) {
  return (concept.retry[lang] || concept.retry.en);
}

export function findGrounding(notes, concept) {
  const list = Array.isArray(notes) ? notes : [];
  return list.find((note) => {
    if (note.subject !== concept.subject) return false;
    const hay = `${note.title} ${note.excerpt || ''}`.toLowerCase();
    return concept.ground.some((word) => hay.includes(word));
  }) || null;
}

export function escalationSummary(uiAi) {
  const concept = uiAi.conceptKey ? findConcept(uiAi.conceptKey) : null;
  const topic = concept ? concept.topic : (uiAi.lesson && uiAi.lesson.topic ? uiAi.lesson.topic : null);
  const lastUser = [...uiAi.messages].reverse().find((m) => m.role === 'user');
  const asked = lastUser ? lastUser.text : 'a doubt';
  const hints = uiAi.messages.filter((m) => m.role === 'bot' && (m.kind === 'hint' || m.kind === 'retry')).length;
  if (!topic) {
    return { text: `Saarthi AI chat summary — student asked: "${asked}". AI was not confident about this topic and could not find it in the teacher's notes. Please reply here.`, topic: 'General' };
  }
  return {
    text: `Saarthi AI chat summary — topic: ${topic}. Student asked: "${asked}". Tried ${hints} guided step${hints === 1 ? '' : 's'} and is still stuck. Please reply here.`,
    topic,
  };
}

// All disease text and sample map/alert data lives here, separate from app logic.
// Anything marked "demo data" is placeholder data for the hackathon prototype,
// not a live feed.

const DISEASES = {
  healthy: {
    name: "Healthy leaf", tone: "success", confidenceBase: 90,
    text: {
      en: "No disease signs detected. Continue regular watering and monitor weekly for early spots or yellowing.",
      hi: "कोई रोग नहीं मिला। नियमित सिंचाई जारी रखें और हर हफ्ते पत्तों पर धब्बे या पीलापन जांचें।",
      ta: "நோய் அறிகுறி இல்லை. வழக்கமான நீர்ப்பாசனத்தைத் தொடரவும், வாரந்தோறும் இலைகளை பரிசோதிக்கவும்.",
      te: "వ్యాధి లక్షణాలు కనిపించలేదు. సాధారణ నీటిపారుదల కొనసాగించండి, ప్రతి వారం ఆకులను పరిశీలించండి."
    }
  },
  blight: {
    name: "Early blight (Alternaria)", tone: "warning", confidenceBase: 78,
    text: {
      en: "Brown, ring-shaped spots suggest early blight. Remove affected leaves, apply a copper-based fungicide, and avoid overhead watering.",
      hi: "भूरे, गोल धब्बे अगेती झुलसा रोग का संकेत हैं। प्रभावित पत्तियाँ हटाएं, कॉपर आधारित फफूंदनाशक छिड़कें, और ऊपर से पानी देने से बचें।",
      ta: "பழுப்பு நிற, வளைய வடிவ புள்ளிகள் ஆரம்பகால கருகல் நோயைக் குறிக்கின்றன. பாதிக்கப்பட்ட இலைகளை அகற்றி, காப்பர் அடிப்படையிலான பூஞ்சைக்கொல்லியை தெளிக்கவும்.",
      te: "గోధుమ రంగు వలయాకార మచ్చలు తొలి ఎండు తెగులును సూచిస్తాయి. ప్రభావిత ఆకులను తొలగించి, రాగి ఆధారిత శిలీంధ్రనాశనిని పిచికారీ చేయండి."
    }
  },
  mildew: {
    name: "Powdery mildew", tone: "warning", confidenceBase: 82,
    text: {
      en: "White, powdery patches on the leaf surface. Improve airflow between plants and apply a sulfur-based spray in the evening.",
      hi: "पत्ती की सतह पर सफेद, पाउडर जैसे धब्बे। पौधों के बीच हवा का आवागमन बढ़ाएं और शाम को सल्फर आधारित स्प्रे करें।",
      ta: "இலை மேற்பரப்பில் வெள்ளை, தூள் போன்ற படலம். செடிகளுக்கு இடையே காற்றோட்டத்தை மேம்படுத்தி, மாலையில் சல்பர் அடிப்படையிலான தெளிப்பை பயன்படுத்தவும்.",
      te: "ఆకు ఉపరితలంపై తెల్లని, పొడి వంటి మచ్చలు. మొక్కల మధ్య గాలి ప్రసరణ మెరుగుపరచి, సాయంత్రం సల్ఫర్ ఆధారిత స్ప్రే వేయండి."
    }
  },
  spot: {
    name: "Bacterial leaf spot", tone: "danger", confidenceBase: 74,
    text: {
      en: "Small, dark, water-soaked spots point to bacterial infection. Avoid working on wet plants, remove infected leaves, and rotate to a copper spray.",
      hi: "छोटे, गहरे, पानी से भीगे धब्बे जीवाणु संक्रमण की ओर इशारा करते हैं। गीले पौधों पर काम करने से बचें, संक्रमित पत्तियाँ हटाएं, और कॉपर स्प्रे का प्रयोग करें।",
      ta: "சிறிய, கருமையான, நீர் தோய்ந்த புள்ளிகள் பாக்டீரியா தொற்றைக் குறிக்கின்றன. ஈரமான செடிகளில் வேலை செய்வதைத் தவிர்க்கவும், பாதிக்கப்பட்ட இலைகளை அகற்றவும்.",
      te: "చిన్న, ముదురు, నీటితో తడిసిన మచ్చలు బాక్టీరియా సంక్రమణను సూచిస్తాయి. తడి మొక్కలపై పని చేయడం మానుకోండి, సోకిన ఆకులను తొలగించండి."
    }
  },
  chlorosis: {
    name: "Nutrient stress (early chlorosis)", tone: "warning", confidenceBase: 68,
    text: {
      en: "Even yellowing between leaf veins suggests a nutrient deficiency rather than disease. Consider a balanced NPK or micronutrient feed.",
      hi: "पत्ती की नसों के बीच समान पीलापन रोग के बजाय पोषक तत्वों की कमी का संकेत देता है। संतुलित एनपीके या सूक्ष्म पोषक तत्व दें।",
      ta: "இலை நரம்புகளுக்கு இடையே சீரான மஞ்சள் நிறம் நோய் அல்ல, ஊட்டச்சத்து குறைபாட்டைக் குறிக்கிறது. சமச்சீர் NPK உரம் கொடுக்கவும்.",
      te: "ఆకు సిరల మధ్య సమానంగా పసుపు రంగు వ్యాధి కాకుండా పోషకాహార లోపాన్ని సూచిస్తుంది. సమతుల్య NPK ఎరువు వేయండి."
    }
  }
};

const LANG_LABEL = { en: "English", hi: "हिंदी", ta: "தமிழ்", te: "తెలుగు" };
const LANG_VOICE = { en: "en-IN", hi: "hi-IN", ta: "ta-IN", te: "te-IN" };

// Demo data — sample outbreak map markers (not a live feed)
const SAMPLE_OUTBREAKS = [
  { lat: 30.9, lng: 75.8, name: "Ludhiana, Punjab", crop: "Cotton", d: "blight", n: 34 },
  { lat: 19.1, lng: 74.7, name: "Ahmednagar, Maharashtra", crop: "Tomato", d: "mildew", n: 21 },
  { lat: 11.0, lng: 77.0, name: "Coimbatore, Tamil Nadu", crop: "Paddy", d: "spot", n: 18 },
  { lat: 22.9, lng: 88.4, name: "Nadia, West Bengal", crop: "Jute", d: "blight", n: 27 },
  { lat: 26.8, lng: 80.9, name: "Lucknow, Uttar Pradesh", crop: "Wheat", d: "healthy", n: 0 },
  { lat: 15.3, lng: 75.7, name: "Belagavi, Karnataka", crop: "Groundnut", d: "mildew", n: 15 }
];

// Demo data — sample "nearby alerts" a farmer might see (simulated community reports)
const SAMPLE_ALERTS = [
  {
    disease: "blight",
    title: "Early blight reported 4.2 km from you",
    detail: "6 farmers in your block reported Early Blight on cotton in the last 3 days. Consider a preventive copper spray before symptoms appear.",
    when: "2 hours ago · Ludhiana block · demo data"
  },
  {
    disease: "mildew",
    title: "Powdery mildew cluster forming nearby",
    detail: "3 tomato farms within 6 km reported powdery mildew this week. Improve spacing and airflow as a precaution.",
    when: "Yesterday · Ahmednagar block · demo data"
  },
  {
    disease: "spot",
    title: "Bacterial leaf spot rising in paddy fields",
    detail: "Krishi Vigyan Kendra, Coimbatore has flagged a local rise in bacterial leaf spot on paddy. Avoid field work right after rain.",
    when: "2 days ago · Coimbatore block · demo data"
  }
];

require('dotenv').config({ path: '.env' });

const key = process.env.GEMINI_API_KEY;
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;

console.log("🔍 Checking available models for your API Key...");

fetch(url)
  .then(res => res.json())
  .then(data => {
    if (data.error) {
      console.error("❌ API ERROR:", data.error.message);
    } else if (data.models) {
      console.log("\n✅ AVAILABLE MODELS:");
      data.models.forEach(m => {
        // Only show models that support 'generateContent'
        if (m.supportedGenerationMethods.includes("generateContent")) {
            console.log(`   - ${m.name.replace("models/", "")}`);
        }
      });
    } else {
      console.log("⚠️ No models found. Response:", data);
    }
  })
  .catch(err => console.error("❌ NETWORK ERROR:", err));
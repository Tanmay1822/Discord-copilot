require('dotenv').config();

async function fetchModels() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
      console.error("No API Key found!");
      return;
  }
  
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;
  
  try {
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.models) {
          console.log("Available Models:");
          data.models.forEach(m => {
              if (m.supportedGenerationMethods && m.supportedGenerationMethods.includes("generateContent")) {
                  console.log(`- ${m.name}`);
              }
          });
      } else {
          console.log("No models found or error structure:", data);
      }
  } catch (e) {
      console.error("Fetch error:", e);
  }
}

fetchModels();

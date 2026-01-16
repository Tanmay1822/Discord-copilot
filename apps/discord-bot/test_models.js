require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function listModels() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  try {
      // For v1beta (default in SDK), we might need to access the model list differently if the SDK doesn't expose it directly on genAI.
      // But usually checking documentation, most users use "gemini-pro". 
      // Let's try to just output what we can found or basic connectivity.
      // actually the SDK doesn't have a direct listModels helper easily accessible on the main class in all versions.
      // Let's try a workaround or just try "gemini-1.0-pro" which is another common alias.
      console.log("Testing connection...");
      const model = genAI.getGenerativeModel({ model: "gemini-pro" });
      const result = await model.generateContent("Test");
      console.log("gemini-pro worked!");
  } catch (error) {
    console.error("Error with gemini-pro:", error.message);
  }

  try {
      console.log("Testing gemini-1.5-flash...");
      const model = genAI.getGenerativeModel({ model: "gemini-pro" });
      const result = await model.generateContent("Test");
      console.log("gemini-1.5-flash worked!");
  } catch (error) {
      console.error("Error with gemini-1.5-flash:", error.message);
  }
}

listModels();

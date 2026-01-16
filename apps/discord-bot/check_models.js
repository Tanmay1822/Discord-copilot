const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config({ path: '.env' });

async function listModels() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    console.log("Testing connection...");
    // Just list available models
    // Note: The SDK doesn't always have a direct list method exposed easily in all versions,
    // so we will try the most standard stable model first.
    
    console.log("----------- TRYING GEMINI 1.5 FLASH -----------");
    const result = await model.generateContent("Hello");
    console.log("SUCCESS! The model name is: gemini-1.5-flash");
    console.log("Response:", result.response.text());
  } catch (error) {
    console.log("\nERROR DETAILS:");
    console.log(error.message);
  }
}

listModels();
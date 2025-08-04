import { GoogleGenAI } from "@google/genai";
import readlineSync from "readline-sync";
import {GOOGLE_GENAI_APIKEY} from './config/index.js'

//creating instance of AI
const ai = new GoogleGenAI({
  apiKey: GOOGLE_GENAI_APIKEY,
});

////for tracking history - for previous conversations
const History = [];

async function ChatWithAI(userQuestion) {
  History.push({
    role: "user",
    parts: [{ text: userQuestion }],
  });

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: History,
  });

  History.push({
    role: "model",
    parts: [{ text: response.text }],
  });

  console.log(response.text);
}

async function main() {
  const userQuestion = await readlineSync.question("Ask me question ----> ");
  await ChatWithAI(userQuestion);
  main();
}

await main();

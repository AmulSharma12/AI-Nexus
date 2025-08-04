import { GoogleGenAI } from "@google/genai";
import readlineSync from "readline-sync";
import {GOOGLE_GENAI_APIKEY} from './config/index.js'
//creating instance of GoogleGenAI
const ai = new GoogleGenAI({
  apiKey: GOOGLE_GENAI_APIKEY,
});

const chat = ai.chats.create({
  model: "gemini-2.5-flash",
  history: [],
});

async function main() {
  const userQuestion = await readlineSync.question("Ask me question ----> ");
  const response = await chat.sendMessage({
    message: userQuestion,
  });
  console.log("Chat gpt -----> ",response.text);
  main();
}

main();

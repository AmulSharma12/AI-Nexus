import { GoogleGenAI } from "@google/genai";
import readlineSync from "readline-sync";

//creating instance of GoogleGenAI
const ai = new GoogleGenAI({
  apiKey: "AIzaSyBL7xm4j0-wEUNQT1os7Tudd8jFctWcneg",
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

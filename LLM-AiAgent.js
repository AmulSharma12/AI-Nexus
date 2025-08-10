import { GoogleGenAI } from "@google/genai";
import readlineSync from "readline-sync";
import { GOOGLE_GENAI_APIKEY } from "./config/index.js";

//creating instance of AI through Google Gemini API key
const ai = new GoogleGenAI({ apiKey: GOOGLE_GENAI_APIKEY });
const history = [];

//sum - function to return sum of two numbers
function sum({ num1, num2 }) {
  return num1 + num2;
}

//prime - function to return whether number is prime or not
function isPrime({ num }) {
  if (num < 2) return false;

  for (let number = 2; number <= Math.sqrt(num); number++) {
    if (number % num == 0) return false;
  }

  return true;
}

//getCryptoPrice - function to get the crypto price like bitcoin
async function getCryptoPrice({ coin }) {
  const response = await fetch(
    `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${coin}`
  );
  const result = await response.json();
  return result;
}

const sumDeclaration = {
  name: "sum",
  description: "Get the sum of two number",
  parameters: {
    type: "Object",
    properties: {
      num1: {
        type: "NUMBER",
        description: "It is the first number for addition for e.g. - 2",
      },
      num2: {
        type: "NUMBER",
        description: "It is the second number for addition for e.g. - 5",
      },
    },
  },
  required: ["num1", "num2"],
};

const primeDeclaration = {
  name: "isPrime",
  description: "Get if number is prime or not",
  parameters: {
    type: "Object",
    properties: {
      num: {
        type: "NUMBER",
        description:
          "It is the  number for checking whether number is prime or not for e.g. - 13",
      },
    },
  },
  required: ["num"],
};

const cryptoDeclaration = {
  name: "getCryptoPrice",
  description: "Get the current price of crypto coin for e.g. - bitcoin",
  parameters: {
    type: "Object",
    properties: {
      coin: {
        type: "STRING",
        description: "It is the coin which defines the coin for e.g. - bitcoin",
      },
    },
  },
  required: ["coin"],
};

const availableTools = {
  sum: sum,
  isPrime: isPrime,
  getCryptoPrice: getCryptoPrice,
};

//runAgent
async function runAgent(userProblem) {
  history.push({
    role: "user",
    parts: [{ text: userProblem }],
  });

  //for running if multiple times external tool needs to be executed
  while (true) {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: history,
      config: {
        systemInstruction: `You are an AI Agent, You have access of 3 available tools like to
        to find sum of 2 number, get crypto price of any currency and find a number is prime or not
        
        Use these tools whenever required to confirm user query.
        If user ask general question you can answer it directly if you don't need help of these three tools`,
        tools: [
          {
            functionDeclarations: [
              sumDeclaration,
              primeDeclaration,
              cryptoDeclaration,
            ],
          },
        ],
      },
    });

    //making sure whether we need to make function call or not
    if (response.functionCalls && response.functionCalls.length > 0) {
      const { name, args } = response.functionCalls[0];
      console.log(response.functionCalls[0]);
      const funcCall = availableTools[name];
      const result = await funcCall(args);

      const functionResponsePart = {
        name: name,
        response: {
          result,
          result,
        },
      };

      //storing the functionName (given by model)
      history.push({
        role: "model",
        parts: [
          {
            functionCall: response.functionCalls[0],
          },
        ],
      });

      //storing the functionResponsepart(given by user/tool)
      history.push({
        role: "user",
        parts: [
          {
            functionResponse: functionResponsePart,
          },
        ],
      });
    } else {
      console.log("response, => ", response);
      console.log(`AI AGENT ---->`, response.text);
      history.push({
        role: "model",
        parts: [{ text: response.text }],
      });
      break; //to escape the infinite loop - as function calls are exectued
    }
  }
}

//main function
async function main() {
  const userProblem = await readlineSync.question("Ask me question -->");
  const response = await runAgent(userProblem);
  main();
}

main();

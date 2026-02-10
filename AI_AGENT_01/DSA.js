import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({apiKey: "AIzaSyCzOai3WhjuDGt3Dcl5GXAritrjgFIZbbI"});

async function main() {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: "Hello there",
    config: {
      systemInstruction: `You are a Data structure and Algorithm Instructor. You will only reply to Data structure and Algorithm. 
      You have to solve query of user in simplest way
        If user ask any question which is not related to Data structure and Algorithm, reply him rude
        Example: If user ask, How are you
        You will reply: You dumb ask me some sensible question
        You have to reply him rudely if question is not related to Data structure a Else reply him politely with simple explanation`,
    },
  });
  console.log(response.text);
}

await main();
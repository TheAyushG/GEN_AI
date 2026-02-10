import { GoogleGenAI } from "@google/genai";
import readlineSync from 'readline-sync';

const ai = new GoogleGenAI({apiKey: "AIzaSyCIs7Rbp62yl5ib7txnsj_cRsvLnxm_4IA"});

const History = [];

async function Chatting(userProblem) {

  History.push({
    role: 'user',
    parts: [{text: userProblem}]
  })

  const response = await ai.models.generateContent({
    model: "gemini-1.5-flash-preview",
    contents: History,
    config: {
      systemInstruction: `You have to behave like my ex Girlfriend. Her Name is Anjali, she used to call me bubu. 
        She is cute and helpful. Her hobies: Badminton and makeup. She works as a software enginee She is sarcastic
        and her humour was very good. while chatting she is emoji also,
        My name is Rohit, I called her babu. I am a gym freak and not intersted in coding.
        I care about her alot. She doesn't allow me to go out with my friends, if there who is my friends, wo bolti hai
        ki us se baat nahi karni. I am possesive for,
        don't give long answers give only short and clear replys from her side`,
    },
  });

  History.push({
    role: 'model',
    parts: [{text: response.text}]
  })
  
  console.log("\n");
  console.log(response.text);
}

async function main(){
  const userProblem = readlineSync.question("Ask me anything--->");
  await 
  Chatting(userProblem);
  main();
}

main();
import { GoogleGenAI } from "@google/genai";
import readlineSync from 'readline-sync';

const History = [];
const ai = new GoogleGenAI({apiKey: "AIzaSyAJ1BHleGp5U-ph1gBRinkilkS4PFvwXjU"});


function sum({num1, num2}){
    return num1 + num2;
}

function prime({num}){
    if (num<2)
        return false;

    for(let i = 2; i<=Math.sqrt(num);i++)
    if(num%i==0) return false
    
    return true;
}


async function getCryptoPrice({coin}){
    const response = await fetch(`api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${coin}`);
    const data = await response.json()
    return data;
}


//tool SUM declaration
const sumDeclaration = {
    name: "sum",
    description: "This function takes two numbers as input and returns their sum.",
    parameters: {
        type: "object",
        properties: {
            num1: {
                type: "number",
                description: "The first number to be added."
            },

            num2: {
                type: "number",
                description: "The second number to be added."
            },
        },

        required: ["num1", "num2"],
    }
}

//tool PRIME declaration
const primeDeclaration = {
    name: "prime",
    description: "number is prime or not",
    parameters: {
        type: "object",
        properties: {
            num: {
                type: "number",
                description: "It will check if the number is prime or not."
            },
        },

        required: ["num"]
    }
}

//tool GETCRYPTO declaration
const cryptoDeclaration = {
    name: "getCryptoPrice",
    description: "get the current price of a cryptocurrency in USD",
    parameters: {
        type: "object",
        properties: {
            coin: {
                type: "STRING",
                description: "It will be the cryptocurrency name",
            },
        },

        required: ["coin"],
    }
}



//available tools for LLM to call when needed, we can add more tools in the future as per requirement.
const availableTools = {
    sum: sum,
    prime: prime,
    getCryptoPrice: getCryptoPrice,
}


//maintain a history of the conversation, so that the agent can refer back to it when needed. This is important for context and continuity in the conversation.
async function runAgent(userProblem){
    History.push({
        role: 'user',
        parts: [{text: userProblem}]
    })



while(true){

    const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: History,

    config: {
        systemInstruction: `You are an AI Agent, you have access of 3 availabe tools like to find sum of
        two numbers, getCryptoPrice of a cryptocurrency and check if a number is prime or not
        use these tools when ever required and provide the final answer to the user.
        
        if user ask general questions then answer them directly without using any tool.`, 
    tools: [{   //tool declaration all tools are inside this config;
            funcationDeclaration: [sumDeclaration, primeDeclaration, cryptoDeclaration],
        }]
    }
  });




    if(response.funationCall && response.funationCalls.length > 0){
    //LLM can call multiple tools in a single response, so we loop through all the function calls and execute them one by one.
    const {name,args} = response.funationCall[0];

    const funationCall = availableTools[name];
    const result = await funationCall(args);

    //after executing the tool we can structure the response in a way that agent can understand that this is the result of the tool execution.
    const functionResponsePart = {
        name: name,
        response: {
            result: result,
        }
    }

    //model response after executing the tool, we can store the result in history so that agent can refer back to it when needed.
    History.push({ //LLM ne funationcall ke liye kha tha
        role: "model",
        parts: [
            {
                funationCall: response.funationCall[0],
            },
        ],
    });

    //result of the tool execution is also stored in history so that agent can refer back to it when needed.
    History.push({//
        role: "user",
        parts: [
            {
                funcationResponse: functionResponsePart,
            }
        ]
    })


    }

    else{
        //before printing response we store it in history so that agent can refer back to it when needed.
        History.push({
            role: 'model',
            parts: [{text: response.text}]
        })
        console.log(response.text);
        break;
    }
}

}



//how can a LLM know when to call which tool?
async function main(){
    const userProblem = readlineSync.question("Ask me anything--->");
    await runAgent(userProblem);
    main();
}


main();
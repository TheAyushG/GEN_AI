import { GoogleGenAI } from "@google/genai";
import readlineSync from 'readline-sync';
import { exec } from "child_process";
import { promisify } from "util";
import os from 'os'

const platform = os.platform();

const asyncExecute = promisify(exec);

const History = [];
const ai = new GoogleGenAI({ apiKey: "AIzaSyCG2ddEodZ3zSSJ3S_6eKp6XUAs_FZ0dlg" });


//  Tool create karte hai, jo kisi bhi terminal/ shell command ko execute kar sakta hai

async function executeCommand({command}) {
     
    try{
    const {stdout, stderr} = await asyncExecute(command);

    if(stderr){
        return `Error: ${stderr}`
    }

    return `Success: ${stdout} || Task executed completely`

    }
    catch(error){
      
        return `Error: ${error}`
    }
    
}



const executeCommandDeclaration = {
    name: "executeCommand",
    description:"Execute a single terminal/shell command. A command can be to create a folder, file, write on a file, edit the file or delete the file",
    parameters:{
        type:'OBJECT',
        properties:{
            command:{
                type:'STRING',
                description: 'It will be a single terminal command. Ex: "mkdir calculator"'
            },
        },
        required: ['command']   
    }

}


const availableTools = {
   executeCommand
}



async function runAgent(userProblem) {

    History.push({
        role:'user',
        parts:[{text:userProblem}]
    });

   
    while(true){
    
   const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: History,
    config: {
        systemInstruction: `You are an Website builder expert. You have to create the frontend of the website by analysing the user Input.
        You have access of tool, which can run or execute any shell or terminal command.
        
        Current user operation system is: ${platform}
        Give command to the user according to its operating system support.


        <-- What is your job -->
        1: Analyse the user query to see what type of website the want to build
        2: Give them command one by one , step by step
        3: Use available tool executeCommand

        // Now you can give them command in following below
        1: First create a folder, Ex: mkdir "calulator"
        2: Inside the folder, create index.html , Ex: touch "calculator/index.html"
        3: Then create style.css same as above
        4: Then create script.js
        5: To write code into files on Windows, use PowerShell compatible command: Use this format:

        You have to provide the terminal or shell command to user, they will directly execute it

        
        
        `,
    tools: [{
      functionDeclarations: [executeCommandDeclaration]
    }],
    },
   });


   if(response.functionCalls&&response.functionCalls.length>0){
    
    console.log(response.functionCalls[0]);
    const {name,args} = response.functionCalls[0];

    const funCall =  availableTools[name];
    const result = await funCall(args);

    const functionResponsePart = {
      name: name,
      response: {
        result: result,
      },
    };
   
    // model 
    History.push({
      role: "model",
      parts: [
        {
          functionCall: response.functionCalls[0],
        },
      ],
    });

    // result Ko history daalna

    History.push({
      role: "user",
      parts: [
        {
          functionResponse: functionResponsePart,
        },
      ],
    });
   }
   else{

    History.push({
        role:'model',
        parts:[{text:response.text}]
    })
    console.log(response.text);
    break;
   }


  }




}


async function main() {

    console.log("I am a cursor: let's create a website");
    const userProblem = readlineSync.question("Ask me anything--> ");
    await runAgent(userProblem);
    main();
}


main();








// import { GoogleGenAI } from "@google/genai";
// import readlineSync from 'readline-sync';

// import { exec } from 'node:child_process'; //It runs a terminal command from Node.js.
// import { promisify } from 'util';

// import os from 'os';

// const platform = os.platform();

// const asyncExecute = promisify(exec);

// const History = [];
// const ai = new GoogleGenAI({apiKey: "AIzaSyAJ1BHleGp5U-ph1gBRinkilkS4PFvwXjU"});

// // LLM gives command
// // exec runs OS command
// // stdout captures normal output
// // stderr captures error output
// // Function returns formatted result

// // Tool create kerte h, jo kisi command/ shell command ko execute ker sakta h, aur uska result return ker sakta h.
// async function executeCommand({command}) {
//     try{
//     const {stdout, stderr} = await asyncExecute(command); // ye bas command ko run kerta h

//     if(stderr){
//         return `Error: ${stderr}`;
//     }
    
//     return `Success: ${stdout} || Task executed successfully.`;

//     } catch (error){
//         return `Error executing command: ${error.message}`;
//     } 
// }


// //tool declaration for executeCommand tool, isme humne bataya ki ye tool kya karta h, aur iske parameters kya hote h. taki LLM ko pata chale ki ye tool kaise use karna h. LLM jab bhi is tool ko call karega, to wo is declaration ko refer karega taaki wo sahi parameters ke sath tool ko call kar sake.
// const executeCommandDeclaration = {
//     name: "executeCommand",
//     description: "Execute a shell command and return the output, A command can be create a file, folder, write somthing in a file, delete a file or folder etc.",
//     parameters: {
//         type: "object",
//         properties: {
//             command: {
//                 type: "STRING",
//                 description: `The shell command to execute, Ex. "mkdir calculator" etc.`,
//             },
//         },

//         required: ["command"],
//     }
// }


// //tool GETCRYPTO declaration
// const cryptoDeclaration = {
//     name: "getCryptoPrice",
//     description: "get the current price of a cryptocurrency in USD",
//     parameters: {
//         type: "object",
//         properties: {
//             coin: {
//                 type: "STRING",
//                 description: "It will be the cryptocurrency name",
//             },
//         },

//         required: ["coin"],
//     }
// }


// //available tools for LLM to call when needed, we can add more tools in the future as per requirement.
// const availableTools = {
//     executeCommand,
// }


// //maintain a history of the conversation, so that the agent can refer back to it when needed. This is important for context and continuity in the conversation.
// async function runAgent(userProblem){
//     History.push({
//         role: 'user',
//         parts: [{text: userProblem}]
//     })



// while(true){

//     const response = await ai.models.generateContent({
//     model: "gemini-1.5-flash",
//     contents: History,

//     config: {
//         systemInstruction: `You are a website builder expert. you have to create the frontend of a website
//         you have access to a tool, whihc can run or execute any shell or terminal command , so you can use 
//         this tool to create files.

//         current user operating system is: ${platform}
//         Give command to the user according to its operating system support.
        
//         <-- what is your -->
//         1: Analyze the user query to see what type of website they want to create
//         2: Give the command one by one, step by step
//         3: Use available tool executeCommand
        
//         //Now you can give the command in following below
//         1: first create a folder, Ex: mkdir "calculator"
//         2: Inside the folder, create Index.html, Ex: touch "calculator/index.html"
//         3: Then create style.css same as above
//         4: Then create script.js
//         5: Than write the code in html file
        
//         You have to provide the command to user, they will direactly execute it`, 
//     tools: [{   //tool declaration all tools are inside this config;
//             functionDeclarations: [executeCommandDeclaration],
//         }]
//     }
//   });





//     if(response.functionCalls && response.functionCalls.length > 0){
//     //LLM can call multiple tools in a single response, so we loop through all the function calls and execute them one by one.
//     const {name,args} = response.functionCalls[0];

//     const functionCall = availableTools[name];
//     const result = await functionCall(args);

//     //after executing the tool we can structure the response in a way that agent can understand that this is the result of the tool execution.
//     const functionResponsePart = {
//         name: name,
//         response: {
//             result: result,
//         }
//     }

//     //model response after executing the tool, we can store the result in history so that agent can refer back to it when needed.
//     History.push({ //LLM ne funationcall ke liye kha tha
//         role: "model",
//         parts: [
//             {
//                 functionCall: response.functionCalls[0],
//             },
//         ],
//     });

//     //result of the tool execution is also stored in history so that agent can refer back to it when needed.
//     History.push({//
//         role: "user",
//         parts: [
//             {
//                 functionResponse: functionResponsePart,
//             }
//         ]
//     })


//     }

//     else{
//         //before printing response we store it in history so that agent can refer back to it when needed.
//         History.push({
//             role: 'model',
//             parts: [{text: response.text}]
//         })
//         console.log(response.text);
//         break;
//     }
// }

// }



// //how can a LLM know when to call which tool?
// async function main(){

//     console.log("I am a cursor: let's create a website ")
//     const userProblem = readlineSync.question("Ask me anything--->");
//     await runAgent(userProblem);
//     main();
// }


// main();
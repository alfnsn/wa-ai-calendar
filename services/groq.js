const Groq = require("groq-sdk")
require("dotenv").config()

const groq = new Groq({
 apiKey: process.env.GROQ_API_KEY
})

async function askAI(prompt){

 try{

  const completion = await groq.chat.completions.create({
   model: "llama-3.3-70b-versatile",
   temperature: 0,
   messages: [
    {
     role: "user",
     content: prompt
    }
   ]
  })

  return completion.choices[0].message.content

 }catch(err){

  console.error("Groq API error:", err.message)
  return JSON.stringify({
   tool: "chat",
   response: "AI sedang bermasalah."
  })

 }

}

module.exports = askAI
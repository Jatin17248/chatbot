import { NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
});

export async function POST(request: Request) {
  const body = await request.json();
  const { message } = await body;

  console.log("message is: ", message);

  try {
    const stream = await openai.chat.completions.create({
      model: "gemini-2.5-flash",
      messages: [{ role: "user", content: message }],
      stream: true,
    });


    const encoder = new TextEncoder();
    const readable = new ReadableStream({
        async start(controller) {
            for await(const chunk of stream){
                const content = chunk.choices[0]?.delta?.content || "";
                if(content){
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({content})}\n\n`));
                }
            }
            controller.close();
        }
    })

    return new Response(readable, {
        headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            "Connection": "keep-alive"
        }
    })
    
 
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      {
        message: error,
      },
      { status: 500 }
    );
  }
}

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
    const response = await openai.chat.completions.create({
      model: "gemini-2.5-flash",
      messages: [
        { role: "system", content: "You are a helpful assistant." },
        {
          role: "user",
          content: `try to answer in concise way: Q: ${message}`,
        },
      ],
    });

    console.log(response.choices[0].message);

    return NextResponse.json(
      {
        message: response.choices[0].message,
      },
      { status: 200 }
    );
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

import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

export async function POST(request: Request) {
  const body = await request.json();
  const { message } = await body;
 
  console.log("message is: ", message);
  console.log("body is: ", body);

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `try to answer in concise way: Q: ${message}`,
    });
    console.log(response.text);

    return NextResponse.json(
      {
        message: response.text,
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

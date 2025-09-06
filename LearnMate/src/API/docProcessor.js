import fs from "fs";
import pdfParse from "pdf-parse";
import mammoth from "mammoth";
import { GoogleGenerativeAI } from "@google/generative-ai";

// 🔑 API key should be set in env (better than hardcoding)
const API_KEY = process.env.GEMINI_API_KEY || "YOUR_API_KEY_HERE";

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// 📄 Read PDF
export async function readPDF(filePath) {
  const dataBuffer = fs.readFileSync(filePath);
  const data = await pdfParse(dataBuffer);
  return data.text;
}

// 📄 Read DOCX
export async function readDocx(filePath) {
  const result = await mammoth.extractRawText({ path: filePath });
  return result.value;
}

// ✨ Summarize + key points with Gemini
export async function summarizeText(text) {
  const prompt = `
  You are an assistant that summarizes documents.
  Summarize the following text into key points and a short summary.
  Also extract some valuable insights if available.

  Text:
  ${text}
  `;

  const result = await model.generateContent(prompt);
  return result.response.text();
}

// 🚀 Main function (process a file)
export async function processDocument(filePath) {
  let text;

  if (filePath.endsWith(".pdf")) {
    text = await readPDF(filePath);
  } else if (filePath.endsWith(".docx")) {
    text = await readDocx(filePath);
  } else {
    throw new Error("Unsupported file format (only PDF/DOCX)");
  }

  return await summarizeText(text);
}

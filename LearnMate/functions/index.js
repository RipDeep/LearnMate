const functions = require("firebase-functions");
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Store your API key in Firebase config (not hardcoded!)
const genAI = new GoogleGenerativeAI(functions.config().gemini.key);

exports.summarizePdf = functions.https.onRequest(async (req, res) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const { pdfBase64 } = req.body;

    const result = await model.generateContent([
      { inlineData: { data: pdfBase64, mimeType: "application/pdf" } },
      "Summarize key points of this PDF and generate 5 multiple-choice quiz questions with answers in JSON format."
    ]);

    res.json({ output: result.response.text() });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error processing PDF");
  }
});

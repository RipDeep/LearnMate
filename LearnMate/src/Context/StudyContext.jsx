import React, { createContext, useContext, useState, useRef } from "react";
import { Star, TrendingUp, Target, BookOpen } from "lucide-react";
import {
  uploadFileAPI,
  summarizeAPI,
  generateFlashcardsAPI,
  generateQuizAPI,
} from "../API/api";
import { GoogleGenerativeAI } from "@google/generative-ai";
import * as pdfjsLib from "pdfjs-dist";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker?url";
import { useFirebase } from "./Firebase";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;
// Create context
const StudyContext = createContext();

// Provider component
export const StudyProvider = ({ children }) => {
  const firebase = useFirebase();
  // console.log(firebase.decreaseDailyLimit);

  // --- States ---
  const [uploadedFile, setUploadedFile] = useState(null);
  const [extractedText, setExtractedText] = useState("");
  const [contents, setContents] = useState("");
  const [summary, setSummary] = useState("");
  const [flashcards, setFlashcards] = useState([]);
  const [currentFlashcard, setCurrentFlashcard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [activeTab, setActiveTab] = useState("upload");
  const [isLoading, setIsLoading] = useState(false);
  const [expandedSections, setExpandedSections] = useState(
    new Set(["keyPoints", "mainTopics"])
  );
  const [userAnswers, setUserAnswers] = useState([]);
  const [processingStage, setProcessingStage] = useState("");
  const fileInputRef = useRef(null);

  const apiKeys = [
    import.meta.env.VITE_GEMINI_API_KEY,
    import.meta.env.VITE_GEMINI_API_KEY2,
    import.meta.env.VITE_GEMINI_API_KEY3,
    import.meta.env.VITE_GEMINI_API_KEY4,
    import.meta.env.VITE_GEMINI_API_KEY5,
    import.meta.env.VITE_GEMINI_API_KEY6,
    import.meta.env.VITE_GEMINI_API_KEY7,
    import.meta.env.VITE_GEMINI_API_KEY8,
    import.meta.env.VITE_GEMINI_API_KEY9,
    import.meta.env.VITE_GEMINI_API_KEY10,
    // ... add more if you have
  ];

  let currentKeyIndex = 0;

  // ✅ Always get a working model
  function getModel() {
    const key = apiKeys[currentKeyIndex];
    const genAI = new GoogleGenerativeAI(key);
    return genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  }

  // ✅ Extract PDF text
  async function extractTextFromPDF(file) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    let textContent = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const text = await page.getTextContent();
      text.items.forEach((item) => {
        textContent += item.str + " ";
      });
    }
    return textContent;
  }

  // ✅ Process PDF with automatic key retry
  async function processPDF(file) {
    const text = await extractTextFromPDF(file);

    const prompt = `
        You are an AI assistant that processes study materials. 
The user will provide text extracted from a PDF.

### TASK:
Analyze the content and respond strictly in **valid JSON** with the following structure:

{
  "summary": {
    "overview": "Short overview of the text, include word count",
    "keyPoints": ["Point 1", "Point 2", "..."],
    "mainTopics": ["Topic 1", "Topic 2", "..."],
    "readingTime": <approx minutes, words/200 rounded up>,
    "complexity": "Beginner | Intermediate | Advanced"
  },
  "flashcards": [
    { "question": "Question 1", "answer": "Answer 1" },
    { "question": "Question 2", "answer": "Answer 2" }
    // Aim for ~10 flashcards if content is large,
    // otherwise at least 4–5 meaningful ones
  ],
  "quiz": [
    {
      "question": "MCQ question",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct": 1  // index of correct option
    }
    // Aim for 12 flashcards if content is large,
    // otherwise at least 4–5 quiz questions strictly amaintain this
      ]
}

### IMPORTANT:
- Do NOT include extra text or explanations outside the JSON.
- Ensure the JSON is syntactically valid and can be parsed directly.
always return JSON format file strictly 

### INPUT TEXT:
${text}
  `;

    let attempts = 0;
    while (attempts < apiKeys.length) {
      try {
        const model = getModel();
        const result = await model.generateContent(prompt);

        return result.response.text(); // ✅ success
      } catch (err) {
        console.warn(
          `API key failed: ${apiKeys[currentKeyIndex]}`,
          err.message
        );
        currentKeyIndex = (currentKeyIndex + 1) % apiKeys.length;
        attempts++;
      }
    }

    throw new Error("❌ All Gemini API keys failed.");
  }

  const [parsed, setParsed] = useState("");

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadedFile(file.name);

    setIsLoading(true);
    setProcessingStage("Processing PDF...");

    try {
      const result = await processPDF(file);
      if (firebase.user?.uid) {
        const newLimit = await firebase.decreaseDailyLimit(firebase.user.uid);
      }
      let cleanResult = result.trim();
      cleanResult = cleanResult.replace(/```[\s\S]*?```/g, (match) => {
        return match.replace(/```json|```/g, "").trim();
      });

      if (cleanResult.startsWith("```")) {
        cleanResult = cleanResult.replace(/```/g, "").trim();
      }

      try {
        setParsed(JSON.parse(cleanResult));
      } catch (err) {
        console.error("Invalid JSON from Gemini:", result);
        alert("AI returned invalid data. Try again.");
        return;
      }

      setExtractedText(result);
      setActiveTab("content");
    } catch (err) {
      console.error("PDF processing failed:", err);
      alert("Failed to process PDF.");
    } finally {
      setIsLoading(false);
      setProcessingStage("");
    }
  };

  //   const handleSummarize = () => {
  //     if (!extractedText) return;
  //     setIsLoading(true);
  //     setTimeout(() => {
  //       setSummary(generateSummary(extractedText));
  //       setIsLoading(false);
  //       setActiveTab('summary');
  //       setExpandedSections(new Set(['keyPoints', 'mainTopics']));
  //     }, 2000);
  //   };

  const handleSummarize = async () => {
    if (!parsed) return;
    setSummary(parsed.summary || {});
    setActiveTab("summary");
  };

  const handleGenerateFlashcards = () => {
    if (!parsed) return;
    setSummary(parsed.summary || {});
    setFlashcards(parsed.flashcards || []);
    setCurrentFlashcard(0);
    setIsFlipped(false);
    setActiveTab("flashcards");
  };

  const handleGenerateQuiz = () => {
    if (!parsed) return;
    setSummary(parsed.summary || {});
    setFlashcards(parsed.flashcards || []);
    setQuizQuestions(parsed.quiz || []);
    setCurrentQuestion(0);
    setScore(0);
    setQuizCompleted(false);
    setActiveTab("quiz");
  };

  const flipCard = () => setIsFlipped(!isFlipped);
  const nextCard = () => {
    if (currentFlashcard < flashcards.length - 1) {
      setCurrentFlashcard(currentFlashcard + 1);
      setIsFlipped(false);
    }
  };
  const prevCard = () => {
    if (currentFlashcard > 0) {
      setCurrentFlashcard(currentFlashcard - 1);
      setIsFlipped(false);
    }
  };

  const handleAnswerSelect = (answerIndex) => {
    if (showFeedback) return;
    setSelectedAnswer(answerIndex);
    setShowFeedback(true);

    const isCorrect = answerIndex === quizQuestions[currentQuestion].correct;
    if (isCorrect) setScore(score + 1);

    setUserAnswers([
      ...userAnswers,
      {
        question: currentQuestion,
        selected: answerIndex,
        correct: quizQuestions[currentQuestion].correct,
        isCorrect,
      },
    ]);
  };

  const nextQuestion = () => {
    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer("");
      setShowFeedback(false);
    } else setQuizCompleted(true);
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setScore(0);
    setQuizCompleted(false);
    setShowFeedback(false);
    setSelectedAnswer("");
    setUserAnswers([]);
  };

  const toggleSection = (section) => {
    const newExpanded = new Set(expandedSections);
    newExpanded.has(section)
      ? newExpanded.delete(section)
      : newExpanded.add(section);
    setExpandedSections(newExpanded);
  };

  const getPerformanceLevel = (percentage) => {
    if (percentage >= 90)
      return { level: "Excellent", color: "text-green-600", icon: Star };
    if (percentage >= 80)
      return { level: "Very Good", color: "text-blue-600", icon: TrendingUp };
    if (percentage >= 70)
      return { level: "Good", color: "text-yellow-600", icon: Target };
    if (percentage >= 60)
      return { level: "Fair", color: "text-orange-600", icon: BookOpen };
    return {
      level: "Needs Improvement",
      color: "text-red-600",
      icon: BookOpen,
    };
  };

  return (
    <StudyContext.Provider
      value={{
        uploadedFile,
        extractedText,
        summary,
        flashcards,
        currentFlashcard,
        isFlipped,
        quizQuestions,
        currentQuestion,
        selectedAnswer,
        showFeedback,
        score,
        quizCompleted,
        activeTab,
        isLoading,
        expandedSections,
        userAnswers,
        processingStage,
        fileInputRef,
        handleFileUpload,
        handleSummarize,
        handleGenerateFlashcards,
        handleGenerateQuiz,
        flipCard,
        nextCard,
        prevCard,
        handleAnswerSelect,
        nextQuestion,
        resetQuiz,
        toggleSection,
        getPerformanceLevel,
        setActiveTab,
        contents,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
};

// Custom hook for consuming the context
export const useStudy = () => useContext(StudyContext);

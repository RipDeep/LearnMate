import React, { useState, useRef, useEffect } from "react";

import {
  Upload,
  FileText,
  Brain,
  CreditCard,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  CheckCircle,
  XCircle,
  Download,
  ArrowRight,
  ArrowLeft,
  Zap,
  Target,
  BookOpen,
  Star,
  TrendingUp,
} from "lucide-react";
import Navbar from "../Components/Navbar";
import { useStudy } from "../Context/StudyContext";
import "../Style/StudyPageStyle.css";
import { useFirebase } from "../Context/Firebase";
import { useNavigate } from "react-router-dom";

const StudyPage = () => {
  const firebase = useFirebase();
  const navigate = useNavigate();
  const [refillLimit, setRefillLimit] = useState(0);
  const [refillError, setRefillError] = useState(false);
  const {
    uploadedFile,
    activeTab,
    setActiveTab,
    extractedText,
    summary,
    flashcards,
    currentFlashcard,
    setCurrentFlashcard,
    isFlipped,
    setIsFlipped,
    quizQuestions,
    currentQuestion,
    score,
    showFeedback,
    selectedAnswer,
    userAnswers,
    quizCompleted,
    isLoading,
    processingStage,
    expandedSections,
    toggleSection,
    handleFileUpload,
    handleSummarize,
    handleGenerateFlashcards,
    handleGenerateQuiz,
    flipCard,
    nextCard,
    prevCard,
    nextQuestion,
    handleAnswerSelect,
    resetQuiz,
    getPerformanceLevel,
  } = useStudy();

  useEffect(() => {
    if (!firebase.user) return;
    const run = async () => {
      try {
        let r = await firebase.getUserDetails();
        if (r) {
          // <-- check if user details exist
          setRefillLimit(r.freeLimit);
        } else {
          setRefillLimit(0); // or some default
        }
      } catch (err) {
        console.log(err);
      }
    };

    run();
  }, [firebase, uploadedFile, activeTab]);

  const fileInputRef = useRef(null);
  useEffect(() => {
    if (refillError) {
      const timer = setTimeout(() => setRefillError(false), 2000);
      return () => clearTimeout(timer); // cleanup if component unmounts
    }
  }, [refillError]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Navbar />
      <div className="container mx-auto px-4 pb-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex flex-row flex-wrap items-center justify-center mt-6 gap-6">
            <div className="flex items-center text-gray-700">
              <Zap className="mr-2 text-blue-500" size={20} />
              <span>AI-Powered</span>
            </div>
            <div className="flex items-center text-gray-700">
              <Target className="mr-2 text-green-500" size={20} />
              <span>Personalized Learning</span>
            </div>
            <div className="flex items-center text-gray-700">
              <BookOpen className="mr-2 text-purple-500" size={20} />
              <span>Interactive Content</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center my-4">
          <h1 className="text-sm md:text-lg font-semibold text-gray-900 bg-[#EEFBF2] px-4 md:px-6 py-2 md:py-3 rounded-lg shadow-md">
            Your daily free limit:{" "}
            <span className="text-blue-600">{refillLimit}</span>
          </h1>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap justify-center mb-8 bg-white rounded-2xl shadow-xl p-3">
          {[
            { id: "upload", label: "📂 Upload", icon: Upload },
            { id: "content", label: "📄 Content", icon: FileText },
            { id: "summary", label: "📝 Summary", icon: Brain },
            { id: "flashcards", label: "🎴 Flashcards", icon: CreditCard },
            { id: "quiz", label: "❓ Quiz", icon: HelpCircle },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`group relative flex items-center px-4 md:px-6 py-2 md:py-3 mx-1 my-1 rounded-xl transition-all duration-200 whitespace-nowrap ${
                activeTab === id
                  ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg transform scale-105"
                  : "text-gray-500 hover:bg-gray-100 hover:shadow-md"
              }`}
            >
              <Icon size={20} className="mr-2" />
              <span className="font-medium">{label}</span>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Upload Tab */}
          {activeTab === "upload" && (
            <div className="p-4 md:p-8">
              <div className="text-center">
                {/* Header Section */}
                <div className="mb-12">
                  <div className="inline-flex items-center justify-center w-20 h-20 md:w-24 md:h-24 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-6 mx-auto">
                    <Upload size={32} md={48} className="text-white" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">
                    Upload Your Content
                  </h2>
                  <p className="text-base md:text-lg text-gray-500 max-w-xs md:max-w-md mx-auto">
                    Support for PDF files up to 10MB
                  </p>
                </div>

                {/* Upload Box */}
                <div
                  onClick={() => {
                    if (refillLimit <= 0) {
                      setRefillError(true);
                      setTimeout(() => {
                        navigate("/subscription")
                      }, 1000);
                      return;
                    }
                    fileInputRef.current?.click();
                  }}
                  className="relative border-2 border-dashed border-blue-300 rounded-2xl p-8 md:p-16 cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all duration-300 group"
                >
                  <div className="text-gray-600">
                    {isLoading ? (
                      <div className="flex flex-col items-center justify-center">
                        <div className="flex items-center mb-4">
                          <div className="animate-spin rounded-full h-10 w-10 md:h-12 md:w-12 border-b-2 border-blue-500 mr-4"></div>
                          <div>
                            <p className="text-base md:text-lg font-medium">
                              Processing your file...
                            </p>
                            {processingStage && (
                              <p className="text-sm md:text-base text-blue-600 mt-1">
                                {processingStage}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : uploadedFile ? (
                      <div className="transform group-hover:scale-105 transition-transform">
                        <CheckCircle
                          size={48}
                          md={64}
                          className="mx-auto text-green-500 mb-4"
                        />
                        <p className="text-lg md:text-xl font-bold text-green-600 mb-2">
                          {uploadedFile.name}
                        </p>
                        <p className="text-gray-500">
                          File uploaded successfully
                        </p>
                        <p className="text-sm md:text-base text-gray-400 mt-2">
                          Click to upload a different file
                        </p>
                      </div>
                    ) : (
                      <div className="transform group-hover:scale-105 transition-transform">
                        <div className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                          <Upload size={24} md={32} className="text-blue-500" />
                        </div>
                        <p className="text-lg md:text-xl font-bold text-gray-700 mb-2">
                          Drop files here or click to browse
                        </p>
                        <p className="text-sm md:text-base text-gray-500 mb-4">
                          PDF file accepted
                        </p>
                        <div className="flex flex-wrap items-center justify-center space-x-2 md:space-x-4 text-xs md:text-sm text-gray-400">
                          <span>📄 Documents</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt,.csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                {/* File Format Info */}
                <div className="mt-6 md:mt-8  gap-4 mx-auto">
                  {[{ ext: "PDF", desc: "Portable documents", icon: "📄" }].map(
                    ({ ext, desc, icon }) => (
                      <div
                        key={ext}
                        className="bg-gray-50 rounded-lg p-4 text-center"
                      >
                        <div className="text-2xl mb-2">{icon}</div>
                        <div className="font-medium text-gray-400">{ext}</div>
                        <div className="text-sm md:text-base text-gray-700">
                          {desc}
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Content Tab */}
          {activeTab === "content" && (
            <div className="p-4 md:p-8">
              <div className="flex flex-col md:flex-col">
                {/* Header */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4 md:gap-0">
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
                    📄 Extracted Content
                  </h2>
                  {uploadedFile && (
                    <div className="bg-blue-50 rounded-lg px-3 py-1 md:px-4 md:py-2">
                      <span className="text-blue-600 font-medium">
                        Source: {uploadedFile.name}
                      </span>
                    </div>
                  )}
                </div>

                {extractedText ? (
                  <div>
                    {/* Content Statistics */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                      <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4 text-center">
                        <div className="text-xl md:text-2xl font-bold text-blue-600">
                          {extractedText.split(" ").length}
                        </div>
                        <div className="text-blue-800 text-sm md:text-base">
                          Words
                        </div>
                      </div>
                      <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-4 text-center">
                        <div className="text-xl md:text-2xl font-bold text-green-600">
                          {extractedText.split(".").length}
                        </div>
                        <div className="text-green-800 text-sm md:text-base">
                          Sentences
                        </div>
                      </div>
                      <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg p-4 text-center">
                        <div className="text-xl md:text-2xl font-bold text-purple-600">
                          {Math.ceil(extractedText.split(" ").length / 200)}
                        </div>
                        <div className="text-purple-800 text-sm md:text-base">
                          Min Read
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col md:flex-row flex-wrap gap-4 justify-center">
                      <button
                        onClick={handleSummarize}
                        disabled={isLoading}
                        className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 md:px-8 py-3 md:py-4 rounded-xl hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 flex items-center shadow-lg transform hover:scale-105 transition-all"
                      >
                        <Brain className="mr-2 md:mr-3" size={18} md={20} />
                        <div className="text-left">
                          <div className="font-semibold text-sm md:text-base">
                            {isLoading
                              ? "Summarizing..."
                              : "Summarize My Notes"}
                          </div>
                          <div className="text-xs md:text-sm opacity-90">
                            AI-powered summary
                          </div>
                        </div>
                      </button>

                      <button
                        onClick={handleGenerateFlashcards}
                        disabled={isLoading}
                        className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-6 md:px-8 py-3 md:py-4 rounded-xl hover:from-blue-600 hover:to-cyan-700 disabled:opacity-50 flex items-center shadow-lg transform hover:scale-105 transition-all"
                      >
                        <CreditCard
                          className="mr-2 md:mr-3"
                          size={18}
                          md={20}
                        />
                        <div className="text-left">
                          <div className="font-semibold text-sm md:text-base">
                            {isLoading
                              ? "Generating..."
                              : "Generate Flashcards"}
                          </div>
                          <div className="text-xs md:text-sm opacity-90">
                            Study cards for review
                          </div>
                        </div>
                      </button>

                      <button
                        onClick={handleGenerateQuiz}
                        disabled={isLoading}
                        className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-6 md:px-8 py-3 md:py-4 rounded-xl hover:from-purple-600 hover:to-pink-700 disabled:opacity-50 flex items-center shadow-lg transform hover:scale-105 transition-all"
                      >
                        <HelpCircle
                          className="mr-2 md:mr-3"
                          size={18}
                          md={20}
                        />
                        <div className="text-left">
                          <div className="font-semibold text-sm md:text-base">
                            {isLoading ? "Generating..." : "Create Quiz"}
                          </div>
                          <div className="text-xs md:text-sm opacity-90">
                            Test your knowledge
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-12 md:py-16">
                    <FileText
                      size={48}
                      md={64}
                      className="mx-auto mb-4 md:mb-6 opacity-30"
                    />
                    <h3 className="text-lg md:text-xl font-semibold mb-2">
                      No content uploaded yet
                    </h3>
                    <p className="text-sm md:text-base text-gray-400 mb-4 md:mb-6">
                      Please upload a file to extract and analyze content
                    </p>
                    <button
                      onClick={() => setActiveTab("upload")}
                      className="bg-blue-500 text-white px-4 md:px-6 py-2 md:py-3 rounded-lg hover:bg-blue-600 flex items-center mx-auto"
                    >
                      <Upload className="mr-2" size={16} md={18} />
                      Upload File
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Summary Tab */}
          {activeTab === "summary" && (
            <div className="p-4 md:p-8">
              <div className="flex flex-col">
                {/* Header */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-2 md:gap-0">
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
                    📝 AI Summary
                  </h2>
                  {summary && (
                    <div className="flex flex-wrap md:flex-nowrap items-center gap-2 md:gap-2 mt-2 md:mt-0">
                      <span className="bg-green-100 text-green-800 px-2 md:px-3 py-1 rounded-full text-xs md:text-sm font-medium">
                        ✨ AI Generated
                      </span>
                      <span className="bg-blue-100 text-blue-800 px-2 md:px-3 py-1 rounded-full text-xs md:text-sm font-medium">
                        {summary.complexity} Level
                      </span>
                    </div>
                  )}
                </div>

                {summary ? (
                  <div className="space-y-4 md:space-y-6">
                    {/* Overview Section */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 md:p-6 border border-blue-200">
                      <div className="flex items-start md:items-center mb-3 md:mb-4 gap-2 md:gap-4">
                        <div className="bg-blue-500 rounded-full p-2 md:p-2.5">
                          <Brain className="text-white" size={16} md={20} />
                        </div>
                        <h3 className="text-lg md:text-xl font-bold text-blue-800">
                          Content Overview
                        </h3>
                      </div>
                      <p className="text-gray-700 leading-relaxed text-sm md:text-lg">
                        {summary.overview}
                      </p>

                      {/* Quick Stats */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 md:gap-4 mt-4 md:mt-6">
                        <div className="bg-white rounded-lg p-2 md:p-3 text-center shadow-sm">
                          <div className="text-xl md:text-2xl font-bold text-blue-600">
                            {summary.readingTime}
                          </div>
                          <div className="text-xs md:text-sm text-gray-400">
                            Min Read
                          </div>
                        </div>
                        <div className="bg-white rounded-lg p-2 md:p-3 text-center shadow-sm">
                          <div className="text-xl md:text-2xl font-bold text-green-600">
                            {summary.keyPoints?.length || 0}
                          </div>
                          <div className="text-xs md:text-sm text-gray-400">
                            Key Points
                          </div>
                        </div>
                        <div className="bg-white rounded-lg p-2 md:p-3 text-center shadow-sm">
                          <div className="text-xl md:text-2xl font-bold text-purple-600">
                            {summary.mainTopics?.length || 0}
                          </div>
                          <div className="text-xs md:text-sm text-gray-400">
                            Topics
                          </div>
                        </div>
                        <div className="bg-white rounded-lg p-2 md:p-3 text-center shadow-sm">
                          <div className="text-xl md:text-2xl font-bold text-orange-600">
                            {summary.complexity}
                          </div>
                          <div className="text-xs md:text-sm text-gray-400">
                            Level
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Collapsible Key Points */}
                    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                      <button
                        onClick={() => toggleSection("keyPoints")}
                        className="w-full flex flex-col md:flex-row items-start md:items-center justify-between p-4 md:p-6 text-left bg-white text-black hover:bg-black hover:text-white transition-colors gap-2 md:gap-0"
                      >
                        <div className="flex items-center gap-2 md:gap-3">
                          <div className="bg-yellow-500 rounded-full p-2 md:p-2.5">
                            <Target className="text-white" size={16} md={20} />
                          </div>
                          <h3 className="text-lg md:text-xl font-bold text-gray-800">
                            🔑 Key Points
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs md:text-sm">
                            {summary.keyPoints?.length || 0} points
                          </span>
                          {expandedSections.has("keyPoints") ? (
                            <ChevronUp className="text-gray-500" />
                          ) : (
                            <ChevronDown className="text-gray-500" />
                          )}
                        </div>
                      </button>
                      {expandedSections.has("keyPoints") && (
                        <div className="px-4 md:px-6 pb-4 md:pb-6 border-t border-gray-100 bg-gray-50">
                          <div className="space-y-3 md:space-y-4 pt-2 md:pt-4">
                            {summary.keyPoints?.map((point, index) => (
                              <div
                                key={index}
                                className="flex items-start bg-white rounded-lg p-3 md:p-4 shadow-sm transition-all hover:bg-gray-100 hover:shadow-md"
                              >
                                <span className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full w-7 h-7 md:w-8 md:h-8 flex items-center justify-center text-xs md:text-sm font-bold mr-3 md:mr-4 mt-1 flex-shrink-0">
                                  {index + 1}
                                </span>
                                <div>
                                  <span className="text-gray-800 font-medium leading-relaxed text-sm md:text-base">
                                    {point}
                                  </span>
                                </div>
                              </div>
                            )) || []}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Collapsible Main Topics */}
                    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                      <button
                        onClick={() => toggleSection("mainTopics")}
                        className="w-full flex flex-col md:flex-row items-start md:items-center justify-between p-4 md:p-6 text-left gap-2 md:gap-0"
                      >
                        <div className="flex items-center gap-2 md:gap-3">
                          <div className="bg-purple-500 rounded-full p-2 md:p-2.5">
                            <BookOpen
                              className="text-white"
                              size={16}
                              md={20}
                            />
                          </div>
                          <h3 className="text-lg md:text-xl font-bold text-gray-800">
                            📋 Main Topics
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs md:text-sm">
                            {summary.mainTopics?.length || 0} topics
                          </span>
                          {expandedSections.has("mainTopics") ? (
                            <ChevronUp className="text-gray-500" />
                          ) : (
                            <ChevronDown className="text-gray-500" />
                          )}
                        </div>
                      </button>
                      {expandedSections.has("mainTopics") && (
                        <div className="px-4 md:px-6 pb-4 md:pb-6 border-t border-gray-100 bg-gray-50">
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-3 md:gap-4 pt-2 md:pt-4">
                            {summary.mainTopics?.map((topic, index) => (
                              <div
                                key={index}
                                className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl p-3 md:p-4 text-center border border-purple-200 hover:shadow-md transition-all transform hover:scale-105"
                              >
                                <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-2 md:mb-3">
                                  <span className="text-white font-bold text-sm md:text-lg">
                                    {index + 1}
                                  </span>
                                </div>
                                <span className="font-semibold text-black text-sm md:text-base">
                                  {topic}
                                </span>
                              </div>
                            )) || []}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-12 md:py-16">
                    <Brain
                      size={48}
                      md={64}
                      className="mx-auto mb-4 md:mb-6 opacity-30"
                    />
                    <h3 className="text-lg md:text-xl font-semibold mb-2">
                      No summary generated yet
                    </h3>
                    <p className="text-sm md:text-base text-gray-400 mb-4 md:mb-6">
                      Upload content and click "Summarize My Notes" to generate
                      an AI summary
                    </p>
                    <button
                      onClick={() => setActiveTab("content")}
                      className="bg-green-500 text-white px-4 md:px-6 py-2 md:py-3 rounded-lg hover:bg-green-600 flex items-center mx-auto"
                    >
                      <Brain className="mr-2" size={16} md={18} />
                      Generate Summary
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Flashcards Tab */}
          {activeTab === "flashcards" && (
            <div className="p-4 md:p-8">
              <div className="flex flex-col">
                {/* Header */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-4 md:mb-6 gap-2 md:gap-0">
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
                    🎴 Interactive Flashcards
                  </h2>
                  {flashcards.length > 0 && (
                    <div className="flex flex-wrap md:flex-nowrap items-center gap-2 mt-2 md:mt-0">
                      <span className="bg-blue-100 text-blue-800 px-2 md:px-3 py-1 rounded-full text-xs md:text-sm font-medium">
                        Card {currentFlashcard + 1} of {flashcards.length}
                      </span>
                      <span className="bg-green-100 text-green-800 px-2 md:px-3 py-1 rounded-full text-xs md:text-sm font-medium">
                        Anki Style
                      </span>
                    </div>
                  )}
                </div>

                {flashcards.length > 0 ? (
                  <div className="w-[96%] md:w-full max-w-full md:max-w-4xl mx-auto">
                    {/* Progress Indicator */}
                    <div className="mb-4 md:mb-8">
                      <div className="flex justify-between text-xs md:text-sm text-gray-400 mb-1 md:mb-2">
                        <span>Progress</span>
                        <span>
                          {Math.round(
                            ((currentFlashcard + 1) / flashcards.length) * 100
                          )}
                          % Complete
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1 md:h-2">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-purple-600 h-1 md:h-2 rounded-full transition-all duration-500"
                          style={{
                            width: `${
                              ((currentFlashcard + 1) / flashcards.length) * 100
                            }%`,
                          }}
                        ></div>
                      </div>
                    </div>

                    {/* Flashcard Container */}
                    <div className="perspective-1000 mb-4 md:mb-8 w-full">
                      <div
                        onClick={flipCard}
                        className={`relative w-full h-60 sm:h-72 md:h-80 cursor-pointer transform-style-preserve-3d transition-all duration-700 hover:scale-105 ${
                          isFlipped ? "rotate-y-180" : ""
                        }`}
                      >
                        {/* Front */}
                        <div className="absolute inset-0 backface-hidden bg-gradient-to-br from-blue-500 via-blue-600 to-purple-700 rounded-2xl shadow-2xl flex items-center justify-center p-4 md:p-8 border border-blue-400">
                          <div className="text-center">
                            <div className="bg-white/20 rounded-full w-12 h-12 md:w-16 md:h-16 flex items-center justify-center mx-auto mb-4 md:mb-6">
                              <HelpCircle
                                className="text-white"
                                size={24}
                                md={32}
                              />
                            </div>
                            <h3 className="text-white text-xl md:text-2xl font-bold mb-4 md:mb-6">
                              Question
                            </h3>
                            <p className="text-white text-sm md:text-lg leading-relaxed mb-4 md:mb-6 max-w-xs md:max-w-md mx-auto">
                              {flashcards[currentFlashcard]?.question}
                            </p>
                            <div className="flex items-center justify-center text-blue-100 text-xs md:text-sm">
                              <RotateCcw size={14} className="mr-1 md:mr-2" />
                              Click to reveal answer
                            </div>
                          </div>
                        </div>

                        {/* Back */}
                        <div className="absolute inset-0 backface-hidden rotate-y-180 bg-gradient-to-br from-green-500 via-green-600 to-teal-700 rounded-2xl shadow-2xl flex items-center justify-center p-4 md:p-8 border border-green-400">
                          <div className="text-center">
                            <div className="bg-white/20 rounded-full w-12 h-12 md:w-16 md:h-16 flex items-center justify-center mx-auto mb-4 md:mb-6">
                              <CheckCircle
                                className="text-white"
                                size={24}
                                md={32}
                              />
                            </div>
                            <h3 className="text-white text-xl md:text-2xl font-bold mb-4 md:mb-6">
                              Answer
                            </h3>
                            <p className="text-white text-sm md:text-lg leading-relaxed mb-4 md:mb-6 max-w-xs md:max-w-md mx-auto">
                              {flashcards[currentFlashcard]?.answer}
                            </p>
                            <div className="flex items-center justify-center text-green-100 text-xs md:text-sm">
                              <RotateCcw size={14} className="mr-1 md:mr-2" />
                              Click to see question
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="flex flex-col sm:flex-row justify-center items-center gap-2 md:gap-4 mb-4 md:mb-6">
                      <button
                        onClick={prevCard}
                        disabled={currentFlashcard === 0}
                        className="w-full sm:w-auto bg-gray-500 text-white px-4 md:px-6 py-2 md:py-3 rounded-xl hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg transition-all transform hover:scale-105"
                      >
                        <ArrowLeft className="mr-2" size={16} md={18} />
                        Previous
                      </button>

                      <button
                        onClick={flipCard}
                        className="w-full sm:w-auto bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 md:px-8 py-2 md:py-3 rounded-xl hover:from-blue-600 hover:to-purple-700 flex items-center justify-center shadow-lg transition-all transform hover:scale-105"
                      >
                        <RotateCcw className="mr-2" size={16} md={18} />
                        {isFlipped ? "Show Question" : "Show Answer"}
                      </button>

                      <button
                        onClick={nextCard}
                        disabled={currentFlashcard === flashcards.length - 1}
                        className="w-full sm:w-auto bg-gray-500 text-white px-4 md:px-6 py-2 md:py-3 rounded-xl hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg transition-all transform hover:scale-105"
                      >
                        Next
                        <ArrowRight className="ml-2" size={16} md={18} />
                      </button>
                    </div>

                    {/* Navigation Dots */}
                    <div className="flex flex-wrap justify-center mt-4 gap-2">
                      {flashcards.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => {
                            setCurrentFlashcard(index);
                            setIsFlipped(false);
                          }}
                          className={`w-3 h-3 rounded-full transition-all ${
                            index === currentFlashcard
                              ? "bg-blue-500 scale-125"
                              : "bg-gray-300 hover:bg-gray-400"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-12 md:py-16">
                    <CreditCard
                      size={48}
                      md={64}
                      className="mx-auto mb-4 md:mb-6 opacity-30"
                    />
                    <h3 className="text-lg md:text-xl font-semibold mb-2">
                      No flashcards generated yet
                    </h3>
                    <p className="text-sm md:text-base text-gray-400 mb-4 md:mb-6">
                      Upload content and click "Generate Flashcards" to create
                      study cards
                    </p>
                    <button
                      onClick={() => setActiveTab("content")}
                      className="bg-blue-500 text-white px-4 md:px-6 py-2 md:py-3 rounded-lg hover:bg-blue-600 flex items-center mx-auto"
                    >
                      <CreditCard className="mr-2" size={16} md={18} />
                      Generate Flashcards
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Quiz Tab */}
          {activeTab === "quiz" && (
            <div className="p-4 md:p-8">
              <div className="flex flex-col">
                {/* Header */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-4 md:mb-6 gap-2 md:gap-0">
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
                    ❓ Knowledge Quiz
                  </h2>
                  {quizQuestions.length > 0 && !quizCompleted && (
                    <div className="flex flex-wrap md:flex-nowrap items-center gap-2 mt-2 md:mt-0">
                      <span className="bg-blue-100 text-blue-800 px-2 md:px-3 py-1 rounded-full text-xs md:text-sm font-medium">
                        Question {currentQuestion + 1}/{quizQuestions.length}
                      </span>
                      <span className="bg-green-100 text-green-800 px-2 md:px-3 py-1 rounded-full text-xs md:text-sm font-medium">
                        Score: {score}/
                        {currentQuestion + (showFeedback ? 1 : 0)}
                      </span>
                    </div>
                  )}
                </div>

                {quizQuestions.length > 0 ? (
                  <div className="max-w-full md:max-w-4xl mx-auto">
                    {!quizCompleted ? (
                      <div>
                        {/* Progress Bar */}
                        <div className="mb-4 md:mb-8">
                          <div className="flex justify-between text-xs md:text-sm text-gray-400 mb-1 md:mb-2">
                            <span>Quiz Progress</span>
                            <span>
                              {Math.round(
                                ((currentQuestion + 1) / quizQuestions.length) *
                                  100
                              )}
                              % Complete
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2 md:h-3">
                            <div
                              className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 md:h-3 rounded-full transition-all duration-500"
                              style={{
                                width: `${
                                  ((currentQuestion + 1) /
                                    quizQuestions.length) *
                                  100
                                }%`,
                              }}
                            ></div>
                          </div>
                        </div>

                        {/* Question Card */}
                        <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-4 md:p-8 mb-4 md:mb-8 border border-gray-200 shadow-lg">
                          <div className="flex flex-col md:flex-row items-start mb-4 md:mb-6">
                            <div className="bg-blue-500 rounded-full w-10 h-10 md:w-12 md:h-12 flex items-center justify-center mr-0 md:mr-4 mb-2 md:mb-0 flex-shrink-0">
                              <span className="text-white font-bold text-sm md:text-lg">
                                Q{currentQuestion + 1}
                              </span>
                            </div>
                            <h3 className="text-lg md:text-xl font-bold text-gray-700 leading-relaxed">
                              {quizQuestions[currentQuestion]?.question}
                            </h3>
                          </div>

                          <div className="space-y-2 md:space-y-3 ml-0 md:ml-16">
                            {quizQuestions[currentQuestion]?.options.map(
                              (option, index) => (
                                <button
                                  key={index}
                                  onClick={() => handleAnswerSelect(index)}
                                  disabled={showFeedback}
                                  className={`w-full text-left p-3 md:p-4 rounded-xl border-2 transition-all transform hover:scale-[1.02] ${
                                    showFeedback
                                      ? index ===
                                        quizQuestions[currentQuestion].correct
                                        ? "bg-green-100 border-green-500 text-green-800 shadow-green-200 shadow-md"
                                        : selectedAnswer === index
                                        ? "bg-red-100 border-red-500 text-red-800 shadow-red-200 shadow-md"
                                        : "bg-gray-100 border-gray-300 text-gray-700"
                                      : selectedAnswer === index
                                      ? "bg-blue-100 border-blue-500 text-blue-800 shadow-blue-200 shadow-md"
                                      : "bg-white border-gray-300 text-gray-800 hover:border-blue-400 hover:bg-blue-50 hover:shadow-md"
                                  }`}
                                >
                                  <div className="flex items-center">
                                    <span
                                      className={`rounded-full w-6 h-6 md:w-8 md:h-8 flex items-center justify-center text-xs md:text-sm font-bold mr-2 md:mr-4 ${
                                        showFeedback &&
                                        index ===
                                          quizQuestions[currentQuestion].correct
                                          ? "bg-green-500 text-white"
                                          : showFeedback &&
                                            selectedAnswer === index &&
                                            index !==
                                              quizQuestions[currentQuestion]
                                                .correct
                                          ? "bg-red-500 text-white"
                                          : selectedAnswer === index
                                          ? "bg-blue-500 text-white"
                                          : "bg-gray-200 text-gray-600"
                                      }`}
                                    >
                                      {String.fromCharCode(65 + index)}
                                    </span>
                                    <span className="font-medium text-sm md:text-base">
                                      {option}
                                    </span>
                                    {showFeedback &&
                                      index ===
                                        quizQuestions[currentQuestion]
                                          .correct && (
                                        <CheckCircle
                                          className="ml-auto text-green-600"
                                          size={20}
                                        />
                                      )}
                                    {showFeedback &&
                                      selectedAnswer === index &&
                                      index !==
                                        quizQuestions[currentQuestion]
                                          .correct && (
                                        <XCircle
                                          className="ml-auto text-red-600"
                                          size={20}
                                        />
                                      )}
                                  </div>
                                </button>
                              )
                            )}
                          </div>

                          {/* Explanation */}
                          {showFeedback &&
                            quizQuestions[currentQuestion]?.explanation && (
                              <div className="mt-4 md:mt-6 ml-0 md:ml-16 p-3 md:p-4 bg-blue-50 rounded-xl border border-blue-200">
                                <div className="flex items-center mb-1 md:mb-2">
                                  <Brain
                                    className="text-blue-600 mr-2"
                                    size={16}
                                    md={20}
                                  />
                                  <span className="font-semibold text-blue-800 text-sm md:text-base">
                                    Explanation
                                  </span>
                                </div>
                                <p className="text-blue-700 text-sm md:text-base leading-relaxed">
                                  {quizQuestions[currentQuestion].explanation}
                                </p>
                              </div>
                            )}
                        </div>

                        {/* Next Button */}
                        {showFeedback && (
                          <div className="text-center">
                            <button
                              onClick={nextQuestion}
                              className="w-full sm:w-auto bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 md:px-8 py-3 md:py-4 rounded-xl hover:from-blue-600 hover:to-purple-700 flex items-center mx-auto shadow-lg transform hover:scale-105 transition-all"
                            >
                              {currentQuestion === quizQuestions.length - 1
                                ? "Finish Quiz"
                                : "Next Question"}
                              <ArrowRight className="ml-2" size={18} md={20} />
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Quiz Results - same responsiveness as above */
                      <div className="text-center space-y-4">
                        {/* Emoji & Score */}
                        <div className="mb-4 md:mb-8">
                          <div className="text-7xl md:text-8xl mb-4 md:mb-6">
                            {score === quizQuestions.length
                              ? "🎉"
                              : score >= quizQuestions.length * 0.8
                              ? "🎊"
                              : score >= quizQuestions.length * 0.6
                              ? "👏"
                              : "📚"}
                          </div>
                          <h3 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2 md:mb-4">
                            Quiz Complete!
                          </h3>
                          <p className="text-lg md:text-xl text-gray-400">
                            You scored {score} out of {quizQuestions.length}{" "}
                            questions correctly
                          </p>
                        </div>

                        {/* Score Card */}
                        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-4 md:p-8 mb-4 md:mb-8 max-w-full sm:max-w-2xl mx-auto border border-blue-200 shadow-lg">
                          <div className="grid grid-cols-2 gap-4 md:gap-6 mb-4 md:mb-6">
                            <div className="text-center">
                              <div className="text-4xl md:text-5xl font-bold text-[#2F9355] mb-1 md:mb-2">
                                {Math.round(
                                  (score / quizQuestions.length) * 100
                                )}
                                %
                              </div>
                              <div className="text-gray-600 text-sm md:text-base">
                                Final Score
                              </div>
                            </div>
                            <div className="text-center">
                              {(() => {
                                const percentage =
                                  (score / quizQuestions.length) * 100;
                                const {
                                  level,
                                  color,
                                  icon: Icon,
                                } = getPerformanceLevel(percentage);
                                return (
                                  <div>
                                    <div className="flex items-center justify-center mb-1 md:mb-2">
                                      <Icon
                                        className={`${color} mr-2`}
                                        size={28}
                                        md={32}
                                      />
                                    </div>
                                    <div
                                      className={`font-bold text-sm md:text-lg ${color}`}
                                    >
                                      {level}
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-3 md:h-4 mb-4 md:mb-6">
                            <div
                              className={`h-3 md:h-4 rounded-full transition-all duration-1000 ${
                                score === quizQuestions.length
                                  ? "bg-gradient-to-r from-green-500 to-emerald-600"
                                  : score >= quizQuestions.length * 0.8
                                  ? "bg-gradient-to-r from-blue-500 to-cyan-600"
                                  : score >= quizQuestions.length * 0.6
                                  ? "bg-gradient-to-r from-yellow-500 to-orange-500"
                                  : "bg-gradient-to-r from-red-500 to-pink-500"
                              }`}
                              style={{
                                width: `${
                                  (score / quizQuestions.length) * 100
                                }%`,
                              }}
                            ></div>
                          </div>
                          <p className="text-gray-700 text-sm md:text-lg leading-relaxed">
                            {score === quizQuestions.length
                              ? "Outstanding! Perfect score! You have mastered this material."
                              : score >= quizQuestions.length * 0.8
                              ? "Excellent work! You have a strong understanding of the concepts."
                              : score >= quizQuestions.length * 0.6
                              ? "Good effort! Consider reviewing some areas for better mastery."
                              : "Keep studying! Practice and review will help improve your understanding."}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* No quiz message */
                  <div className="text-center text-gray-500 py-12 md:py-16">
                    <HelpCircle
                      size={48}
                      md={64}
                      className="mx-auto mb-4 md:mb-6 opacity-30"
                    />
                    <h3 className="text-lg md:text-xl font-semibold mb-2">
                      No quiz generated yet
                    </h3>
                    <p className="text-sm md:text-base text-gray-400 mb-4 md:mb-6">
                      Upload content and click "Create Quiz" to test your
                      knowledge
                    </p>
                    <button
                      onClick={() => setActiveTab("content")}
                      className="bg-purple-500 text-white px-4 md:px-6 py-2 md:py-3 rounded-lg hover:bg-purple-600 flex items-center mx-auto"
                    >
                      <HelpCircle className="mr-2" size={16} md={18} />
                      Create Quiz
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-8 md:mt-12 text-gray-500 px-4 md:px-0">
          <p className="flex items-center justify-center mb-4 text-sm md:text-base gap-2">
            <Brain className="text-blue-500" size={20} />
            <span>Powered by AI • Built for Better Learning</span>
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
            <span className="flex items-center gap-1">
              <Upload className="text-gray-400" size={16} />
              PDF-format Support
            </span>
            <span className="flex items-center gap-1">
              <Zap className="text-gray-400" size={16} />
              Instant Processing
            </span>
            <span className="flex items-center gap-1">
              <Target className="text-gray-400" size={16} />
              Personalized Learning
            </span>
          </div>
        </div>
      </div>

      {refillError && (
        <div className="fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded shadow-md z-50">
          Your daily free limit is exceeded!
        </div>
      )}

      {/* Custom Styles */}
      <style jsx={"true"}>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .transform-style-preserve-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }

        /* Enhanced animations */
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes pulse {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }

        .animate-fade-in-up {
          animation: fadeInUp 0.6s ease-out;
        }

        .animate-pulse-slow {
          animation: pulse 2s infinite;
        }

        /* Smooth scrolling for content areas */
        .overflow-y-auto {
          scrollbar-width: thin;
          scrollbar-color: #cbd5e0 #f7fafc;
        }

        .overflow-y-auto::-webkit-scrollbar {
          width: 6px;
        }

        .overflow-y-auto::-webkit-scrollbar-track {
          background: #f7fafc;
          border-radius: 3px;
        }

        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: #cbd5e0;
          border-radius: 3px;
        }

        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: #a0aec0;
        }

        /* Enhanced card hover effects */
        .hover-lift:hover {
          transform: translateY(-8px);
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }

        /* Gradient text */
        .text-gradient {
          background: linear-gradient(45deg, #3b82f6, #8b5cf6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* Enhanced button effects */
        .btn-primary {
          background: linear-gradient(45deg, #3b82f6, #8b5cf6);
          transition: all 0.3s ease;
        }

        .btn-primary:hover {
          background: linear-gradient(45deg, #2563eb, #7c3aed);
          transform: translateY(-2px);
          box-shadow: 0 10px 25px -5px rgba(59, 130, 246, 0.4);
        }

        /* Loading spinner enhancement */
        @keyframes spin-slow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .animate-spin-slow {
          animation: spin-slow 2s linear infinite;
        }

        /* Interactive elements */
        .interactive:hover {
          cursor: pointer;
          transform: scale(1.02);
        }

        /* Progress bar animations */
        .progress-fill {
          transition: width 1s ease-in-out;
        }

        /* Card flip animation enhancement */
        .card-flip {
          transition: transform 0.6s;
          transform-style: preserve-3d;
        }

        .card-flip.flipped {
          transform: rotateY(180deg);
        }

        .card-face {
          backface-visibility: hidden;
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
        }

        .card-back {
          transform: rotateY(180deg);
        }

        /* Enhanced shadows and borders */
        .shadow-custom {
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1),
            0 8px 10px -6px rgba(0, 0, 0, 0.1);
        }

        .border-gradient {
          border-image: linear-gradient(45deg, #3b82f6, #8b5cf6) 1;
        }

        /* Mobile responsiveness enhancements */
        @media (max-width: 768px) {
          .perspective-1000 {
            perspective: 800px;
          }

          .text-5xl {
            font-size: 2.5rem;
          }

          .text-3xl {
            font-size: 1.875rem;
          }

          .px-8 {
            padding-left: 1rem;
            padding-right: 1rem;
          }

          .py-16 {
            padding-top: 4rem;
            padding-bottom: 4rem;
          }
        }

        /* Accessibility enhancements */
        .focus-visible {
          outline: 2px solid #3b82f6;
          outline-offset: 2px;
        }

        /* Dark mode support preparation */
        @media (prefers-color-scheme: dark) {
          .bg-white {
            background-color: #1f2937;
          }

          .text-gray-800 {
            color: #f3f4f6;
          }

          .text-gray-600 {
            color: #d1d5db;
          }

          .border-gray-200 {
            border-color: #374151;
          }
        }
        @media (prefers-color-scheme: dark) {
          .text-gray-600 {
            color: black;
          }
        }
      `}</style>
    </div>
  );
};

export default StudyPage;

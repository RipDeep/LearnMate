import React from 'react';
import { useStudy } from '../Context/StudyContext';

const ContentTab = () => {
  const { extractedText, setActiveTab } = useStudy();

  return (
    <div className="p-8">
      {extractedText ? (
        <>
          <div className="mb-6 max-h-96 overflow-y-auto bg-gray-50 p-4 rounded-lg border border-gray-200">
            <p className="whitespace-pre-line">{extractedText}</p>
          </div>

          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => setActiveTab('summary')}
              className="px-6 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition"
            >
              Summarize
            </button>

            <button
              onClick={() => setActiveTab('flashcards')}
              className="px-6 py-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition"
            >
              Flashcards
            </button>

            <button
              onClick={() => setActiveTab('quiz')}
              className="px-6 py-2 bg-purple-500 text-white rounded-xl hover:bg-purple-600 transition"
            >
              Quiz
            </button>
          </div>
        </>
      ) : (
        <p className="text-gray-500 text-center text-lg">
          No content extracted yet. Upload a file first.
        </p>
      )}
    </div>
  );
};

export default ContentTab;

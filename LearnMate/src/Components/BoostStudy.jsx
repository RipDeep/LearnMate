import React, { use } from "react";
import { Target, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import aiStudy from "../assets/aiStudy.png";
import todo from "../assets/todo.png";
import { useFirebase } from "../Context/Firebase";

function BoostStudy() {
  const navigate = useNavigate();
  const firebase = useFirebase();
  return (
    <section
    id="AITASK"
    className="w-full px-4 sm:px-8 py-12 md:py-16 bg-white">
      <div className="flex flex-col gap-10 max-w-7xl mx-auto">
        {/* Boost Your Study */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 md:gap-10">
          <div className="p-6 sm:p-8 bg-[#EEFBF2] rounded-2xl shadow-lg w-full md:w-[45%]">
            <div className="flex items-center space-x-3 mb-4 sm:mb-6">
              <Sparkles className="text-indigo-600 w-7 h-7" />
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                Boost Your Study
              </h2>
            </div>
            <p className="text-gray-600 mb-4 sm:mb-6 text-sm sm:text-base">
              Supercharge your learning with AI-powered tools. Summarize PDFs,
              generate flashcards & create quizzes instantly.
            </p>
            <button
              onClick={(e) => {
                e.preventDefault();
                if (firebase.isLoggedIn) {
                  navigate("/boost");
                } else {
                  navigate("/signup");
                }
              }}
              className="w-full md:w-auto px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition"
            >
              Try Now 🚀
            </button>
          </div>

          <div className="w-full md:w-[45%] flex justify-center items-center">
            <img src={aiStudy} alt="" className="w-2/4 sm:w-2/3 md:w-[15vw]" />
          </div>
        </div>

        {/* Today’s Target */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 md:gap-10">
          <div className="w-full md:w-[45%] flex justify-center items-center">
            <img src={todo} alt="" className="w-3/4 sm:w-2/3 md:w-[16.5vw]" />
          </div>
          <div className="p-6 sm:p-8 bg-[#EEFBF2] rounded-2xl shadow-lg w-full md:w-[45%]">
            <div className="flex items-center space-x-3 mb-4 sm:mb-6">
              <Target className="text-green-600 w-7 h-7" />
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                Today’s Target
              </h2>
            </div>
            <p className="text-gray-600 mb-4 sm:mb-6 text-sm sm:text-base">
              Track your progress with a simple study planner. Add tasks, mark
              them done & stay motivated.
            </p>
            <button
              onClick={(e) => {
                e.preventDefault();
                if (firebase.isLoggedIn) {
                  navigate("/target");
                } else {
                  navigate("/signup");
                }
              }}
              className="w-full md:w-auto px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition"
            >
              Open Planner ✅
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default BoostStudy;

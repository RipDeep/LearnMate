import React, { useState, useEffect } from "react";
import { useFirebase } from "../Context/Firebase";

function WorkingComp() {
  const firebase = useFirebase();
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]); // fetched feedbacks with dynamic photoURL
  const [visibleIndex, setVisibleIndex] = useState(0); // carousel index
  const [feedbackMessage, setFeedbackMessage] = useState("");

  const staticFeedbacks = [
    {
      name: "Sara Alexander",
      role: "Product Designer, USA",
      message:
        "LearnMate transformed my learning experience. The interactive courses and expert instructors made complex topics easy to grasp.",
      img: "https://images.unsplash.com/photo-1602233158242-3ba0ac4d2167?q=80&w=1036&auto=format&fit=crop&ixlib=rb-4.1.0",
    },
    {
      name: "Melissa Roberts",
      role: "Product Designer, USA",
      message:
        "The flexibility to learn at my own pace was invaluable. LearnMate's platform is user-friendly and packed with resources.",
      img: "https://images.unsplash.com/photo-1631947430066-48c30d57b943?q=80&w=1016&auto=format&fit=crop&ixlib=rb-4.1.0",
    },
  ];

  // Fetch feedbacks and attach current profile pic
  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        // ✅ Get all feedbacks with dynamic profile pics
        const allFeedbacks = await firebase.getFeedbacks();

        // Sort by newest first
        allFeedbacks.sort(
          (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
        );

        // Update state directly — no need to fetch again
        setFeedbacks(allFeedbacks);
      } catch (err) {
        console.error("Error fetching feedbacks:", err);
      }
    };

    fetchFeedbacks();
  }, [firebase, firebase.isLoggedIn]);

  // Submit new feedback
  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!firebase.isLoggedIn) {
      navigate("/signup");
      return;
    }
    if (!firebase.user) return;

    // Trim the feedback and check if empty
    const trimmedMessage = feedbackMessage.trim();
    if (!trimmedMessage) {
      alert("Please write some feedback before submitting."); // or show inline error
      return;
    }

    try {
      await firebase.saveFeedback(trimmedMessage);
      setFeedbackMessage("");

      // Refetch feedbacks after submission
      const allFeedbacks = await firebase.getFeedbacks();
      const feedbacksWithPhotos = await Promise.all(
        allFeedbacks.map(async (fb) => {
          const photoURL = await firebase.getUserProfilePic(fb.userId);
          return { ...fb, photoURL };
        })
      );
      feedbacksWithPhotos.sort(
        (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
      );
      setFeedbacks(feedbacksWithPhotos);
      setVisibleIndex(0); // reset carousel
    } catch (err) {
      console.error(err);
    }
  };

  // Merge dynamic + static feedbacks
  const allFeedbacks = [
    ...feedbacks,
    ...staticFeedbacks.map((fb, idx) => ({
      id: `static-${idx}`,
      userName: fb.name,
      message: fb.message,
      photoURL: fb.img,
    })),
  ];

  // Slice for carousel
  const visibleFeedbacks = allFeedbacks.slice(visibleIndex, visibleIndex + 2);


  // useEffect(() => {
  //     const fetchProfilePic = async () => {
  //       if (!user) return;
  
  //       // Fetch extra user details from Firestore
  //       const details = await firebase.getUserDetails();
  //       if (details?.profilePic) {
  //         setPreview(details.profilePic); // Show profile pic on refresh
  //       }
  //     };
  
  //     fetchProfilePic();
  //   }, [user]);


  const handleNextFeedback = () => {
    if (visibleIndex + 2 < allFeedbacks.length) {
      setVisibleIndex(visibleIndex + 2);
    } else {
      setVisibleIndex(0);
    }
  };

  useEffect(() => {
    if (selectedCourse) {
      const timer = setTimeout(() => {
        setSelectedCourse(null);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [selectedCourse]);

  const closePopup = () => setSelectedCourse(null);

  return (
    <div className="space-y-16 p-16 pb-0 flex flex-col items-center justify-center">
      {/* Become Instructor Section */}
      <div className="flex justify-center items-center">
        <section className="w-[90vw] md:w-[60vw] sm:w-[80vw] bg-green-100 rounded-xl p-6 flex flex-col justify-center items-center">
          <div className="text-center mb-4">
            <h2 className="text-xl font-semibold pb-3">Become An Instructor</h2>
            <p className="text-gray-700">
              You can join with <span className="underline">Edule</span> as an{" "}
              <span className="underline">instructor</span>.
            </p>
          </div>
          <button
            onClick={() => setSelectedCourse({ title: "all" })}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
          >
            Drop Information
          </button>
        </section>
      </div>

      {/* How It Works Section */}
      <section className="text-center space-y-6">
        <p className="text-gray-500">Over 1,100+ Course</p>
        <h2 className="text-2xl font-bold">
          How It <span className="underline">Work?</span>
        </h2>
        <div className="flex flex-col md:flex-row sm-flex-row items-center space-x-4">
          <div className="bg-green-50 p-6 rounded-lg shadow-md flex-1">
            <h3 className="font-semibold mb-2">Find Your Course</h3>
            <p className="text-gray-500 text-sm">
              Browse our wide range of courses and choose the one that fits your
              learning goals.
            </p>
          </div>
          <div className="text-green-500 text-2xl font-bold rotate-90 md:rotate-0 sm:rotate-0">
            →
          </div>

          <div className="bg-green-50 p-6 rounded-lg shadow-md flex-1">
            <h3 className="font-semibold mb-2">Book Your Seat</h3>
            <p className="text-gray-500 text-sm">
              Secure your spot by registering online quickly and easily.
            </p>
          </div>
          <div className="text-green-500 text-2xl font-bold rotate-90 md:rotate-0 sm:rotate-0">
            →
          </div>

          <div className="bg-green-50 p-6 rounded-lg shadow-md flex-1">
            <h3 className="font-semibold mb-2">Earn Your Certificate</h3>
            <p className="text-gray-500 text-sm">
              Complete the course successfully and receive a certificate to
              showcase your achievement.
            </p>
          </div>
        </div>
      </section>

      {/* Student Feedback Section */}
      <section className="text-center w-screen p-14 space-y-6 bg-[#00A63E]">
        <h2 className="text-2xl font-bold text-black">
          Feedback From <span className="underline text-white">Students</span>
        </h2>

        <div className="flex flex-col md:flex-row justify-center gap-16 mt-6 items-center">
          {visibleFeedbacks.map((fb) => (
            <div
              key={fb.id}
              className="bg-green-50 p-6 rounded-lg shadow-md flex flex-col items-center text-center w-[75vw] md:w-[50vw] lg:w-[35vw] h-80"
            >
              <img
                src={
                  fb.photoURL ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    fb.userName
                  )}&background=0D8ABC&color=fff&length=2`
                }
                alt={fb.userName}
                className="w-20 h-20 rounded-full mb-4 object-cover"
              />

              <div className="relative text-gray-500 mb-4 flex-1 w-full overflow-hidden">
                <div className="h-full overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent hover:scrollbar-thumb-gray-400 scrollbar-thumb-rounded-full">
                  <p className="py-5">{fb.message}</p>
                </div>
                {/* Fade effect overlay */}
                <div className="absolute bottom-0 left-0 right-2 h-8 bg-gradient-to-t from-green-50 to-transparent pointer-events-none"></div>
              </div>

              <h3 className="font-semibold">{fb.userName}</h3>
            </div>
          ))}
        </div>

        <style jsx>{`
          /* Custom scrollbar styles for modern browsers */
          .scrollbar-thin {
            scrollbar-width: thin;
            scrollbar-color: rgb(209 213 219) transparent;
          }

          .scrollbar-thin::-webkit-scrollbar {
            width: 6px;
          }

          .scrollbar-thin::-webkit-scrollbar-track {
            background: transparent;
          }

          .scrollbar-thin::-webkit-scrollbar-thumb {
            background-color: rgb(209 213 219);
            border-radius: 9999px;
            border: 1px solid transparent;
          }

          .scrollbar-thin:hover::-webkit-scrollbar-thumb {
            background-color: rgb(156 163 175);
          }

          .scrollbar-thin::-webkit-scrollbar-thumb:hover {
            background-color: rgb(107 114 128);
          }
        `}</style>

        {feedbacks.length > 0 && (
          <button
            onClick={handleNextFeedback}
            className="mt-6 bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800"
          >
            Next
          </button>
        )}

        {firebase.user && (
          <form
            onSubmit={handleSubmitFeedback}
            className="mt-10 flex flex-col items-center space-y-4"
          >
            <textarea
              value={feedbackMessage}
              onChange={(e) => setFeedbackMessage(e.target.value)}
              placeholder="Write your feedback..."
              className="w-[75vw] md:w-[50vw] lg:w-[35vw] p-2 rounded-md bg-amber-50"
              rows={4}
              required
            />
            <button
              type="submit"
              className="bg-[#DBFCE7] text-green px-4 py-2 rounded-lg hover:bg-[#92efb4]"
            >
              Submit Feedback
            </button>
          </form>
        )}

        {selectedCourse && (
          <div
            onClick={closePopup}
            className="fixed bottom-5 right-5 w-72 bg-[#00A63E] text-white shadow-xl rounded-xl p-4 z-50 animate-slide-in rounded-tl-none cursor-pointer"
          >
            This Features is Coming Soon
          </div>
        )}
      </section>
    </div>
  );
}

export default WorkingComp;

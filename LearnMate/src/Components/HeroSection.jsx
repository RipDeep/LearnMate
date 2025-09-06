import { useState, useEffect } from "react";
import { Star, Clock, PlayCircle } from "lucide-react";
import courses from "../DataField/Courses";

function HeroSection() {
  const [selectedCourse, setSelectedCourse] = useState(null);

  const handleCourseClick = (course) => {
    setSelectedCourse(course);
  };

  const closePopup = () => {
    setSelectedCourse(null);
  };

  // Auto-hide popup after 3 seconds
  useEffect(() => {
    if (selectedCourse) {
      const timer = setTimeout(() => {
        setSelectedCourse(null);
      }, 1500); // 3000ms = 3 seconds
      return () => clearTimeout(timer);
    }
  }, [selectedCourse]);

  return (
    <div
      id="courses"
      className="w-full bg-[#EEFBF2] px-4 sm:px-6 md:px-25 py-6"
    >
      <h1 className="text-3xl pb-5 sm:pb-5 md:pb-5 sm:text-3xl font-semibold">
        All <span className="text-[#2F9456]">Courses</span> of LearnMate
      </h1>

      <div className="flex flex-wrap justify-center sm:justify-between mt-6 sm:mt-15 gap-6 sm:gap-8">
        {courses.map((course) => (
          <div
            key={course.id}
            className="w-full sm:w-[280px] bg-white rounded-2xl shadow-md overflow-hidden cursor-pointer"
            onClick={() => handleCourseClick(course)}
          >
            {/* Thumbnail */}
            <div className="h-40 w-full overflow-hidden">
              <img
                src={course.thumbnail}
                alt="Course Thumbnail"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Content */}
            <div className="p-4 space-y-3">
              {/* Instructor */}
              <div className="flex items-center gap-2">
                <img
                  src={course.instructorImg}
                  alt={course.instructor}
                  className="w-8 h-8 rounded-full"
                />
                <p className="text-sm font-medium text-gray-700">
                  {course.instructor}
                </p>
                <span className="ml-auto text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-lg">
                  {course.category}
                </span>
              </div>

              {/* Title */}
              <h2 className="text-gray-900 font-semibold leading-tight text-[15px]">
                {course.title}
              </h2>

              {/* Details */}
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Clock size={16} />
                  <span>{course.duration}</span>
                </div>
                <div className="flex items-center gap-1">
                  <PlayCircle size={16} />
                  <span>{course.lectures} Lectures</span>
                </div>
              </div>

              {/* Price + Rating */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <p className="text-green-600 font-bold text-lg">
                    ${course.price}
                  </p>
                  <p className="text-gray-400 line-through text-sm">
                    ${course.originalPrice}
                  </p>
                </div>

                <div className="flex items-center gap-1 text-yellow-500">
                  <Star size={16} fill="currentColor" />
                  <span className="text-sm text-gray-700">{course.rating}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-center items-center pt-6">
        <div
          onClick={() => setSelectedCourse({ title: "all" })} // <-- add this
          className="bg-[#00A63E] w-40 flex justify-center
    hover:bg-[#1bac4e] hover:scale-101 hover:shadow-[#143821] hover:shadow-[10px] cursor-pointer px-5 py-4 mb-5 border border-white rounded-lg text-white"
        >
          See All Courses
        </div>
      </div>

      {/* Popup */}
      {selectedCourse && (
        <div
          onClick={closePopup} // close when popup itself is clicked
          className="fixed bottom-5 right-5 w-72 bg-[#00A63E] text-white shadow-xl rounded-xl p-4 z-50 animate-slide-in rounded-tl-none cursor-pointer"
        >
          This Features is Coming Soon
        </div>
      )}
    </div>
  );
}

export default HeroSection;

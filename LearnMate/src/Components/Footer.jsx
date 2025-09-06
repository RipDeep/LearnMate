import React from "react";
import { useNavigate } from "react-router-dom";

function Footer() {
  const navigate = useNavigate();


  const courses = () => {
    navigate("/"); // Ensure user is on home page
    // Wait for DOM to render
    setTimeout(() => {
      const element = document.getElementById("courses");
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };
  return (
    <footer className="bg-[#0F172A] text-white py-10">
      <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between gap-8">
        {/* Logo / Brand */}
        <div className="flex flex-col items-center md:items-start space-y-4 text-center md:text-left w-full md:w-1/3">
          <h1 className="text-2xl font-bold text-green-500">LearnMate</h1>
          <p className="text-gray-400">
            LearnMate is your go-to platform for online learning. Explore
            courses, track your progress, and grow your skills.
          </p>
        </div>

        {/* Quick Links */}
        <div className="md:pl-40 lg:pl-40 flex flex-col items-center md:items-start space-y-2 w-full md:w-1/3 text-center md:text-left">
          <h3 className="font-semibold text-white">Quick Links</h3>
          <div className="flex flex-col md:flex-col gap-2">
            <a
            onClick={courses}
              className="text-gray-400 hover:text-green-500 transition-colors"
            >
              Courses
            </a>
            <a
              href="#"
              className="text-gray-400 hover:text-green-500 transition-colors"
            >
              About
            </a>
            <a
              href="#"
              className="text-gray-400 hover:text-green-500 transition-colors"
            >
              Contact
            </a>
            {/* <a
              href="#"
              className="text-gray-400 hover:text-green-500 transition-colors"
            >
              Blog
            </a> */}
          </div>
        </div>

        {/* Social Media */}
        <div className="flex flex-col items-center md:items-start space-y-2 w-full md:w-1/3 text-center md:text-left">
          <h3 className="font-semibold text-white">Follow Us</h3>
          <div className="flex justify-center md:justify-start space-x-4 mt-2">
            {/* Twitter */}
            <a
              href="#"
              className="text-gray-400 hover:text-green-500 transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M24 4.557a9.83 9.83 0 0 1-2.828.775 4.932 4.932 0 0 0 2.165-2.724 9.865 9.865 0 0 1-3.127 1.195 4.916 4.916 0 0 0-8.38 4.482A13.945 13.945 0 0 1 1.671 3.149 4.916 4.916 0 0 0 3.195 9.723a4.902 4.902 0 0 1-2.229-.616v.062a4.917 4.917 0 0 0 3.946 4.827 4.902 4.902 0 0 1-2.224.084 4.918 4.918 0 0 0 4.59 3.417A9.867 9.867 0 0 1 0 19.54a13.936 13.936 0 0 0 7.548 2.212c9.142 0 14.01-7.721 14.01-14.41 0-.22-.005-.438-.014-.656A10.025 10.025 0 0 0 24 4.557z" />
              </svg>
            </a>

            {/* Instagram */}
            <a
              href="#"
              className="text-gray-400 hover:text-green-500 transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2.163c3.204 0 3.584.012 4.849.07 1.17.056 1.97.246 2.428.414a4.92 4.92 0 0 1 1.675 1.092 4.92 4.92 0 0 1 1.092 1.675c.168.458.358 1.258.414 2.428.058 1.265.07 1.645.07 4.849s-.012 3.584-.07 4.849c-.056 1.17-.246 1.97-.414 2.428a4.92 4.92 0 0 1-1.092 1.675 4.92 4.92 0 0 1-1.675 1.092c-.458.168-1.258.358-2.428.414-1.265.058-1.645.07-4.849.07s-3.584-.012-4.849-.07c-1.17-.056-1.97-.246-2.428-.414a4.92 4.92 0 0 1-1.675-1.092 4.92 4.92 0 0 1-1.092-1.675c-.168-.458-.358-1.258-.414-2.428C2.175 15.747 2.163 15.367 2.163 12s.012-3.584.07-4.849c.056-1.17.246-1.97.414-2.428a4.92 4.92 0 0 1 1.092-1.675 4.92 4.92 0 0 1 1.675-1.092c.458-.168 1.258-.358 2.428-.414C8.416 2.175 8.796 2.163 12 2.163zm0-2.163C8.741 0 8.332.012 7.052.07 5.773.128 4.813.308 4.03.634a7.07 7.07 0 0 0-2.565 1.682A7.07 7.07 0 0 0 .634 4.03C.308 4.813.128 5.773.07 7.052.012 8.332 0 8.741 0 12c0 3.259.012 3.668.07 4.948.058 1.279.238 2.239.564 3.022a7.07 7.07 0 0 0 1.682 2.565 7.07 7.07 0 0 0 2.565 1.682c.783.326 1.743.506 3.022.564C8.332 23.988 8.741 24 12 24s3.668-.012 4.948-.07c1.279-.058 2.239-.238 3.022-.564a7.07 7.07 0 0 0 2.565-1.682 7.07 7.07 0 0 0 1.682-2.565c.326-.783.506-1.743.564-3.022C23.988 15.668 24 15.259 24 12s-.012-3.668-.07-4.948c-.058-1.279-.238-2.239-.564-3.022a7.07 7.07 0 0 0-1.682-2.565A7.07 7.07 0 0 0 19.97.634c-.783-.326-1.743-.506-3.022-.564C15.668.012 15.259 0 12 0z" />
                <path d="M12 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zm0 10.162a3.999 3.999 0 1 1 0-7.998 3.999 3.999 0 0 1 0 7.998zM18.406 4.594a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z" />
              </svg>
            </a>

            {/* Facebook */}
            <a
              href="#"
              className="text-gray-400 hover:text-green-500 transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M22.675 0H1.325C.593 0 0 .593 0 1.326v21.348C0 23.407.593 24 1.325 24h11.495v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.794.143v3.24l-1.918.001c-1.504 0-1.794.715-1.794 1.763v2.31h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.324-.593 1.324-1.326V1.326C24 .593 23.407 0 22.675 0z" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="mt-10 border-t border-gray-700 pt-6 text-center text-gray-400 text-sm">
        &copy; {new Date().getFullYear()} LearnMate. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;

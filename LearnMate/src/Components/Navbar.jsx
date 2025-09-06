import React, { useState, useEffect } from "react";
import logo from "../assets/logo1.png";
import { Link } from "react-router-dom";
import { useFirebase } from "../Context/Firebase";
import { LogOut, Menu, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const firebase = useFirebase();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const nav = () => {
    navigate("/"); // Ensure user is on home page
    // Wait for DOM to render
    setTimeout(() => {
      const element = document.getElementById("courses");
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };
  const AITask = () => {
    navigate("/"); // Ensure user is on home page
    // Wait for DOM to render
    setTimeout(() => {
      const element = document.getElementById("AITASK");
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  async function handleLogOut(e) {
    e.preventDefault();
    try {
      await firebase.signOutUser();
      navigate("/");
      console.log("User logged out successfully");
      setIsMobileMenuOpen(false); // Close mobile menu after logout
    } catch (error) {
      console.error("Error logging out:", error.message);
    }
  }

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="bg-[#EEFBF2] w-full px-3 sm:px-5 py-3 z-5">
      <div className="bg-[#EEFBF2] flex justify-between items-center p-3 px-3 sm:px-5 font-[Open_Sans] border-1 border-gray-300 rounded-full mx-2 sm:mx-7">
        {/* Logo Section */}
        <div className="flex gap-2 sm:gap-4 items-center">
          <Link to={"/"}>
            <img src={logo} alt="" className="w-8 sm:w-10 md:w-12 lg:w-[3vw]" />
          </Link>
          <Link to={"/"}>
            <h1 className="font-bold text-lg sm:text-2xl lg:text-3xl">
              Learn<span className="text-[#2F9355]">Mate</span>
            </h1>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex gap-16">
          <Link
            to="/"
            className="cursor-pointer font-semibold pb-1 border-b-2 border-transparent hover:border-green-500 transition-all duration-300"
          >
            Home
          </Link>
          <ul
            onClick={() => {
              nav();
            }}
            className="cursor-pointer font-semibold pb-1 border-b-2 border-transparent hover:border-green-500 transition-all duration-300"
          >
            All Course
          </ul>
          <ul
            onClick={() => {
              AITask();
            }}
            className="cursor-pointer font-semibold pb-1 border-b-2 border-transparent hover:border-green-500 transition-all duration-300"
          >
            Boost & Planner
          </ul>
          <Link
            to="/subscription"
            className="cursor-pointer font-semibold pb-1 border-b-2 border-transparent hover:border-green-500 transition-all duration-300"
          >
            Upgrade
          </Link>
          {/* <ul className="cursor-pointer font-semibold pb-1 border-b-2 border-transparent hover:border-green-500 transition-all duration-300">
            Pages
          </ul>
          <ul className="cursor-pointer font-semibold pb-1 border-b-2 border-transparent hover:border-green-500 transition-all duration-300">
            Blog
          </ul> */}
          <Link
            to="/contact"
            className="cursor-pointer font-semibold pb-1 border-b-2 border-transparent hover:border-green-500 transition-all duration-300"
          >
            Contact
          </Link>
        </div>

        {/* Desktop Auth Buttons */}
        <div className="hidden lg:flex gap-4 justify-between items-center">
          {firebase.isLoggedIn && (
            <>
              <Link
                to="/profile"
                className="cursor-pointer font-semibold bg-[#FAFFFF] px-5 py-3 border-1 rounded-full border-[#339156] 
                          hover:bg-[#339156] hover:text-white hover:scale-105 transition-all duration-300"
              >
                Profile
              </Link>
              <button
                onClick={handleLogOut}
                className="cursor-pointer font-semibold bg-[#FAFFFF] px-5 py-3 border-1 rounded-full border-[#339156] 
                          hover:bg-[#339156] hover:text-white hover:scale-105 transition-all duration-300"
              >
                Log out
              </button>
            </>
          )}
          {!firebase.isLoggedIn && (
            <>
              <Link
                to="/login"
                className="cursor-pointer font-semibold hover:text-[#2F9355] transition-colors duration-300"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="cursor-pointer font-semibold bg-[#FAFFFF] px-5 py-3 border-1 rounded-full border-[#339156] 
                          hover:bg-[#339156] hover:text-white hover:scale-105 transition-all duration-300"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={toggleMobileMenu}
          className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors duration-300"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-[#EEFBF2] border border-gray-300 rounded-2xl mx-2 sm:mx-7 mt-2 p-4">
          {/* Mobile Navigation Links */}
          <div className="flex flex-col space-y-4 mb-6">
            <Link
              to="/"
              onClick={closeMobileMenu}
              className="cursor-pointer font-semibold py-2 px-4 rounded-lg hover:bg-green-100 transition-colors duration-300"
            >
              Home
            </Link>
            <div
              onClick={() => {
                setIsMobileMenuOpen(false); // close mobile menu if open
                nav();
                // const element = document.getElementById("courses");
                // if (element) {
                //   element.scrollIntoView({ behavior: "smooth" });
                // }
              }}
              className="cursor-pointer font-semibold py-2 px-4 rounded-lg hover:bg-green-100 transition-colors duration-300"
            >
              All Course
            </div>
            <ul
              onClick={() => {
                setIsMobileMenuOpen(false);
                AITask();
              }}
              className="cursor-pointer font-semibold py-2 px-4 rounded-lg hover:bg-green-100 transition-colors duration-300"
            >
              AI Tools & Task Manager
            </ul>
            <Link
              to="/subscription"
              onClick={closeMobileMenu}
              className="cursor-pointer font-semibold py-2 px-4 rounded-lg hover:bg-green-100 transition-colors duration-300"
            >
              Upgrade
            </Link>
            {/* <div className="cursor-pointer font-semibold py-2 px-4 rounded-lg hover:bg-green-100 transition-colors duration-300">
              Pages
            </div>
            <div className="cursor-pointer font-semibold py-2 px-4 rounded-lg hover:bg-green-100 transition-colors duration-300">
              Blog
            </div> */}
            <Link
              to="/contact"
              className="cursor-pointer font-semibold py-2 px-4 rounded-lg hover:bg-green-100 transition-colors duration-300"
            >
              Contact
            </Link>
          </div>

          {/* Mobile Auth Buttons */}
          <div className="flex flex-col space-y-3 border-t border-gray-300 pt-4">
            {firebase.isLoggedIn && (
              <>
                <Link
                  to="/profile"
                  onClick={closeMobileMenu}
                  className="cursor-pointer font-semibold bg-[#FAFFFF] px-4 py-3 border-1 rounded-full border-[#339156] 
                            hover:bg-[#339156] hover:text-white transition-all duration-300 text-center"
                >
                  Profile
                </Link>
                <button
                  onClick={handleLogOut}
                  className="cursor-pointer font-semibold bg-[#FAFFFF] px-4 py-3 border-1 rounded-full border-[#339156] 
                            hover:bg-[#339156] hover:text-white transition-all duration-300 w-full flex items-center justify-center gap-2"
                >
                  <LogOut size={18} />
                  Log out
                </button>
              </>
            )}
            {!firebase.isLoggedIn && (
              <>
                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className="cursor-pointer font-semibold py-3 px-4 text-center hover:text-[#2F9355] transition-colors duration-300"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={closeMobileMenu}
                  className="cursor-pointer font-semibold bg-[#FAFFFF] px-4 py-3 border-1 rounded-full border-[#339156] 
                            hover:bg-[#339156] hover:text-white transition-all duration-300 text-center"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Navbar;

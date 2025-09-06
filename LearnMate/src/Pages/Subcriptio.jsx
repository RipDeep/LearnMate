import React, { useState, useEffect } from "react";
import { Check, Star, Zap, Crown, Rocket } from "lucide-react";
import Navbar from "../Components/Navbar";

function Subscription() {
  const [billingPeriod, setBillingPeriod] = useState("monthly");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedTitle, setSelectedTitle] = useState("");

   useEffect(() => {
    if (selectedCourse) {
      const timer = setTimeout(() => {
        setSelectedCourse(null);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [selectedCourse]);

   useEffect(() => {
    if (selectedTitle) {
      const timer = setTimeout(() => {
        setSelectedTitle(null);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [selectedTitle]);

  const closePopup = () => setSelectedCourse(null);
  const closePopupTitle = () => setSelectedTitle(null);
  const packages = [
    {
      id: "free",
      name: "Free",
      icon: <Star className="w-8 h-8" />,
      price: { monthly: 0, yearly: 0 },
      description: "Perfect for getting started",
      features: [
        "Access to selected free courses",
        "Community support",
        "Basic progress tracking",
        "3 daily AI summaries",
        "5 downloads per month",
        "Standard video quality (480p)",
      ],
      buttonText: "Get Started",
      popular: false,
      gradient: "from-gray-400 to-gray-600",
    },
    {
      id: "basic",
      name: "Basic",
      icon: <Zap className="w-8 h-8" />,
      price: { monthly: 249, yearly: 2499 },
      description: "Great for individual learners",
      features: [
        "Access to 100+ structured courses",
        "Email support",
        "Progress tracking & certificates",
        "Unlimited downloads",
        "6 daily AI summaries",
        "HD video quality (720p)",
        "Mobile app access",
      ],
      buttonText: "Choose Basic",
      popular: false,
      gradient: "from-blue-500 to-blue-700",
    },
    {
      id: "pro",
      name: "Pro",
      icon: <Crown className="w-8 h-8" />,
      price: { monthly: 379, yearly: 3999 },
      description: "Most popular choice",
      features: [
        "Access to 500+ premium courses",
        "Priority support",
        "Advanced study analytics",
        "Unlimited downloads",
        "Full HD video quality (1080p)",
        "15 daily AI summaries",
        "Offline access (mobile & desktop)",
        "Exclusive live webinars",
        "Premium study notes & content",
      ],
      buttonText: "Go Pro",
      popular: true,
      gradient: "from-purple-500 to-purple-700",
    },
    {
      id: "enterprise",
      name: "Enterprise",
      icon: <Rocket className="w-8 h-8" />,
      price: { monthly: 499, yearly: 4999 },
      description: "For teams and organizations",
      features: [
        "Unlimited course access",
        "24/7 dedicated support",
        "Team management dashboard",
        "Custom learning paths",
        "30 daily AI summaries",
        "Detailed progress reports",
        "Integration & API access",
        "White-label solutions",
        "Personal learning consultant",
      ],
      buttonText: "Contact Sales",
      popular: false,
      gradient: "from-emerald-500 to-emerald-700",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Navbar />
      {/* Header */}
      <div className="text-center pt-10 pb-16 px-4">
        <h1 className="md:text-5xl lg:text-5xl font-bold bg-gradient-to-r from-[#2F9355] to-[#2F9355] bg-clip-text text-transparent mb-4 sm:text-sm text-2xl">
          Choose Your Learning Journey
        </h1>
        <p className="md:text-xl lg:text-xl text-lg text-gray-600 max-w-2xl mx-auto mb-8">
          Unlock your potential with Learmate's comprehensive learning platform.
          Start free or choose a plan that fits your goals.
        </p>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center bg-white rounded-full p-1 shadow-lg max-w-xs mx-auto">
          <button
            onClick={() => setBillingPeriod("monthly")}
            className={`px-6 py-2 rounded-full transition-all duration-300 ${
              billingPeriod === "monthly"
                ? "bg-purple-600 text-white shadow-md"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => {
              setBillingPeriod("yearly");
              
            }}
            className={`px-6 py-2 rounded-full transition-all duration-300 relative ${
              billingPeriod === "yearly"
                ? "bg-purple-600 text-white shadow-md"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            Yearly
            <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-7xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className={`relative bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 ${
                pkg.popular ? "ring-4 ring-purple-500 ring-opacity-50" : ""
              }`}
            >
              {pkg.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-gradient-to-r from-purple-500 to-purple-700 text-white px-6 py-2 rounded-full text-sm font-semibold shadow-lg">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="p-8">
                {/* Icon and Header */}
                <div
                  className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${pkg.gradient} flex items-center justify-center text-white mb-6 mx-auto`}
                >
                  {pkg.icon}
                </div>

                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">
                    {pkg.name}
                  </h3>
                  <p className="text-gray-600 mb-4">{pkg.description}</p>

                  <div className="mb-4">
                    <span className="text-4xl font-bold text-gray-900">
                      ₹
                      {billingPeriod === "monthly"
                        ? pkg.price.monthly
                        : pkg.price.yearly}
                    </span>
                    <span className="text-gray-600 ml-2">
                      /{billingPeriod === "monthly" ? "month" : "year"}
                    </span>
                  </div>

                  {billingPeriod === "yearly" && pkg.price.monthly > 0 && (
                    <p className="text-green-600 text-sm font-semibold">
                      Save ₹
                      {(pkg.price.monthly * 12 - pkg.price.yearly).toFixed(0)}{" "}
                      per year
                    </p>
                  )}
                </div>

                {/* Features */}
                <ul className="space-y-3 mb-8">
                  {pkg.features.map((feature, index) => (
                    <li key={index} className="flex items-center">
                      <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <button
                onClick={()=>setSelectedCourse({ title: "all" })}
                
                  className={`w-full py-3 px-6 rounded-xl font-semibold transition-all duration-300 ${
                    pkg.popular
                      ? "bg-gradient-to-r from-purple-500 to-purple-700 text-white hover:from-purple-600 hover:to-purple-800 shadow-lg hover:shadow-xl"
                      : pkg.id === "free"
                      ? "bg-gray-100 text-gray-800 hover:bg-gray-200 border-2 border-gray-200 hover:border-gray-300"
                      : `bg-gradient-to-r ${pkg.gradient} text-white hover:shadow-lg transform hover:scale-105`
                  }`}
                >
                  {pkg.buttonText}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA Section */}
      <div className="bg-gradient-to-r from-[#007B56] to-[#00BA7C] py-16">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold text-white mb-4">
            Still not sure which plan is right for you?
          </h2>
          <p className="text-purple-100 text-lg mb-8">
            Start with our free plan and upgrade anytime. No commitment, cancel
            whenever you want.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
            onClick={()=>setSelectedTitle({ title: "all" })}
            className="bg-white text-[#007C56] px-8 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-colors">
              Start Free Trial
            </button>
            <button
             onClick={()=>setSelectedCourse({ title: "all" })}
            className="border-2 border-white text-white px-8 py-3 rounded-xl font-semibold hover:bg-white hover:text-[#007C56] transition-colors">
              Compare Features
            </button>
          </div>
        </div>
      </div>
      {selectedCourse && (
        <div
          onClick={closePopup}
          className="fixed bottom-5 right-5 w-72 bg-[#00A63E] text-white shadow-xl rounded-xl p-4 z-50 animate-slide-in rounded-tl-none cursor-pointer"
        >
          This Features is Coming Soon
        </div>
      )}
      {selectedTitle && (
        <div
          onClick={closePopupTitle}
          className="fixed bottom-5 right-5 w-72 bg-[#00A63E] text-white shadow-xl rounded-xl p-4 z-50 animate-slide-in rounded-tl-none cursor-pointer"
        >
          You are already on the free trial
        </div>
      )}
    </div>
  );
}

export default Subscription;

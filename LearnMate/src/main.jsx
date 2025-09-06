import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { Routes, Route, BrowserRouter } from "react-router-dom";
import StudyPage from "./Pages/StudyPage.jsx";
import TodayTargetPage from "./Pages/TodayTargetPage.jsx";
import { FirebaseProvider } from "./Context/Firebase.jsx";
import SignupPage from "./Pages/SignupPage.jsx";
import LoginPage from "./Pages/LoginPage.jsx";
import Dashboard from "./Pages/Dashboard.jsx";
import { StudyProvider } from "./Context/StudyContext.jsx";
import ContactPage from "./Pages/ContactPage.jsx";
import Subscription from "./Pages/Subcriptio.jsx";

createRoot(document.getElementById("root")).render(
  <FirebaseProvider>
    <StudyProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/boost" element={<StudyPage />} />
          <Route path="/target" element={<TodayTargetPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/profile" element={<Dashboard />} />
          <Route path="/contact" element={<ContactPage/>} />
          <Route path="/subscription" element={<Subscription/>} />
        </Routes>
      </BrowserRouter>
    </StudyProvider>
  </FirebaseProvider>
);

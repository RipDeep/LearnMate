import React, { useState, useEffect, useMemo, useRef } from "react";
import { useFirebase } from "../Context/Firebase";
import { Activity } from "lucide-react";
import {
  Trophy,
  Target,
  Award,
  Zap,
  Star,
  Calendar,
  TrendingUp,
  BookOpen,
  Clock,
  CheckCircle,
} from "lucide-react";
import imageCompression from "browser-image-compression";
import Navbar from "../Components/Navbar";
import { motion, AnimatePresence } from "framer-motion";

function Dashboard() {
  const [isUploading, setIsUploading] = useState(false);
  const [newBadge, setNewBadge] = useState(null);

  const [userStats, setUserStats] = useState({
    name: "",
    username: "",
    level: 0,
    totalProblems: 0,
    streak: 0,
    rank: 0,
    weeklyGoal: 0,
    weeklyProgress: 0,
    monthlyGoal: 0,
    monthlyProgress: 0,
    averageDaily: 0,
    bestStreak: 0,
    badges: [
      { name: "Problem Solver", icon: "🏆", earned: "2 days ago" },
      { name: "Streak Master", icon: "🔥", earned: "1 week ago" },
      { name: "Algorithm Expert", icon: "⚡", earned: "2 weeks ago" },
      { name: "Speed Demon", icon: "🚀", earned: "1 month ago" },
    ],
  });

  const firebase = useFirebase();
  const [userDetails, setUserDetails] = useState(null);
  const [userData, setUserData] = useState(null);
  const [yearData, setYearData] = useState([]);
  const user = firebase.user;
  const [selectedDate, setSelectedDate] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [activeTab, setActiveTab] = useState("year");

  const getLevelFromStreak = (streak) => {
    if (!streak) return 1;
    if (streak >= 100) return 10;
    if (streak >= 75) return 9;
    if (streak >= 50) return 8;
    if (streak >= 40) return 7;
    if (streak >= 30) return 6;
    if (streak >= 20) return 5;
    if (streak >= 15) return 4;
    if (streak >= 10) return 3;
    if (streak >= 5) return 2;
    return 1;
  };

  const getRankFromStreak = (streak) => {
    if (streak >= 50) return "Master";
    if (streak >= 30) return "Expert";
    if (streak >= 15) return "Intermediate";
    if (streak >= 5) return "Beginner";
    return "Novice";
  };

  const iconMap = {
    activity: <Activity className="w-6 h-6 text-green-500" />,
    zap: <Zap className="w-6 h-6 text-blue-500" />,
    star: <Star className="w-6 h-6 text-purple-500" />,
    award: <Award className="w-6 h-6 text-yellow-500" />,
  };

  // --- Badge definitions ---
  const badgeMilestones = [
    { streak: 25, name: "Streak Starter", icon: "🔥" },
    { streak: 50, name: "Consistency Champ", icon: "🏆" },
    { streak: 100, name: "Master Streak", icon: "⚡" },
    { streak: 200, name: "Legendary Learner", icon: "🚀" },
  ];

  const progressMilestones = [
    { progress: 25, name: "Getting Started", icon: "activity" },
    { progress: 50, name: "Halfway There", icon: "zap" },
    { progress: 75, name: "Almost Master", icon: "star" },
    { progress: 100, name: "Goal Achiever", icon: "award" },
  ];

  useEffect(() => {
    const fetchData = async () => {
      const data = await firebase.getCurrentUserData();
      setUserData(data);
    };

    fetchData();
  }, [firebase]);

  useEffect(() => {
    const fetchUserData = async () => {
      const data = await firebase.getUserCollectionData();
      setUserDetails(data);
    };

    fetchUserData();
  }, [firebase, user]);

  // Generate mock data for demonstration
  useEffect(() => {
    const fetchProgress = async () => {
      if (!firebase.isLoggedIn) return;

      const progressRecords = await firebase.getDailyProgress();

      // Transform Firestore records → yearData format
      const transformed = progressRecords.map((entry) => ({
        date: entry.date,
        problems: entry.completedTasks || 0,
        progressPercentage: entry.progressPercentage || 0, // ✅ keep percentage
        progress: Math.min(4, Math.floor((entry.completedTasks || 0) / 2)),
        isToday: entry.date === new Date().toISOString().split("T")[0],
      }));

      // Make sure we still fill in "missing days" with 0 activity
      const today = new Date();
      const days = [];
      for (let i = 364; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateStr = [
          date.getFullYear(),
          String(date.getMonth() + 1).padStart(2, "0"),
          String(date.getDate()).padStart(2, "0"),
        ].join("-");

        const found = transformed.find((d) => d.date === dateStr);
        days.push(
          found || {
            date: dateStr,
            problems: 0,
            progress: 0,
            isToday: dateStr === today.toISOString().split("T")[0],
          }
        );
      }

      setYearData(days);
    };

    fetchProgress();
  }, [firebase]);

  useEffect(() => {
    if (!user) return;

    const fetchUserStats = async () => {
      const details = await firebase.getUserDetails();
      if (details) {
        const calculatedLevel = getLevelFromStreak(details.currentStreak || 0);
        const calculatedRank = getRankFromStreak(details.currentStreak || 0);

        setUserStats((prev) => ({
          ...prev,
          streak: details.currentStreak || 0,
          bestStreak: details.maxStreak || 0,
          level: calculatedLevel,
          rank: calculatedRank,
          averageDaily: details.avgPerformance || 0,
          name: user.displayName || "Anonymous",
          username: user.email?.split("@")[0] || "user",
        }));
      }
    };

    fetchUserStats();
  }, [user]);

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const getProgressColor = (percentage) => {
  if (percentage >= 80) return "bg-green-600 border-green-700";   // 80–100% (deep forest green)
  if (percentage >= 60) return "bg-green-400 border-green-500";   // 60–79% (emerald green)
  if (percentage >= 40) return "bg-green-300 border-green-400";   // 40–59% (fresh green)
  if (percentage >= 20) return "bg-green-200 border-green-300";   // 20–39% (lime green)
  if (percentage > 0)   return "bg-green-100 border-green-200";   // 1–19% (mint green)
  return "bg-gray-200 border-gray-300";                           // 0% (neutral gray)
};


  const getProgressIntensity = (percentage) => {
    if (percentage >= 80) return "Very High";
    if (percentage >= 60) return "High";
    if (percentage >= 40) return "Moderate";
    if (percentage > 0) return "Light";
    return "No activity";
  };

  // ---- FIX 1: Build monthsData (was undefined) ----
  const monthsData = useMemo(() => {
    if (!yearData || yearData.length === 0) return [];

    // Group by year-month using the YYYY-MM-DD string (avoid Date parsing)
    const byMonth = new Map();
    yearData.forEach((day) => {
      const [yStr, mStr] = day.date.split("-").map(Number); // [YYYY, MM, DD]
      const year = yStr;
      const month = mStr - 1; // JS months 0..11
      const key = `${year}-${month}`;
      if (!byMonth.has(key)) {
        byMonth.set(key, { year, month, name: months[month], days: [] });
      }
      byMonth.get(key).days.push(day);
    });

    // sort by year/month ascending and take last 12
    const arr = Array.from(byMonth.values()).sort((a, b) =>
      a.year === b.year ? a.month - b.month : a.year - b.year
    );
    return arr.slice(-12);
  }, [yearData]);

  const { getDailyProgress } = useFirebase();
  const [yearlyStats, setYearlyStats] = useState({
    avgProgress: 0,
  });

  useEffect(() => {
    const fetchProgress = async () => {
      if (!firebase.isLoggedIn) return;

      // 1️⃣ Fetch daily progress
      const progressRecords = await firebase.getDailyProgress();

      // 2️⃣ Transform records to match your structure
      const transformed = progressRecords.map((entry) => ({
        date: entry.date,
        problems: entry.completedTasks || 0,
        progressPercentage: entry.progressPercentage || 0,
        progress: Math.min(4, Math.floor((entry.completedTasks || 0) / 2)),
        isToday: entry.date === new Date().toISOString().split("T")[0],
      }));

      // 3️⃣ Fill 365 days for the year
      const today = new Date();
      const days = [];
      for (let i = 364; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateStr = [
          date.getFullYear(),
          String(date.getMonth() + 1).padStart(2, "0"),
          String(date.getDate()).padStart(2, "0"),
        ].join("-");

        const found = transformed.find((d) => d.date === dateStr);
        days.push(
          found || {
            date: dateStr,
            problems: 0,
            progress: 0,
            isToday: dateStr === today.toISOString().split("T")[0],
          }
        );
      }

      setYearData(days);

      // 4️⃣ Calculate streaks
      const calculateCurrentStreak = (days) => {
        let streak = 0;
        const todayStr = new Date().toISOString().split("T")[0];
        let lastIndex = days.length - 1;

        if (days[lastIndex].date === todayStr && days[lastIndex].problems > 0) {
          lastIndex = days.length - 1;
        } else if (days[lastIndex].date === todayStr) {
          lastIndex = days.length - 2;
        }

        for (let i = lastIndex; i >= 0; i--) {
          if (days[i]?.problems > 0) streak++;
          else break;
        }

        return streak || 0;
      };

      const calculateBestStreak = (days) => {
        let best = 0,
          current = 0;
        days.forEach((d) => {
          if (d.problems > 0) {
            current++;
            best = Math.max(best, current);
          } else {
            current = 0;
          }
        });
        return best;
      };

      const currentStreak = calculateCurrentStreak(days);
      const bestStreak = calculateBestStreak(days);

      // 5️⃣ Level & Rank functions
      const getLevelFromStreak = (streak) => {
        if (!streak) return 1;
        if (streak >= 100) return 10;
        if (streak >= 75) return 9;
        if (streak >= 50) return 8;
        if (streak >= 40) return 7;
        if (streak >= 30) return 6;
        if (streak >= 20) return 5;
        if (streak >= 15) return 4;
        if (streak >= 10) return 3;
        if (streak >= 5) return 2;
        return 1;
      };

      const getRankFromStreak = (streak) => {
        if (streak >= 50) return "Master";
        if (streak >= 30) return "Expert";
        if (streak >= 15) return "Intermediate";
        if (streak >= 5) return "Beginner";
        return "Novice";
      };

      // 6️⃣ Update userStats in one go
      const level = getLevelFromStreak(activeDays);
      const rank = getRankFromStreak(activeDays);

      setUserStats((prev) => ({
        ...prev,
        streak: currentStreak,
        bestStreak,
        level: level,
        rank : rank,
        name: firebase.user?.displayName || "Anonymous",
        username: firebase.user?.email?.split("@")[0] || "user",
        totalProblems: days.reduce((sum, d) => sum + d.problems, 0),
      }));

      // 7️⃣ Save streaks to Firestore once
      if (firebase.user) {
        await firebase.saveUserDetailsExtra(firebase.user.uid, {
          currentStreak: currentStreak,

          maxStreak: bestStreak,
        });
      }

      // Debugging
    };

    fetchProgress();
  }, [firebase]);

 useEffect(() => {
  if (!yearData || yearData.length === 0) return;

  // Only active days (problems > 0)
  const activeDays = yearData.filter((d) => d.problems > 0);

  if (activeDays.length === 0) {
    setYearlyStats({ avgProgress: 0 });
    return;
  }

  // Sum of percentages of only active days
  const totalPercentage = activeDays.reduce(
    (acc, d) => acc + (d.progressPercentage || 0),
    0
  );

  // Average progress over active days
  const avgProgress = totalPercentage / activeDays.length;

  setYearlyStats({ avgProgress });
}, [yearData]);



  // ---- FIX 2: Provide getWeeksForMonth (was undefined) ----
  const getWeeksForMonth = (monthDays, weekStart = 1) => {
    if (!monthDays || monthDays.length === 0) return [];

    // derive year/month from the first day's string (safe, no timezone)
    const [yStr, mStr] = monthDays[0].date.split("-");
    const y = Number(yStr);
    const m = Number(mStr) - 1; // 0-based

    // map for quick lookup
    const byDate = new Map(monthDays.map((d) => [d.date, d]));

    // last day number (UTC safe)
    const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    // weekday of the 1st (0=Sun .. 6=Sat) using UTC to avoid tz-shift
    const firstWeekday = new Date(Date.UTC(y, m, 1)).getUTCDay();
    // number of leading blanks for chosen weekStart
    const leadingBlanks = (firstWeekday - weekStart + 7) % 7;

    const weeks = [];
    let currentWeek = [];

    // add leading nulls
    for (let i = 0; i < leadingBlanks; i++) currentWeek.push(null);

    // iterate days of month and push into weeks aligned to weekStart
    for (let day = 1; day <= lastDay; day++) {
      // build date string manually (no toISOString)
      const dateStr = `${y}-${String(m + 1).padStart(2, "0")}-${String(
        day
      ).padStart(2, "0")}`;

      const cell = byDate.get(dateStr) || {
        date: dateStr,
        progress: 0,
        problems: 0,
        isToday: dateStr === new Date().toISOString().split("T")[0],
      };

      currentWeek.push(cell);

      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }

    // trailing nulls if last week incomplete
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null);
      weeks.push(currentWeek);
    }

    return weeks;
  };

  // Calculate weekly data for better visualization
  const getWeeklyData = () => {
    const weeks = [];
    const weekDays = [];

    yearData.forEach((day, index) => {
      weekDays.push(day);

      if (weekDays.length === 7 || index === yearData.length - 1) {
        const weekTotal = weekDays.reduce((sum, d) => sum + d.problems, 0);
        const weekAvg = weekTotal / weekDays.length;
        weeks.push({
          days: [...weekDays],
          total: weekTotal,
          average: weekAvg,
          startDate: weekDays[0]?.date,
          endDate: weekDays[weekDays.length - 1]?.date,
        });
        weekDays.length = 0;
      }
    });

    return weeks.slice(-52); // Last 52 weeks
  };

  const getDayOfWeek = (dateStr) => new Date(dateStr).getDay();

  const getWeeksInYear = () => {
    const weeks = [];
    let currentWeek = [];

    yearData.forEach((day, index) => {
      const dayOfWeek = getDayOfWeek(day.date);

      if (index === 0) {
        for (let i = 0; i < dayOfWeek; i++) {
          currentWeek.push(null);
        }
      }

      currentWeek.push(day);

      if (currentWeek.length === 7) {
        weeks.push([...currentWeek]);
        currentWeek = [];
      }
    });

    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push(null);
      }
      weeks.push(currentWeek);
    }

    return weeks;
  };
  const intensityLevels = [0, 20, 40, 60, 80, 100]; // % ranges

  // Goals (can later be saved in Firestore if needed)
  const weeklyGoal = 25;
  const monthlyGoal = 60;
  const weeks = getWeeksInYear();
  const weeklyData = getWeeklyData();
  const recentWeeks = weeklyData.slice(-12); // Last 12 weeks

  // Calculate some insights
  const totalProblemsThisYear = yearData.reduce(
    (sum, day) => sum + day.problems,
    0
  );
  const activeDays = yearData.filter((day) => day.problems > 0).length;
  const averagePerActiveDay =
    activeDays > 0 ? (totalProblemsThisYear / activeDays).toFixed(1) : 0;

  // Calculate solved problems dynamically
  // helper: get ISO week number (Mon–Sun based)

  const [badgeQueue, setBadgeQueue] = useState([]);
  const [currentBadges, setCurrentBadges] = useState([]);
  const [allBadges, setAllBadges] = useState([]);

  // define first
  const getWeekNumber = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 4 - (d.getDay() || 7));
    const yearStart = new Date(d.getFullYear(), 0, 1);
    return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  };

  // --- Calculate solved problems ---
  const shownIdsRef = useRef(new Set());
  const currentWeek = getWeekNumber(new Date());
  const currentYear = new Date().getFullYear();

  const weeklySolved = yearData
    .filter((d) => {
      const dDate = new Date(d.date);
      return (
        dDate.getFullYear() === currentYear &&
        getWeekNumber(dDate) === currentWeek
      );
    })
    .reduce((sum, d) => sum + d.problems, 0);

  const monthlySolved = yearData
    .filter((d) => {
      const dDate = new Date(d.date);
      return (
        dDate.getFullYear() === currentYear &&
        dDate.getMonth() === new Date().getMonth()
      );
    })
    .reduce((sum, d) => sum + d.problems, 0);

  const weeklyProgressPercent = Math.min(
    100,
    (weeklySolved / weeklyGoal) * 100
  );
  const monthlyProgressPercent = Math.min(
    100,
    (monthlySolved / monthlyGoal) * 100
  );

  // --- Badge sync ---
  useEffect(() => {
    if (!user || !yearData?.length) return;
    let isMounted = true;

    const syncBadges = async () => {
      // --- Calculate streaks ---
      let currentStreak = 0;
      let bestStreak = 0;
      let tempStreak = 0;

      for (let i = 0; i < yearData.length; i++) {
        if (yearData[i].problems > 0) {
          tempStreak++;
          bestStreak = Math.max(bestStreak, tempStreak);
        } else {
          tempStreak = 0;
        }
      }
      for (let i = yearData.length - 1; i >= 0; i--) {
        if (yearData[i].problems > 0) currentStreak++;
        else break;
      }

      if (!isMounted) return;

      setUserStats((prev) => ({
        ...prev,
        streak: currentStreak,
        bestStreak,
        level: getLevelFromStreak(currentStreak),
        rank: getRankFromStreak(currentStreak),
      }));

      // --- Dynamic badges ---
      const dynamicStreakBadges = badgeMilestones
        .filter((b) => bestStreak >= b.streak)
        .map((b) => ({
          ...b,
          earned: `${b.streak} day${b.streak > 1 ? "s" : ""} max streak`,
        }));

      const progress = yearlyStats?.avgProgress || 0;
      const dynamicProgressBadges = progressMilestones
        .filter((b) => progress >= b.progress)
        .map((b) => ({ ...b, earned: `${b.progress}% yearly progress` }));

      const badgesToSave = [...dynamicStreakBadges, ...dynamicProgressBadges];

      // --- Fetch old badges ---
      const oldBadges = await firebase.getUserBadges(user.uid);
      console.log("OLDDDDDDD", oldBadges);

      // --- Filter only truly new badges ---
      const newlyUnlocked = badgesToSave.filter(
        (b) => !oldBadges.some((ob) => ob.name === b.name)
      );
      console.log("NEWWWW", newlyUnlocked);

      if (newlyUnlocked.length > 0) {
        // Save & update once
        await Promise.all(
          newlyUnlocked.map((badge) => firebase.saveUserBadge(user.uid, badge))
        );

        // Immediately merge with oldBadges to avoid flicker
        const updated = [...oldBadges, ...newlyUnlocked];
        if (isMounted) {
          setAllBadges(updated);

          // Queue new ones for popup
          setBadgeQueue((prev) => {
            const combined = [...prev, ...newlyUnlocked];
            // Deduplicate by badge name
            return combined.filter(
              (b, i, arr) => arr.findIndex((x) => x.name === b.name) === i
            );
          });
        }
      } else {
        if (isMounted) setAllBadges(oldBadges);
      }
    };

    syncBadges();

    return () => {
      isMounted = false;
    };
  }, [user?.uid, yearData?.length, yearlyStats?.avgProgress]);

  // --- Show popups ---
  // --- Show popups ---
  useEffect(() => {
    if (badgeQueue.length > 0 && currentBadges.length === 0) {
      // Take the *first* badge (or 2 if you want multiple at once)
      const nextBadges = badgeQueue.slice(0, 2);
      setCurrentBadges(nextBadges);

      // Remove them from the queue
      setBadgeQueue((prev) => prev.slice(nextBadges.length));
    }
  }, [badgeQueue, currentBadges]);

  const handleClosePopup = () => {
    setCurrentBadges([]); // clear current
  };

  useEffect(() => {
    if (currentBadges.length > 0) {
      const timer = setTimeout(() => {
        setCurrentBadges([]); // dismiss automatically
      }, 50000); // 5s like Windows toast
      return () => clearTimeout(timer);
    }
  }, [currentBadges]);

  // --- BadgePopup component ---
  function BadgePopup({ badges, onClose }) {
    if (!badges || badges.length === 0) return null;
    console.log("POPUP");

    return (
      // 👈 you missed this
      <AnimatePresence>
        <motion.div
          key="badge-popup"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="fixed inset-0 z-[9999] flex justify-center items-center bg-black/40 backdrop-blur-sm"
        >
          <div className="w-[22rem] bg-white/90 backdrop-blur-xl shadow-2xl rounded-3xl p-6 border border-white/40">
            {/* Title */}
            <h2 className="text-xl font-bold flex items-center gap-2 text-gray-800 text-center justify-center">
              🎉 Achievement Unlocked!
            </h2>

            {/* Badges */}
            <div className="flex mt-5 gap-4 justify-center">
              {badges.map((badge, idx) => (
                <motion.div
                  key={`${badge.name}-${idx}`}
                  whileHover={{ scale: 1.1, rotate: 2 }}
                  className="flex flex-col items-center flex-1"
                >
                  <div
                    className="w-16 h-16 flex items-center justify-center 
                             rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 
                             shadow-lg text-white text-3xl mb-3"
                  >
                    {typeof badge.icon === "string" && iconMap[badge.icon]
                      ? iconMap[badge.icon]
                      : badge.icon}
                  </div>
                  <p className="font-semibold text-sm text-gray-800">
                    {badge.name}
                  </p>
                  <p className="text-xs text-gray-500">{badge.earned}</p>
                </motion.div>
              ))}
            </div>

            {/* Button */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              className="mt-6 w-full bg-gradient-to-r from-blue-600 to-indigo-600 
                      text-white text-sm px-4 py-2 rounded-xl shadow-md 
                      hover:shadow-lg transition-all"
            >
              Dismiss 🚀
            </motion.button>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  const [isOpen, setIsOpen] = useState(false);
  const [username, setUsername] = useState(); // default name

  useEffect(() => {
    if (!userDetails || !user) return; // wait for both

    // console.log("userDetails:", userDetails);
    // console.log("user:", user);

    setUsername(userDetails.name || user.email?.split("@")[0] || "user");
  }, [userDetails, user]);

  const [profilePic, setProfilePic] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [popupPreview, setPopupPreview] = useState(null); // only for popup

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedFile(file);

    const reader = new FileReader();
    reader.onloadend = () => setPopupPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!selectedFile && !username) return;

    try {
      setLoading(true);

      let profilePicUrl = userDetails?.profilePic || user?.photoURL;

      if (selectedFile) {
        profilePicUrl = await firebase.handleProfilePictureUpload(selectedFile);
        setPreview(profilePicUrl);
        setProfilePic(profilePicUrl);
        setSelectedFile(null);
        setPopupPreview(profilePicUrl);
      }

      // Update 'userDetails'
      await firebase.saveUserDetailsExtra(user.uid, {
        name: username,
        profilePic: profilePicUrl,
      });

      // ✅ Update 'users' with photoURL
      await firebase.saveUserDetails(
        user.uid,
        username, // name
        user.email, // email
        profilePicUrl, // photoURL
        user.password || null // optional password
      );

      setUserDetails((prev) => ({
        ...prev,
        name: username,
        profilePic: profilePicUrl,
      }));

      setIsOpen(false);
      console.log("Profile updated with picture in both collections!");
    } catch (err) {
      console.error("Error updating profile:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchProfilePic = async () => {
      if (!user) return;

      // Fetch extra user details from Firestore
      const details = await firebase.getUserDetails();
      if (details?.profilePic) {
        setPreview(details.profilePic); // Show profile pic on refresh
      }
    };

    fetchProfilePic();
  }, [user]);

  const dynamicStreakBadges = badgeMilestones
    .filter((b) => userStats.bestStreak >= b.streak)
    .map((b) => ({
      ...b,
      earned: `${b.streak} day${b.streak > 1 ? "s" : ""} max streak`,
    }));

  useEffect(() => {
    const syncBadges = async () => {
      if (!user) return;

      // ✅ Streak badges → based on MAX streak
      const dynamicStreakBadges = badgeMilestones
        .filter((b) => userStats.bestStreak >= b.streak)
        .map((b) => ({
          ...b,
          earned: `${b.streak} day${b.streak > 1 ? "s" : ""} max streak`,
        }));

      // ✅ Progress badges → based on yearly avg progress
      const dynamicProgressBadges = progressMilestones
        .filter((b) => yearlyStats.avgProgress >= b.progress)
        .map((b) => ({
          ...b,
          earned: `${b.progress}% yearly progress`,
        }));

      const badgesToSave = [...dynamicStreakBadges, ...dynamicProgressBadges];

      // Save to Firestore
      for (const badge of badgesToSave) {
        await firebase.saveUserBadge(user.uid, badge);
      }

      // Fetch updated badges
      const storedBadges = await firebase.getUserBadges(user.uid);
      setAllBadges(storedBadges);
    };

    syncBadges();
  }, [userStats, yearlyStats, user]);

  const yearlyStatsMap = yearData.reduce((acc, d) => {
    const dDate = new Date(d.date);
    const year = dDate.getFullYear();

    if (!acc[year]) {
      acc[year] = { totalProblems: 0, activeDays: 0 };
    }

    acc[year].totalProblems += d.problems;
    if (d.problems > 0) acc[year].activeDays += 1;

    return acc;
  }, {});

  const yearlyStatsArray = Object.entries(yearlyStatsMap).map(
    ([year, stats]) => {
      const avgProgress =
        stats.activeDays > 0
          ? (stats.totalProblems / stats.activeDays) * 100
          : 0;

      return { year: Number(year), avgProgress };
    }
  );

  const currentYearData = yearData.filter((d) => {
    return new Date(d.date).getFullYear() === currentYear;
  });

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Learning Dashboard
            </h1>
            <p className="text-gray-600">
              Track your progress, maintain streaks, and achieve your goals
            </p>
          </div>

          {/* Enhanced User Profile Section */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
            {/* Profile Card */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="text-center mb-4">
                <div className="w-20 h-20 relative rounded-full mx-auto mb-3">
                  {preview || userDetails?.profilePic ? (
                    <img
                      src={preview || userDetails.profilePic}
                      alt="Profile"
                      className="w-20 h-20 object-cover rounded-full"
                    />
                  ) : userDetails?.name ? (
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                      {userDetails.name
                        .split(" ")
                        .filter(Boolean)
                        .map((n) => n[0].toUpperCase())
                        .slice(0, 2)
                        .join("")}
                    </div>
                  ) : (
                    <div className="w-20 h-20 bg-gray-200 animate-pulse rounded-full"></div>
                  )}
                </div>

                <div
                  onClick={() => setIsOpen(true)}
                  className="flex justify-center items-center cursor-pointer"
                >
                  {/* Icon */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-black"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15.232 5.232l3.536 3.536M9 11l3.536 3.536m0 0L21 6l-3.536-3.536a2 2 0 00-2.828 0L9 11z"
                    />
                  </svg>

                  {/* Text */}
                  <span className="font-semibold text-gray-700 hover:text-green-600 transition-colors duration-200">
                    Edit Profile
                  </span>
                </div>

                <h2 className="text-xl font-bold text-gray-900">
                  {userDetails ? userDetails.name : "Anyone"}
                </h2>
                <p className="text-gray-600 text-sm">@{userStats.username}</p>
                <div className="flex items-center justify-center space-x-2 mt-2">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  <span className="text-sm font-medium text-gray-700">
                    Level {userStats?.level || 0}
                  </span>
                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                    {userStats?.rank || "loading..."}
                  </span>
                </div>
              </div>
            </div>

            {/* Key Stats Cards */}
            <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl shadow-sm border p-4 hover:shadow-md transition-shadow items-center">
                <div className="flex flex-col justify-center items-center space-x-3">
                  <div className="p-3 bg-green-100 rounded-lg  mb-5 ">
                    <Trophy className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="flex flex-col justify-center items-center">
                    <p className="text-xs sm:text-sm md:text-base lg:text-xs text-gray-500 uppercase tracking-wide text-center mb-4">
                      Average progress of the year
                    </p>

                    <p className="text-2xl font-bold text-gray-900 mb-2">
                      {yearlyStats.avgProgress.toFixed(1)}%
                    </p>
                    <p className="text-xs text-green-600">
                      based on active days
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border p-4 hover:shadow-md transition-shadow">
                <div className="flex flex-col justify-center items-center space-x-3">
                  <div className="p-3 bg-orange-100 rounded-lg mb-5">
                    <Zap className="w-6 h-6 text-orange-600" />
                  </div>
                  <div className="flex flex-col justify-center items-center">
                    <p className="text-xs sm:text-sm md:text-base lg:text-xs text-gray-500 uppercase tracking-wide text-center mb-3">
                      Current Streak
                    </p>
                    <p className="text-2xl font-bold text-gray-900 mb-2">
                      {userStats.streak}
                    </p>
                    <p className="text-xs text-gray-600">
                      Best: {userStats.bestStreak} days
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border p-4 hover:shadow-md transition-shadow">
                <div className="flex flex-col justify-center items-center space-x-3">
                  <div className="p-3 bg-orange-100 rounded-lg mb-5">
                    <Calendar className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex flex-col justify-center items-center">
                    <p className="text-xs sm:text-sm md:text-base lg:text-xs text-gray-500 uppercase tracking-wide text-center mb-3">
                      Active Days
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {activeDays}
                    </p>
                    <p className="text-xs text-blue-600">
                      {((activeDays / 365) * 100).toFixed(0)}% of year
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border p-4 hover:shadow-md transition-shadow">
                <div className="flex flex-col justify-center items-center space-x-3">
                  <div className="p-3 bg-orange-100 rounded-lg mb-5">
                    <TrendingUp className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="flex flex-col justify-center items-center">
                    <p className="text-xs sm:text-sm md:text-base lg:text-xs text-gray-500 uppercase tracking-wide text-center mb-3">
                      Daily Average
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {averagePerActiveDay}
                    </p>
                    <p className="text-xs text-purple-600">per active day</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Progress Goals Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Weekly Goal */}
            <div className="bg-white rounded-xl shadow-sm border p-6 mb-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Weekly Goal
                </h3>
                <span className="text-2xl font-bold text-blue-600">
                  {weeklyProgressPercent.toFixed(0)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${weeklyProgressPercent}%` }}
                />
              </div>
            </div>

            {/* Monthly Goal */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Monthly Goal
                </h3>
                <span className="text-2xl font-bold text-green-600">
                  {monthlyProgressPercent.toFixed(0)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                <div
                  className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${monthlyProgressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Enhanced Progress Tracking Section */}
          <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-1">
                  Learning Activity
                </h3>
                <p className="text-gray-600">
                  Your daily practice patterns over the past year
                </p>
              </div>

              {/* View Toggle */}
              <div className="mt-4 sm:mt-0">
                <div className="bg-gray-100 p-1 rounded-lg flex">
                  <button
                    onClick={() => setActiveTab("year")}
                    className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
                      activeTab === "year"
                        ? "bg-white text-gray-900 shadow-sm"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    Year View
                  </button>
                </div>
              </div>
            </div>

            {activeTab === "year" && (
              <>
                {/* Intensity Legend */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 p-4 bg-gray-50 rounded-lg">
                  <div className="mb-3 sm:mb-0">
                    <h4 className="text-sm font-medium text-gray-700 mb-1">
                      Activity Intensity
                    </h4>
                    <div className="flex items-center space-x-2 text-xs text-gray-600">
                      <span>Less</span>
                      <div className="flex space-x-1">
                        {intensityLevels.map((percent) => (
                          <div
                            key={percent}
                            className={`w-4 h-4 rounded border ${getProgressColor(
                              percent
                            )} transition-transform hover:scale-110`}
                            title={`${getProgressIntensity(percent)} activity`}
                          />
                        ))}
                      </div>
                      <span>More</span>
                    </div>
                  </div>
                  <div className="text-sm flex justify-end w-full text-gray-600">
                    <span className="font-medium"> {activeDays}</span>
                    <span className="ml-1"> active days</span>
                  </div>
                </div>

                {/* Monthly Progress Chart */}
                <div className="overflow-x-auto">
                  <div className="min-w-max pb-4">
                    {/* Day labels */}
                    <div className="flex mb-4">
                      {/* Months as separate divs */}
                      <div className="flex space-x-0">
                        {monthsData.map((monthData) => {
                          const monthWeeks = getWeeksForMonth(monthData.days);

                          return (
                            <div
                              key={`${monthData.year}-${monthData.month}`}
                              className="bg-white border-gray-300 rounded-lg p-3 hover:shadow-md transition-shadow"
                            >
                              {/* Month header */}
                              <div className="text-center mb-3">
                                <h4 className="text-sm font-semibold text-gray-900">
                                  {monthData.name}
                                </h4>
                                <p className="text-xs text-gray-500">
                                  {monthData.year}
                                </p>
                              </div>

                              {/* Month grid */}
                              <div className="flex space-x-1">
                                {monthWeeks.map((week, weekIndex) => (
                                  <div
                                    key={weekIndex}
                                    className="flex flex-col space-y-1"
                                  >
                                    {week.map((day, dayIndex) => (
                                      <div
                                        key={`${weekIndex}-${dayIndex}`}
                                        className={`w-4 h-4 rounded border cursor-pointer transition-all duration-200 hover:scale-110 hover:shadow-md ${
                                          day
                                            ? `${getProgressColor(
                                                day.progressPercentage || 0
                                              )} ${
                                                day.isToday
                                                  ? "ring-2 ring-blue-500 ring-offset-1"
                                                  : ""
                                              }`
                                            : "bg-gray-50 border-gray-200 opacity-30"
                                        }`}
                                        onMouseEnter={(e) => {
                                          if (day) {
                                            setSelectedDate(day);
                                            setTooltipPos({
                                              x: e.clientX + 10,
                                              y: e.clientY - 10,
                                            });
                                          }
                                        }}
                                        onMouseMove={(e) => {
                                          if (day) {
                                            setTooltipPos({
                                              x: e.clientX + 10,
                                              y: e.clientY - 10,
                                            });
                                          }
                                        }}
                                        onMouseLeave={() =>
                                          setSelectedDate(null)
                                        }
                                      />
                                    ))}
                                  </div>
                                ))}
                              </div>

                              {/* Month summary */}
                              <div className="mt-3 pt-2 border-t border-gray-100">
                                <div className="text-center">
                                  <div className="text-xs text-gray-400 mt-1">
                                    {
                                      monthData.days.filter(
                                        (day) => day.problems > 0
                                      ).length
                                    }{" "}
                                    active days
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Additional info */}
                    <div className="mt-6 pt-4 border-t border-gray-200">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-sm text-gray-600">
                        <div className="flex items-center space-x-4 mb-2 sm:mb-0">
                          <div className="flex items-center space-x-1">
                            <div className="w-4 h-4 rounded border ring-2 ring-blue-400 bg-gray-100"></div>
                            <span>Today</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <div className="w-4 h-4 rounded border bg-gray-50 border-gray-200 opacity-30"></div>
                            <span>No data</span>
                          </div>
                        </div>
                        <div className="text-xs">
                          Rolling 365-day window • Updates daily at midnight
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === "weeks" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-blue-50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {recentWeeks
                        .slice(-4)
                        .reduce((sum, w) => sum + w.total, 0)}
                    </div>
                    <div className="text-sm text-blue-700">Last 4 weeks</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {Math.max(...recentWeeks.map((w) => w.total))}
                    </div>
                    <div className="text-sm text-green-700">Best week</div>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {(
                        recentWeeks.reduce((sum, w) => sum + w.total, 0) /
                        (recentWeeks.length || 1)
                      ).toFixed(1)}
                    </div>
                    <div className="text-sm text-purple-700">
                      Weekly average
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-lg font-semibold text-gray-900">
                    Recent Weekly Performance
                  </h4>
                  {recentWeeks
                    .slice(-8)
                    .reverse()
                    .map((week) => {
                      const startDate = new Date(week.startDate);
                      const endDate = new Date(week.endDate);
                      const weekLabel = `${
                        startDate.getMonth() + 1
                      }/${startDate.getDate()} - ${
                        endDate.getMonth() + 1
                      }/${endDate.getDate()}`;
                      const maxWeeklyTotal = Math.max(
                        ...recentWeeks.map((w) => w.total)
                      );

                      return (
                        <div
                          key={week.startDate}
                          className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg"
                        >
                          <div className="w-20 text-sm text-gray-600">
                            {weekLabel}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <div className="flex-1 bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                                  style={{
                                    width: `${
                                      maxWeeklyTotal > 0
                                        ? (week.total / maxWeeklyTotal) * 100
                                        : 0
                                    }%`,
                                  }}
                                ></div>
                              </div>
                              <div className="w-12 text-right text-sm font-medium text-gray-900">
                                {week.total}
                              </div>
                            </div>
                          </div>
                          <div className="w-16 text-right text-xs text-gray-500">
                            {week.average.toFixed(1)}/day
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Enhanced Tooltip */}
            {selectedDate && (
              <div
                className="fixed z-50 p-3 bg-white text-gray-900 rounded-lg shadow-lg border max-w-xs pointer-events-none"
                style={{
                  top: tooltipPos.y,
                  left: tooltipPos.x,
                  transform: "translateY(-100%)",
                }}
              >
                <div className="font-medium text-gray-900 mb-1">
                  {new Date(selectedDate.date).toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                  {selectedDate.isToday && (
                    <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                      Today
                    </span>
                  )}
                </div>
                <div className="text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />

                    {/* ✅ Show percentage instead of problems */}
                    <span>
                      {selectedDate.progressPercentage || 0}% completed
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-gray-500">
                    Activity:{" "}
                    {getProgressIntensity(selectedDate.progressPercentage)}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Enhanced Achievements Section */}
          <div className="p-6 bg-gray-50 rounded-xl shadow-md border-1">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  Achievements & Badges
                </h3>
                <p className="text-gray-500 mt-1">
                  Milestones unlocked on your learning journey
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-purple-600">
                  {allBadges.length}
                </div>
                <div className="text-sm text-gray-500">Total badges</div>
              </div>
            </div>

            {/* Achievements and badges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-2 sm:px-4 lg:px-0">
              {allBadges.map((badge, index) => (
                <div
                  key={index}
                  className="relative flex flex-col sm:flex-row items-center sm:items-start space-y-3 sm:space-y-0 sm:space-x-4 p-5 bg-white rounded-2xl shadow-sm hover:shadow-lg transition-shadow duration-300"
                >
                  {/* Ribbon for new badge */}
                  {badge.isNew && (
                    <div className="absolute top-0 right-0 bg-purple-600 text-white text-xs px-2 py-1 rounded-bl-lg">
                      New
                    </div>
                  )}

                  {/* Icon Circle */}
                  <div className="flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-purple-100 to-purple-200 rounded-full flex items-center justify-center text-2xl sm:text-3xl">
                    {iconMap[badge.icon]}
                  </div>

                  {/* Badge Info */}
                  <div className="flex-1 text-center sm:text-left">
                    <h4 className="font-semibold text-gray-900 text-lg sm:text-xl">
                      {badge.name}
                    </h4>
                    <p className="text-sm text-gray-500 mt-1">
                      Earned {badge.earned}
                    </p>
                  </div>

                  {/* Award Icon */}
                  <div className="mt-2 sm:mt-0 p-3 bg-yellow-100 rounded-full flex items-center justify-center">
                    <Award className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-600" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <>
        {/* Edit Profile Button */}

        {/* Modal */}
        {isOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white rounded-xl p-6 w-[90vw] max-w-md relative">
              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>

              <h2 className="text-xl font-bold mb-4">Edit Profile</h2>

              {/* Profile Picture Preview */}
              <div className="flex justify-center mb-4">
                {popupPreview || popupPreview?.photoURL ? (
                  <img
                    src={popupPreview}
                    alt="Profile"
                    className="w-20 h-20 object-cover rounded-full"
                  />
                ) : preview || user?.photoURL ? (
                  <img
                    src={preview}
                    alt="Profile"
                    className="w-20 h-20 object-cover rounded-full"
                  />
                ) : userDetails?.name ? (
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                    {userDetails.name
                      .split(" ")
                      .filter((n) => n)
                      .map((n) => n[0].toUpperCase())
                      .slice(0, 2)
                      .join("")}
                  </div>
                ) : (
                  <div className="w-20 h-20 bg-gray-200 animate-pulse rounded-full"></div>
                )}
              </div>

              {/* Upload New Picture */}
              <div className="w-full">
                <label className="flex flex-col items-center px-4 py-6 bg-white text-gray-700 rounded-lg shadow-lg border-2 border-dashed border-gray-300 cursor-pointer hover:border-green-500 hover:bg-green-50 transition-colors duration-200">
                  <svg
                    className="w-10 h-10 mb-3 text-green-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16V4m0 0l-3 3m3-3l3 3M17 8v12m0 0l3-3m-3 3l-3-3"
                    />
                  </svg>
                  <span className="text-sm font-medium">
                    {selectedFile
                      ? selectedFile.name
                      : "Click to upload a profile picture"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Update Username */}
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-5 w-full p-2 border border-gray-300 rounded mb-4"
                placeholder="Enter new username"
              />

              {/* Save Button */}
              <button
                onClick={handleSave}
                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition"
              >
                Save Changes
              </button>
            </div>
          </div>
        )}
      </>
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-xl p-6 w-[80vw] max-w-sm text-center flex flex-col items-center gap-3">
            <div className="animate-spin border-4 border-green-400 border-t-transparent rounded-full w-10 h-10"></div>
            <p className="text-lg font-medium">Uploading changes...</p>
          </div>
        </div>
      )}
      {/* Other dashboard content */}
      {currentBadges.length > 0 && (
        <BadgePopup badges={currentBadges} onClose={handleClosePopup} />
      )}
    </>
  );
}

export default Dashboard;

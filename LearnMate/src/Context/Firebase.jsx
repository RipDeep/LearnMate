import { createContext, useContext, useState, useEffect } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  query,
  where,
  updateDoc,
  deleteDoc,
  onSnapshot,
  setDoc,
  runTransaction,
} from "firebase/firestore";
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  listAll,
  deleteObject,
} from "firebase/storage";

const FirebaseContext = createContext(null);

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig);
const firebaseAuth = getAuth(firebaseApp);
const firestore = getFirestore(firebaseApp);
const googleProvider = new GoogleAuthProvider();
const storage = getStorage(firebaseApp);
export const useFirebase = () => useContext(FirebaseContext);

export const FirebaseProvider = (props) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    onAuthStateChanged(firebaseAuth, (user) => {
      if (user) setUser(user);
      else setUser(null);
    });
  }, []);

  const isLoggedIn = user ? true : false;

  const signupUserWithEmailAndPassword = async (email, password, name) => {
    const userCredential = await createUserWithEmailAndPassword(
      firebaseAuth,
      email,
      password
    );
    const user = userCredential.user;

    // Save user name and email in Firestore
    await saveUserDetails(user.uid, name, email);

    return user;
  };

  const singinUserWithEmailAndPassword = (email, password) => {
    signInWithEmailAndPassword(firebaseAuth, email, password);
  };

  const signInUserWithEmailAndPassword = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(
        firebaseAuth,
        email,
        password
      );
      return userCredential;
    } catch (error) {
      throw error; // so your LoginPage can catch it
    }
  };

  const signinWithGoogle = async () => {
    const result = await signInWithPopup(firebaseAuth, googleProvider);
    const user = result.user;

    // Name and email are available
    const displayName = user.displayName; // full name from Google account
    const email = user.email;
    const photoURL = user.photoURL;

    // Optional: save in Firestore
    await saveUserDetails(user.uid, displayName, email, photoURL);

    return user;
  };

  const signOutUser = () => {
    return signOut(firebaseAuth);
  };

  const handleCreateTodo = async (
    text,
    completed = false,
    createdAt = new Date().toLocaleString()
  ) => {
    const today = new Date().toISOString().split("T")[0];
    return await addDoc(collection(firestore, "todos"), {
      text,
      completed,
      createdAt,
      date: today,
      displayName: user?.displayName || "Anonymous",
      userID: user.uid,
      userEmail: user.email,
    });
  };

  const saveDailyProgress = async (
    totalTasks = 0,
    completedTasks = 0,
    pendingTasks = 0,
    progressPercentage = 0,
    date = new Date().toISOString().split("T")[0]
  ) => {
    if (!user) return;

    // 1️⃣ Save daily progress
    await setDoc(doc(firestore, "dailyProgress", `${user.uid}_${date}`), {
      userId: user.uid,
      date,
      totalTasks,
      completedTasks,
      pendingTasks,
      progressPercentage,
    });

    // 2️⃣ Update streak, level, rank, avg performance automatically
    await updateStreakLevelRank(user.uid);
  };

  const listAllTodos = async () => {
    if (!user) return null;
    const today = new Date().toISOString().split("T")[0];
    const q = query(
      collection(firestore, "todos"),
      where("userID", "==", user.uid),
      where("date", "==", today)
    );
    return await getDocs(q);
  };

  const toggleTodoStatus = async (docId, completed) => {
    const ref = doc(firestore, "todos", docId);
    await updateDoc(ref, { completed });
  };

  const deleteTodo = async (docId) => {
    const ref = doc(firestore, "todos", docId);
    await deleteDoc(ref);
  };

  const subscribeTodos = (callback) => {
    if (!user) return () => {}; // return cleanup if no user

    const today = new Date().toISOString().split("T")[0];
    const q = query(
      collection(firestore, "todos"),
      where("userID", "==", user.uid),
      where("date", "==", today) // ✅ only fetch today’s todos
    );

    // Subscribe to changes
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const todosArr = snapshot.docs.map((doc) => ({
        docId: doc.id,
        ...doc.data(),
      }));
      callback(todosArr);
    });

    return unsubscribe; // cleanup for useEffect
  };

  // Fetch last 365 days progress for the logged-in user
  const getDailyProgress = async () => {
    if (!user) return [];

    const today = new Date();
    const lastYear = new Date();
    lastYear.setDate(today.getDate() - 365);

    const q = query(
      collection(firestore, "dailyProgress"),
      where("userId", "==", user.uid)
      // (optional) orderBy("date", "asc") if you want sorted results
    );

    const snapshot = await getDocs(q);
    const progressData = snapshot.docs.map((doc) => doc.data());

    // Filter for only last 365 days
    return progressData.filter((entry) => {
      const entryDate = new Date(entry.date);
      return entryDate >= lastYear && entryDate <= today;
    });
  };

  const listDailyProgress = async () => {
    if (!user) return [];
    const q = query(
      collection(firestore, "dailyProgress"),
      where("userId", "==", user.uid)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => doc.data());
  };

  // Example Firebase context function
  const saveUserDetails = async (
    userId,
    name,
    email,
    photoURL = null,
    password = null
  ) => {
    const userRef = doc(firestore, "users", userId);
    const userSnap = await getDoc(userRef);

    const existingData = userSnap.exists() ? userSnap.data() : {};

    const userData = {
      uid: userId,
      name: name || "Anonymous",
      email: email || "",
      password: password || "", // insecure to store passwords in Firestore
      createdAt: new Date(),
      photoURL: existingData.photoURL || googlePhotoURL || null, // only add if exists
    };

    await setDoc(doc(firestore, "users", userId), userData);
  };

  // Fetch current logged-in user's details from 'users' collection
  const getCurrentUserData = async () => {
    if (!user) return null;
    const docRef = doc(firestore, "users", user.uid);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      // fallback to Firebase user info
      return {
        name: user.displayName || "Anonymous",
        email: user.email,
      };
    }
  };

  const cleanupOldTodos = async (currentUser) => {
    if (!currentUser) return;

    const today = new Date().toISOString().split("T")[0];

    const q = query(
      collection(firestore, "todos"),
      where("userID", "==", currentUser.uid)
    );

    const snapshot = await getDocs(q);

    const deletes = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.date !== today) {
        deletes.push(deleteDoc(doc(firestore, "todos", docSnap.id)));
      }
    });

    if (deletes.length > 0) {
      await Promise.all(deletes);
    }
  };

  // ✅ run cleanup when user logs in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (authUser) => {
      if (authUser) {
        setUser(authUser);
        await cleanupOldTodos(authUser); // ✅ pass currentUser directly
      } else {
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  // Fetch the currently logged-in user's document from 'users' collection
  const getUserCollectionData = async () => {
    if (!user) return null;

    try {
      const docRef = doc(firestore, "users", user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return docSnap.data(); // returns { uid, name, email, password, createdAt }
      } else {
        return null; // no user found
      }
    } catch (err) {
      console.error("Error fetching user data:", err);
      return null;
    }
  };

  // Save or update user details in "userDetails" collection
  const saveUserDetailsExtra = async (userId, extraData = {}) => {
    try {
      const userDetailsRef = doc(firestore, "userDetails", userId);
      const docSnap = await getDoc(userDetailsRef);

      if (!docSnap.exists()) {
        // Create new document with defaults + extraData
        await setDoc(userDetailsRef, {
          uid: userId,
          freeLimit: 3,
          currentStreak: 0,
          maxStreak: 0,
          avgPerformance: 0,
          level: 0,
          rank: "Beginner",
          lastRefillDate: new Date().toISOString().split("T")[0],
          createdAt: new Date(),
          ...extraData, // merge extra fields like profilePic
        });
      } else {
        // Update existing document with extraData
        await updateDoc(userDetailsRef, extraData);
      }
    } catch (err) {
      console.error("Error saving userDetails:", err);
    }
  };

  const updateStreakLevelRank = async (userId) => {
    const userRef = doc(firestore, "userDetails", userId);
    const userDetailsSnap = await getDoc(userRef);

    if (!userDetailsSnap.exists()) return;

    const data = userDetailsSnap.data();
    const today = new Date().toISOString().split("T")[0];

    // Get yesterday
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    // Get today's progress
    const todayProgressSnap = await getDoc(
      doc(firestore, "dailyProgress", `${userId}_${today}`)
    );
    const todayProgress = todayProgressSnap.exists()
      ? todayProgressSnap.data().progressPercentage
      : 0;

    // Update streak
    let currentStreak = data.currentStreak || 0;
    let maxStreak = data.maxStreak || 0;

    if (todayProgress >= 1) {
      // check yesterday streak continuity
      const yesterdayProgressSnap = await getDoc(
        doc(firestore, "dailyProgress", `${userId}_${yesterdayStr}`)
      );
      const yesterdayProgress = yesterdayProgressSnap.exists()
        ? yesterdayProgressSnap.data().progressPercentage
        : 0;

      if (yesterdayProgress >= 1) {
        currentStreak += 1;
      } else {
        currentStreak = 1; // start new streak
      }
    } else {
      currentStreak = 0; // streak breaks
    }

    if (currentStreak > maxStreak) maxStreak = currentStreak;

    // Level calculation
    let level = 0;
    if (currentStreak >= 40) level = 4;
    else if (currentStreak >= 30) level = 3;
    else if (currentStreak >= 20) level = 2;
    else if (currentStreak >= 10) level = 1;

    // Rank based on level
    const rankMap = [
      "Beginner",
      "Beginner",
      "Intermediate",
      "Advanced",
      "Expert",
      "Master",
    ];
    const rank = rankMap[level] || "Beginner";

    // Average performance for last year
    const progressDataSnap = await getDocs(
      query(
        collection(firestore, "dailyProgress"),
        where("userId", "==", userId)
      )
    );

    const allProgress = progressDataSnap.docs.map(
      (doc) => doc.data().progressPercentage || 0
    );
    const avgPerformance =
      allProgress.length > 0
        ? allProgress.reduce((a, b) => a + b, 0) / allProgress.length
        : 0;

    // Update userDetails
    await updateDoc(userRef, {
      currentStreak,
      maxStreak,
      level,
      rank,
      avgPerformance,
    });
  };

  const getUserDetails = async () => {
    if (!user) return null;
    try {
      const docRef = doc(firestore, "userDetails", user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return docSnap.data();
      } else {
        return null;
      }
    } catch (err) {
      console.error("Error fetching userDetails:", err);
      return null;
    }
  };

  const refillDailyLimit = async (userId) => {
    try {
      const userDetailsRef = doc(firestore, "userDetails", userId);
      const docSnap = await getDoc(userDetailsRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        const today = new Date().toISOString().split("T")[0];

        if (data.lastRefillDate !== today) {
          // Refill the limit
          await updateDoc(userDetailsRef, {
            freeLimit: 3,
            lastRefillDate: today,
          });
        }
      }
    } catch (err) {
      console.error("Error refilling daily limit:", err);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (authUser) => {
      if (authUser) {
        setUser(authUser);
        await cleanupOldTodos(authUser);
        await saveUserDetailsExtra(authUser.uid); // ensure userDetails exists
        await refillDailyLimit(authUser.uid); // ✅ refill if new day
      } else {
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  const decreaseDailyLimit = async (userId) => {
    if (!userId) {
      console.warn("User ID is missing");
      return null;
    }

    const userRef = doc(firestore, "userDetails", userId);

    try {
      const newLimit = await runTransaction(firestore, async (transaction) => {
        const docSnap = await transaction.get(userRef);

        if (!docSnap.exists()) {
          console.warn("User details not found for:", userId);
          return null;
        }

        const data = docSnap.data();
        const currentLimit =
          typeof data.freeLimit === "number" ? data.freeLimit : 0;

        if (currentLimit <= 0) {
          console.warn("Daily free limit already 0");
          return 0;
        }

        const updatedLimit = currentLimit - 1;

        transaction.update(userRef, { freeLimit: updatedLimit });

        return updatedLimit;
      });

      return newLimit; // returns new limit after decrement
    } catch (err) {
      console.error("Error decreasing daily limit:", err);
      return null;
    }
  };

  // Save or update a badge for a user
  const saveUserBadge = async (userId, badge) => {
    if (!userId || !badge?.name) return;

    const badgeRef = doc(firestore, "userBadges", `${userId}_${badge.name}`);
    await setDoc(badgeRef, {
      name: badge.name,
      icon: badge.icon, // string or emoji only!
      earned: badge.earned,
      userId,
      earnedAt: new Date().toISOString(),
    });
  };

  // Fetch all badges for a user
  const getUserBadges = async (userId) => {
    if (!userId) return [];
    const q = query(
      collection(firestore, "userBadges"),
      where("userId", "==", userId)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => doc.data());
  };

  // Save contact form submission to Firestore
  const saveContactMessage = async (name, email, message) => {
    try {
      const docRef = await addDoc(collection(firestore, "contacts"), {
        name,
        email,
        message,
        timestamp: new Date().toISOString(), // store submission time
      });
      return docRef.id;
    } catch (err) {
      console.error("Error saving contact message: ", err);
      throw err;
    }
  };

  // Save feedback
  // Save feedback with optional profile pic
  const saveFeedback = async (message, rating = null) => {
    if (!user) throw new Error("User must be logged in");

    try {
      const feedbackData = {
        userId: user.uid,
        userName: user.displayName || "Anonymous",
        userEmail: user.email,
        message,
        rating,
        timestamp: new Date().toISOString(),
        // no photoURL stored here
      };

      const docRef = await addDoc(
        collection(firestore, "feedbacks"),
        feedbackData
      );
      return docRef.id;
    } catch (err) {
      console.error("Error saving feedback:", err);
      throw err;
    }
  };

  // Fetch all feedbacks
  const getFeedbacks = async () => {
    try {
      const snapshot = await getDocs(collection(firestore, "feedbacks"));
      const feedbacks = await Promise.all(
        snapshot.docs.map(async (doc) => {
          const data = doc.data();
          const photoURL = await getUserProfilePic(data.userId);
          return { id: doc.id, ...data, photoURL };
        })
      );

      return feedbacks;
    } catch (err) {
      console.error("Error fetching feedbacks: ", err);
      return [];
    }
  };

  const uploadUserProfilePic = async (file) => {
    if (!user) throw new Error("User must be logged in to upload profile pic");

    try {
      const storage = getStorage(firebaseApp);
      const storageRef = ref(storage, `profilePics/${user.uid}/${file.name}`);

      // Upload file
      await uploadBytes(storageRef, file);

      // Get the download URL
      const url = await getDownloadURL(storageRef);

      // Save URL in user's Firestore document
      await updateDoc(doc(firestore, "users", user.uid), {
        photoURL: url,
      });

      return url;
    } catch (err) {
      console.error("Error uploading profile pic:", err);
      throw err;
    }
  };

  const getUserProfilePic = async (userId = user?.uid) => {
    if (!userId) return null;

    const docRef = doc(firestore, "users", userId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data().photoURL || null;
    }

    return null;
  };

  const [photoURL, setPhotoURL] = useState(null);

  useEffect(() => {
    const fetchProfilePic = async () => {
      if (!user) return; // wait until user is set

      try {
        const docRef = doc(firestore, "users", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setPhotoURL(docSnap.data().photoURL || null);
        }
      } catch (err) {
        console.error("Error fetching profile pic:", err);
      }
    };

    fetchProfilePic();
  }, [user]); // run whenever user changes

  useEffect(() => {
    const fetchPic = async () => {
      const url = await getUserProfilePic();
    };
    fetchPic();
  }, []);

  const handleProfilePictureUpload = async (file) => {
    if (!user || !file)
      throw new Error("User must be logged in and file provided");

    try {
      const userFolderRef = ref(storage, `profilePics/${user.uid}`);

      // 1️⃣ List all files in the folder
      const listResult = await listAll(userFolderRef);

      // 2️⃣ Delete all existing files
      await Promise.all(
        listResult.items.map((itemRef) =>
          deleteObject(itemRef).catch(() => null)
        )
      );

      // 3️⃣ Upload the new file
      const storageRef = ref(storage, `profilePics/${user.uid}/${file.name}`);
      await uploadBytes(storageRef, file);

      // 4️⃣ Get the download URL
      const url = await getDownloadURL(storageRef);

      // 5️⃣ Save URL in Firestore "users" collection
      await updateDoc(doc(firestore, "users", user.uid), {
        photoURL: url,
      });

      // 6️⃣ Update local state immediately
      setPhotoURL(url);

      return url;
    } catch (err) {
      console.error("Error uploading profile pic:", err);
      throw err;
    }
  };

  // const putData = (key, data) => set(ref(database, key), data);

  return (
    <FirebaseContext.Provider
      value={{
        signupUserWithEmailAndPassword,
        singinUserWithEmailAndPassword,
        signinWithGoogle,
        isLoggedIn,
        signOutUser,
        handleCreateTodo,
        listAllTodos,
        toggleTodoStatus,
        deleteTodo,
        subscribeTodos,
        saveDailyProgress,
        getDailyProgress,
        listDailyProgress,
        saveUserDetails,
        getCurrentUserData,
        cleanupOldTodos,
        user,
        getUserCollectionData,
        saveUserDetailsExtra,
        getUserDetails,
        decreaseDailyLimit,
        firestore,
        saveUserBadge,
        getUserBadges,
        saveContactMessage,
        saveFeedback,
        getFeedbacks,
        handleProfilePictureUpload,
        getUserProfilePic,
      }}
    >
      {props.children}
    </FirebaseContext.Provider>
  );
};

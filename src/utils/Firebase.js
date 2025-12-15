
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, query, orderBy, limit, getDocs } from "firebase/firestore";

// Your web app's Firebase configuration
// TODO: Replace with user's specific config
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
    messagingSenderId: "SENDER_ID",
    appId: "APP_ID"
};

let db;
let app;
let useLocalStorage = false;

// Check if Config is Placeholder
if (firebaseConfig.apiKey === "YOUR_API_KEY") {
    console.log("Firebase Config is placeholder. Using LocalStorage for Leaderboard.");
    useLocalStorage = true;
} else {
    try {
        app = initializeApp(firebaseConfig);
        db = getFirestore(app);
    } catch (e) {
        console.warn("Firebase Init Failed. Using LocalStorage.", e);
        useLocalStorage = true;
    }
}

const LOCAL_KEY = 'breaktris_leaderboard';

export const submitScore = async (name, score) => {
    if (useLocalStorage || !db) {
        // Local Storage Logic
        const current = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
        current.push({ name, score, timestamp: Date.now() });
        // Sort and Limit
        current.sort((a, b) => b.score - a.score);
        localStorage.setItem(LOCAL_KEY, JSON.stringify(current.slice(0, 10)));
        return true;
    }

    // Firebase Logic
    try {
        await addDoc(collection(db, "leaderboard"), {
            name: name,
            score: score,
            timestamp: new Date()
        });
        return true;
    } catch (e) {
        console.error("Error adding document: ", e);
        // Fallback to local if Firebase fails mid-game
        return false;
    }
};

export const getLeaderboard = async () => {
    if (useLocalStorage || !db) {
        return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
    }

    try {
        const q = query(collection(db, "leaderboard"), orderBy("score", "desc"), limit(10));
        const querySnapshot = await getDocs(q);
        const scores = [];
        querySnapshot.forEach((doc) => {
            scores.push(doc.data());
        });
        return scores;
    } catch (e) {
        console.error("Error fetching leaderboard: ", e);
        // Fallback to empty if network fails
        return [];
    }
};

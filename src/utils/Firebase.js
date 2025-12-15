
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

try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
} catch (e) {
    console.warn("Firebase not initialized. Check config.");
}

export const submitScore = async (name, score) => {
    if (!db) return;
    try {
        await addDoc(collection(db, "leaderboard"), {
            name: name,
            score: score,
            timestamp: new Date()
        });
        return true;
    } catch (e) {
        console.error("Error adding document: ", e);
        return false;
    }
};

export const getLeaderboard = async () => {
    if (!db) return [];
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
        return [];
    }
};

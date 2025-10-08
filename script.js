import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, set, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// ✅ Your Firebase config (replace with yours)
const firebaseConfig = {
    apiKey: "AIzaSyBwUAV_sdP1nk4v90yPO1NsawskC3xe77w",
    authDomain: "location-tracker-9070d.firebaseapp.com",
    projectId: "location-tracker-9070d",
    storageBucket: "location-tracker-9070d.firebasestorage.app",
    messagingSenderId: "87307023583",
    appId: "1:87307023583:web:fe206f2143d2d4baee256a",
    measurementId: "G-L6T0GFM0TY"
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// 🌍 Setup map
const map = L.map('map').setView([0, 0], 2);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

let marker;

// 🛰 Start Sharing Location
document.getElementById("shareBtn").addEventListener("click", () => {
    const userId = document.getElementById("userId").value.trim();
    if (!userId) return alert("Please enter your ID first!");

    if (navigator.geolocation) {
        navigator.geolocation.watchPosition((position) => {
            const { latitude, longitude } = position.coords;
            set(ref(db, "locations/" + userId), {
                lat: latitude,
                lng: longitude,
                timestamp: Date.now()
            });
            console.log("Updated:", latitude, longitude);
        }, (err) => {
            alert("Location access denied or unavailable.");
            console.error(err);
        }, { enableHighAccuracy: true, maximumAge: 0 });
    } else {
        alert("Geolocation not supported.");
    }
});

// 👁 View Another Device’s Location
document.getElementById("viewBtn").addEventListener("click", () => {
    const userId = prompt("Enter the ID of the user you want to view:");
    if (!userId) return;

    const locationRef = ref(db, "locations/" + userId);
    onValue(locationRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const { lat, lng } = data;
            if (marker) map.removeLayer(marker);
            marker = L.marker([lat, lng]).addTo(map);
            map.setView([lat, lng], 15);
        } else {
            alert("No location found for this user yet.");
        }
    });
});
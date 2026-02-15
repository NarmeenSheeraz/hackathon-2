import { auth } from './firebase.js';
import { signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js";

// Sidebar Toggle Logic
document.addEventListener("DOMContentLoaded", () => {
    const sidebar = document.getElementById('sidebar');
    const content = document.getElementById('content');
    const sidebarCollapse = document.getElementById('sidebarCollapse');

    if (sidebarCollapse) {
        sidebarCollapse.addEventListener('click', () => {
            sidebar.classList.toggle('active');
            content.classList.toggle('active');
        });
    }

    // Check Auth Status for Protected Pages
    // If we are NOT on index.html (login page), we must be logged in.
    const currentPage = window.location.pathname.split("/").pop();

    onAuthStateChanged(auth, (user) => {
        if (user) {
            // User is signed in.
            console.log("User is signed in:", user.email);
            if (currentPage === "index.html" || currentPage === "") {
                window.location.href = "dashboard.html";
            }
            // Update UI with user info if element exists
            const userEmailEl = document.getElementById('userEmailDisplay');
            if (userEmailEl) userEmailEl.textContent = user.email;

        } else {
            // No user is signed in.
            console.log("No user signed in.");
            if (currentPage !== "index.html" && currentPage !== "") {
                window.location.href = "index.html";
            }
        }
    });

    // Logout Functionality
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            signOut(auth).then(() => {
                // Sign-out successful.
                window.location.href = "index.html";
            }).catch((error) => {
                // An error happened.
                console.error("Logout Error:", error);
                alert("Error logging out!");
            });
        });
    }
});

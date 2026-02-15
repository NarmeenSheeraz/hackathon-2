import { auth } from './firebase.js';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js";

const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const showSignupLink = document.getElementById('showSignup');
const showLoginLink = document.getElementById('showLogin');
const authAlert = document.getElementById('authAlert');

// Toggle between Login and Signup
if (showSignupLink && showLoginLink) {
    showSignupLink.addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.classList.add('d-none');
        signupForm.classList.remove('d-none');
        authAlert.classList.add('d-none');
    });

    showLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        signupForm.classList.add('d-none');
        loginForm.classList.remove('d-none');
        authAlert.classList.add('d-none');
    });
}

function showAlert(message, type) {
    authAlert.textContent = message;
    authAlert.className = `alert alert-${type} mt-3`;
    authAlert.classList.remove('d-none');
}

// Handle Signup
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('signupConfirmPassword').value;

        if (password !== confirmPassword) {
            showAlert("Passwords do not match", "danger");
            return;
        }

        try {
            await createUserWithEmailAndPassword(auth, email, password);
            showAlert("Account created successfully! Redirecting...", "success");
            // Redirect handled by onAuthStateChanged in main.js
        } catch (error) {
            showAlert(error.message, "danger");
        }
    });
}

// Handle Login
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        try {
            await signInWithEmailAndPassword(auth, email, password);
            showAlert("Login successful! Redirecting...", "success");
            // Redirect handled by onAuthStateChanged in main.js
        } catch (error) {
            showAlert("Invalid email or password.", "danger");
            console.error(error);
        }
    });
}

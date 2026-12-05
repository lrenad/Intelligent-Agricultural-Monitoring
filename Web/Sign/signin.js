import { auth } from "../firebase-config.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/9.19.1/firebase-auth.js";

// DOM Elements
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const emailError = document.getElementById("email-error");
const passwordError = document.getElementById("password-error");
const generalError = document.getElementById("general-error");
const signInForm = document.getElementById("signInForm");

// Validation Patterns
const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,3}$/;

// Form Validation
function validateForm() {
  let isValid = true;
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  // Clear previous errors
  emailError.textContent = "";
  passwordError.textContent = "";
  generalError.textContent = "";

  // Email validation
  if (!email) {
    emailError.textContent = "Email is required.";
    isValid = false;
  } else if (!emailPattern.test(email)) {
    emailError.textContent = "Please enter a valid email.";
    isValid = false;
  }

  // Password validation
  if (!password) {
    passwordError.textContent = "Password is required.";
    isValid = false;
  } else if (password.length < 8) {
    passwordError.textContent = "Password must be at least 8 characters.";
    isValid = false;
  }

  return isValid;
}

// Enhanced Error Handling
function handleAuthError(error) {
  console.error("Authentication error:", error);

  const errorMap = {
    "auth/user-not-found": "No account found with this email.",
    "auth/wrong-password": "Incorrect password.",
    "auth/too-many-requests": "Account temporarily locked due to too many attempts.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/user-disabled": "This account has been disabled.",
  };

  return errorMap[error.code] || "Sign in failed. Please try again.";
}

// Sign In Handler
async function handleSignIn(e) {
  e.preventDefault();

  if (!validateForm()) return;

  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  try {
    const submitBtn = signInForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = "Signing in...";

    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Redirect after login success
    window.location.href = "../Home/Home-post.html";
   
    // //just for testing 
    // window.location.href = "../Setting/Register-New-Farm.html";
    

  } catch (error) {
    generalError.textContent = handleAuthError(error);
  } finally {
    const submitBtn = signInForm.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "SIGN IN";
    }
  }
}

// Event Listener
if (signInForm) {
  signInForm.addEventListener("submit", handleSignIn);
}

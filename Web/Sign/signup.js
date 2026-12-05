import { database, auth } from "../firebase-config.js";
import { ref, set } from "https://www.gstatic.com/firebasejs/9.19.1/firebase-database.js";
import { createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/9.19.1/firebase-auth.js";

// Form Validation
function validateForm() {
  let isValid = true;

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  const nameError = document.getElementById("name-error");
  const emailError = document.getElementById("email-error");
  const passwordError = document.getElementById("password-error");
  const generalError = document.getElementById("general-error");

  // Clear previous errors
  nameError.textContent = "";
  emailError.textContent = "";
  passwordError.textContent = "";
  generalError.textContent = "";

  if (!name) {
    nameError.textContent = "Name is required.";
    isValid = false;
  }

  const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,3}$/;
  if (!email) {
    emailError.textContent = "Email is required.";
    isValid = false;
  } else if (!emailPattern.test(email)) {
    emailError.textContent = "Please enter a valid email.";
    isValid = false;
  }

  if (!password) {
    passwordError.textContent = "Password is required.";
    isValid = false;
  } else if (password.length < 8) {
    passwordError.textContent = "Password must be at least 8 characters.";
    isValid = false;
  }

  if (!isValid) {
    generalError.textContent = "Please correct the highlighted fields.";
  }

  return isValid;
}

/// Submission Handling
document.getElementById("signupForm").addEventListener("submit", async function (e) {
  e.preventDefault();

  if (!validateForm()) return;

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  try {
    // 1. Create user account with Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // 2. Save additional user data to Realtime Database
    await set(ref(database, 'users/' + user.uid), {
      uid: user.uid,
      name: name,
      email: email,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString()
    });

    // 3. Show success and redirect
    alert("Account created successfully! Redirecting to login...");
    setTimeout(() => {
      window.location.href = "../Sign/Signin.html"; // Adjust path as needed
    }, 1500);

    // 4. Reset form
    document.getElementById("signupForm").reset();

  }  catch (error) {
    console.error("Signup error:", error);
    
    let errorMessage = "Signup failed. Please try again.";
    switch(error.code) {
      case "auth/email-already-in-use":
        errorMessage = "This email is already registered.";
        break;
      case "auth/weak-password":
        errorMessage = "Password should be at least 8 characters.";
        break;
      case "auth/invalid-email":
        errorMessage = "Please enter a valid email address.";
        break;
      case "auth/operation-not-allowed":
        errorMessage = "Email/password accounts are not enabled.";
        break;
    }

    document.getElementById("general-error").textContent = errorMessage;
  }
});
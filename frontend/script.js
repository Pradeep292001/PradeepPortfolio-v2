const API = "http://localhost:4000";

// FIX: Wait for button to load
document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("loginBtn");
  if (btn) btn.addEventListener("click", login);
});

async function login() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const remember = document.getElementById("remember").checked;
  const result = document.getElementById("result");

  result.textContent = "";

  // Validate
  if (!email || !password) {
    result.textContent = "Enter email and password";
    return;
  }

  try {
    const res = await fetch(API + "/api/login", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      result.textContent = data.error || "Invalid email or password";
      return;
    }

    // Store token
    if (remember) localStorage.setItem("token", data.token);
    else sessionStorage.setItem("token", data.token);

    // Redirect
    window.location.href = "dashboard.html";

  } catch (error) {
    result.textContent = "Server not responding";
  }
}

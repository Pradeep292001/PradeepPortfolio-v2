const API = "http://localhost:4000";

// LOGIN FUNCTION
async function login() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const remember = document.getElementById("remember").checked;
  const result = document.getElementById("result");

  result.textContent = "";

  if (!email || !password) {
    result.textContent = "Email and password required";
    return;
  }

  try {
    const res = await fetch(API + "/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      result.textContent = data.error || "Login failed";
      return;
    }

    // Save token
    if (remember) {
      localStorage.setItem("token", data.token);
    } else {
      sessionStorage.setItem("token", data.token);
    }

    // Redirect
    window.location.href = "dashboard.html";

  } catch (err) {
    result.textContent = "Server not responding";
  }
}

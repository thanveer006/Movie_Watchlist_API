// Handle register
if (document.getElementById("registerForm")) {
  document.getElementById("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    const res = await fetch("/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();
    alert(data.message || data.error);

    if (res.ok) {
      window.location.href = "login.html";
    }
  });
}

// Handle login
if (document.getElementById("loginForm")) {
  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    const res = await fetch("/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();
    alert(data.message || data.error);

    if (res.ok) {
      window.location.href = "movies.html";
    }
  });
}

// Handle movies
if (document.getElementById("movieForm")) {
  async function fetchMovies() {
    const res = await fetch("/movies");
    if (!res.ok) {
      alert("Please login again.");
      window.location.href = "login.html";
      return;
    }
    const movies = await res.json();
    const list = document.getElementById("movieList");
    list.innerHTML = "";
    movies.forEach((m) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <strong>${m.movietitle}</strong> (${m.language}) - 
        ${m.watched ? "✅ Watched" : "❌ Not Watched"}
        ${m.poster ? `<br><img src="${m.poster}" width="120">` : ""}
      `;
      list.appendChild(li);
    });
  }

  document.getElementById("movieForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);

    const res = await fetch("/movies", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    alert(data.message || data.error);
    if (res.ok) fetchMovies();
  });

  document.getElementById("logoutBtn").addEventListener("click", async () => {
    await fetch("/logout", { method: "POST" });
    window.location.href = "login.html";
  });

  fetchMovies();
}

function showMessage(containerId, message, type = "success") {
  const box = document.getElementById(containerId);
  box.innerHTML = `<div class="message ${type}">${message}</div>`;
  setTimeout(() => (box.innerHTML = ""), 3000);
}

// Register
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
    if (res.ok) {
      showMessage("registerMsg", data.message, "success");
      setTimeout(() => (window.location.href = "login.html"), 1000);
    } else {
      showMessage("registerMsg", data.error, "error");
    }
  });
}

// Login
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
    if (res.ok) {
      showMessage("loginMsg", data.message, "success");
      setTimeout(() => (window.location.href = "movies.html"), 1000);
    } else {
      showMessage("loginMsg", data.error, "error");
    }
  });
}

// Movies Page
if (document.getElementById("movieForm")) {
  async function fetchMovies() {
    const res = await fetch("/movies");
    if (!res.ok) {
      showMessage("movieMsg", "Please login again.", "error");
      setTimeout(() => (window.location.href = "login.html"), 1500);
      return;
    }
    const movies = await res.json();
    const grid = document.getElementById("movieGrid");
    grid.innerHTML = "";

    movies.forEach((m) => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        ${m.poster ? `<img src="${m.poster}" alt="Poster">` : ""}
        <h3>${m.movietitle}</h3>
        <p>${m.language}</p>
        <p>${m.watched ? "✅ Watched" : "Not Watched"}</p>
        <button class="toggleBtn" data-id="${m.id}">
          ${m.watched ? "Mark Unwatched" : "Mark Watched"}
        </button>
        <button class="deleteBtn" data-id="${m.id}">Delete</button>
      `;
      grid.appendChild(card);
    });

    // Toggle watched
    document.querySelectorAll(".toggleBtn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.id;
        const res = await fetch(`/movies/${id}/toggle`, { method: "PATCH" });
        const data = await res.json();
        if (res.ok) {
          showMessage("movieMsg", "Movie updated", "success");
          fetchMovies();
        } else {
          showMessage("movieMsg", data.error, "error");
        }
      });
    });

    // Delete movie
    document.querySelectorAll(".deleteBtn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.id;
        const res = await fetch(`/movies/${id}`, { method: "DELETE" });
        const data = await res.json();
        if (res.ok) {
          showMessage("movieMsg", "Movie deleted", "success");
          fetchMovies();
        } else {
          showMessage("movieMsg", data.error, "error");
        }
      });
    });
  }

  // Add movie
  document.getElementById("movieForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);

    const res = await fetch("/movies", { method: "POST", body: formData });
    const data = await res.json();
    if (res.ok) {
      showMessage("movieMsg", data.message, "success");
      e.target.reset();
      fetchMovies(); // ✅ Refresh movie list immediately
    } else {
      showMessage("movieMsg", data.error, "error");
    }
  });

  // Logout
  document.getElementById("logoutBtn").addEventListener("click", async () => {
    await fetch("/logout", { method: "POST" });
    window.location.href = "login.html";
  });

  fetchMovies(); // ✅ Load existing movies on page load
}


"use strict";

/* =====================================
   ARCADE X — HOMEPAGE ENGINE
===================================== */

const $ = (id) => document.getElementById(id);

/* LOADING ANIMATION */

const loadingScreen = $("loading-screen");
const loadingProgress = $("loading-progress");

let progress = 0;

const loadingInterval = setInterval(() => {
    progress += Math.floor(Math.random() * 12) + 5;

    if (progress >= 100) {
        progress = 100;
        clearInterval(loadingInterval);

        loadingProgress.style.width = "100%";

        setTimeout(() => {
            loadingScreen.classList.add("finished");
        }, 400);
    }

    loadingProgress.style.width = progress + "%";
}, 130);

/* GAME SEARCH */

const searchInput = $("game-search");
const categoryFilter = $("category-filter");
const gameCards = [...document.querySelectorAll(".library-card")];

function filterGames() {
    const search = searchInput.value.toLowerCase().trim();
    const category = categoryFilter.value;

    let visibleGames = 0;

    gameCards.forEach(card => {
        const name = card.dataset.name.toLowerCase();
        const gameCategory = card.dataset.category;

        const matchesSearch = name.includes(search);

        const matchesCategory =
            category === "all" || gameCategory === category;

        const visible = matchesSearch && matchesCategory;

        card.classList.toggle("hidden", !visible);

        if (visible) visibleGames++;
    });

    $("game-count").textContent =
        visibleGames + (visibleGames === 1 ? " GAME" : " GAMES");

    $("no-results").classList.toggle(
        "hidden",
        visibleGames !== 0
    );
}

searchInput.addEventListener("input", filterGames);
categoryFilter.addEventListener("change", filterGames);

/* NAVIGATION HIGHLIGHT */

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(link => {
    link.addEventListener("click", () => {
        navLinks.forEach(item => item.classList.remove("active"));
        link.classList.add("active");
    });
});

/* GUEST PROFILE */

$("profile-button").addEventListener("click", () => {
    alert(
        "ARCADE X PLAYER PROFILE\n\n" +
        "You are currently playing as a guest.\n\n" +
        "Player accounts and profiles are coming soon!"
    );
});

/* INITIALIZATION */

filterGames();

console.log("ARCADE X SYSTEM INITIALIZED");
console.log("Homepage successfully loaded.");

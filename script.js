const API_KEY = "dcc4d9af"; // TODO: Replace with your OMDb API key from http://www.omdbapi.com/apikey.aspx
const BASE_URL = "https://www.omdbapi.com/";

const qInput = document.getElementById("query");
const typeSelect = document.getElementById("type");
const yearInput = document.getElementById("year");
const searchBtn = document.getElementById("searchBtn");
const resultsEl = document.getElementById("results");
const statusEl = document.getElementById("status");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const pageInfo = document.getElementById("pageInfo");

let currentPage = 1;
let totalPages = 0;
let lastQuery = "";
let debounceTimer;

async function fetchMovies(page = 1) {
    const query = qInput.value.trim();
    if (!query) {
        statusEl.textContent = "Please enter a movie name.";
        resultsEl.innerHTML = "";
        return;
    }

    statusEl.textContent = "Searching...";
    // Keep results while searching for better UX
    // resultsEl.innerHTML = ""; 

    const url = `${BASE_URL}?apikey=${API_KEY}&s=${query}&type=${typeSelect.value}&y=${yearInput.value}&page=${page}`;

    try {
        const res = await fetch(url);
        const data = await res.json();

        if (data.Response === "False") {
            statusEl.textContent = data.Error;
            resultsEl.innerHTML = ""; // Clear if error
            return;
        }

        renderResults(data.Search);
        currentPage = page;
        totalPages = Math.ceil(data.totalResults / 10);

        pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
        prevBtn.disabled = currentPage === 1;
        nextBtn.disabled = currentPage === totalPages;
    } catch (error) {
        statusEl.textContent = "Error fetching data. Check your internet or API key.";
        console.error(error);
    }
}

function renderResults(movies) {
    resultsEl.innerHTML = "";

    movies.forEach(movie => {
        const div = document.createElement("div");
        div.className = "movie-card";
        div.innerHTML = `
      <img 
        src="${movie.Poster !== "N/A" ? movie.Poster : "https://placehold.co/300x450?text=No+Poster"}" 
        alt="${movie.Title}"
        onerror="this.onerror=null; this.src='https://placehold.co/300x450?text=No+Poster';"
      />
      <h4>${movie.Title}</h4>
      <p>${movie.Year}</p>
      <p>${movie.Year}</p>
    `;

        // Add click listener to open ticket booking (Google Search)
        div.addEventListener("click", () => {
            const searchTerm = encodeURIComponent(movie.Title + " movie tickets");
            window.open(`https://www.google.com/search?q=${searchTerm}`, "_blank");
        });

        resultsEl.appendChild(div);
    });

    statusEl.textContent = `${movies.length} results found. Click a movie to book tickets!`;
}

// Debounce function for real-time search
function debounce(func, delay) {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(func, delay);
}

// Real-time search removed as per user request to only search on button click
// qInput.addEventListener("input", () => { ... });

// Allow Enter key to search immediately
qInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        clearTimeout(debounceTimer);
        fetchMovies(1);
    }
});

searchBtn.addEventListener("click", () => fetchMovies(1));
prevBtn.addEventListener("click", () => fetchMovies(currentPage - 1));
nextBtn.addEventListener("click", () => fetchMovies(currentPage + 1));

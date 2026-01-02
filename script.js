const apiKey = "949304da343b94a77b3b488ef8062abb";
const apiUrl = "https://api.themoviedb.org/3/discover/movie";

const container = document.getElementById("container");
const loadMore = document.getElementById("load-more");
const searchInput = document.getElementById("search-input");
const modal = document.getElementById("movie-modal");
const modalContent = document.getElementById("modal-content");
const modalClose = document.querySelector(".modal-close");
const modalOverlay = document.querySelector(".modal-overlay");

let page = 1;
let movies = [];
let isSearching = false;
let currentQuery = "";

fetchMovies();

loadMore.addEventListener("click", () => {
    page++;
    fetchMovies();
});

function fetchMovies() {
    fetch(`${apiUrl}?api_key=${apiKey}&page=${page}`)
        .then(res => res.json())
        .then(data => {
            movies = movies.concat(data.results);
            renderMovies(movies);
        });
}

function fetchSearchMovies() {
    fetch(`https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=${currentQuery}&page=${page}`)
        .then(res => res.json())
        .then(data => {
            movies = movies.concat(data.results);
            renderMovies(movies);
        });
}

function renderMovies(movies) {
    container.innerHTML = "";

    movies.forEach(movie => {
        const movieCard = document.createElement("div");
        movieCard.classList.add("movie-card");

        movieCard.innerHTML = `
            <img class="movie-poster"
                 src="https://image.tmdb.org/t/p/w500${movie.poster_path}"
                 alt="${movie.title}">
            <h2 class="movie-title">${movie.title}</h2>
        `;

        movieCard.addEventListener("click", () => openModal(movie.id));

        container.appendChild(movieCard);
    });
}

searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim();

    if (query === "") {
        isSearching = false;
        page = 1;
        movies = [];
        fetchMovies();
        return;
    }

    if (query.length < 2) return;

    isSearching = true;
    currentQuery = query;
    page = 1;
    movies = [];

    fetchSearchMovies();
});

function openModal(movieId) {
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
    modalContent.innerHTML = '<div class="modal-loader">Cargando...</div>';

    fetch(`https://api.themoviedb.org/3/movie/${movieId}?api_key=${apiKey}&language=es-ES`)
        .then(res => res.json())
        .then(movie => {
            renderModalDetails(movie);
        })
        .catch(err => {
            modalContent.innerHTML = '<div class="modal-loader">Error al cargar la información.</div>';
            console.error(err);
        });
}

function renderModalDetails(movie) {
    const genres = movie.genres.map(g => `<span class="badge">${g.name}</span>`).join("");
    const rating = movie.vote_average.toFixed(1);
    const date = new Date(movie.release_date).getFullYear();

    modalContent.innerHTML = `
        <div class="modal-poster-wrapper">
            <img class="modal-poster" src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="${movie.title}">
        </div>
        <div class="modal-info">
            <h2>${movie.title}</h2>
            <div class="modal-meta">
                <span class="badge badge-rating">★ ${rating}</span>
                <span class="badge">${date}</span>
                <span class="badge">${movie.runtime} min</span>
            </div>
            <div class="modal-meta">
                ${genres}
            </div>
            <p class="modal-overview">${movie.overview || "No hay descripción disponible."}</p>
        </div>
    `;
}

function closeModal() {
    modal.classList.remove("active");
    document.body.style.overflow = "auto";
}

modalClose.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", closeModal);

modal.addEventListener("click", (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

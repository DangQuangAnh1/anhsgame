let allMovies = [];
let currentFilter = 'all';
let currentTab = 'all';
let heroIndex = 0;

async function init() {
    const urlParams = new URLSearchParams(window.location.search);
    currentTab = urlParams.get('tab') || 'all';
    
    await loadMovies();
    setupSearch();
    updateNav();
    setupHero();
}

async function loadMovies() {
    try {
        const response = await fetch('/api/movies');
        allMovies = await response.json();
        displayMovies(allMovies);
        updateHero();
    } catch (error) {
        console.error('Error loading movies:', error);
        document.getElementById('moviesGrid').innerHTML = `
            <div class="no-results">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Lỗi tải dữ liệu</h3>
                <p>Vui lòng thử lại sau</p>
            </div>
        `;
    }
}

function displayMovies(movies) {
    const grid = document.getElementById('moviesGrid');
    
    if (movies.length === 0) {
        grid.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search"></i>
                <h3>Không tìm thấy phim nào</h3>
                <p>Thử tìm kiếm với từ khóa khác</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = movies.map((movie, index) => `
        <div class="movie-card" style="animation-delay: ${index * 0.1}s" onclick="goToMovie(${movie.id})">
            <div class="movie-poster">
                <div class="movie-rating">
                    <i class="fas fa-star"></i> ${movie.rating}
                </div>
                ${movie.poster}
            </div>
            <div class="movie-info">
                <div class="movie-title">${movie.title}</div>
                <div class="movie-meta">
                    <span><i class="fas fa-calendar"></i> ${movie.year}</span>
                    <span><i class="fas fa-clock"></i> ${movie.duration}</span>
                </div>
                <div class="movie-genres">
                    ${movie.genre.slice(0, 2).map(g => `<span class="genre-badge">${g}</span>`).join('')}
                </div>
            </div>
            <div class="movie-actions">
                <button class="action-btn" onclick="event.stopPropagation(); goToMovie(${movie.id})">
                    <i class="fas fa-play"></i> Xem
                </button>
                <button class="action-btn favorite ${isFavorite(movie.id) ? 'active' : ''}" 
                        onclick="event.stopPropagation(); toggleFavorite(${movie.id})">
                    <i class="fas fa-heart"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function goToMovie(id) {
    window.location.href = `/movie/${id}`;
}

function filterMovies(genre) {
    currentFilter = genre;
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    let filtered = allMovies;
    
    if (currentTab === 'favorites') {
        const favorites = getFavorites();
        filtered = filtered.filter(m => favorites.includes(m.id));
    } else if (currentTab === 'history') {
        const history = getHistory();
        filtered = filtered.filter(m => history.includes(m.id));
    }
    
    if (genre !== 'all') {
        filtered = filtered.filter(m => m.genre.includes(genre));
    }
    
    displayMovies(filtered);
}

function setupSearch() {
    const searchInput = document.getElementById('searchInput');
    let searchTimeout;
    
    searchInput.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(handleSearch, 300);
    });
}

function handleSearch() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    
    let filtered = allMovies;
    
    if (currentTab === 'favorites') {
        const favorites = getFavorites();
        filtered = filtered.filter(m => favorites.includes(m.id));
    } else if (currentTab === 'history') {
        const history = getHistory();
        filtered = filtered.filter(m => history.includes(m.id));
    }
    
    if (currentFilter !== 'all') {
        filtered = filtered.filter(m => m.genre.includes(currentFilter));
    }
    
    if (query) {
        filtered = filtered.filter(m => 
            m.title.toLowerCase().includes(query) ||
            m.description.toLowerCase().includes(query) ||
            m.genre.some(g => g.toLowerCase().includes(query))
        );
    }
    
    displayMovies(filtered);
}

function getFavorites() {
    const favs = localStorage.getItem('movie_favorites');
    return favs ? JSON.parse(favs) : [];
}

function isFavorite(id) {
    return getFavorites().includes(id);
}

function toggleFavorite(id) {
    let favorites = getFavorites();
    if (favorites.includes(id)) {
        favorites = favorites.filter(f => f !== id);
    } else {
        favorites.push(id);
    }
    localStorage.setItem('movie_favorites', JSON.stringify(favorites));
    
    if (currentTab === 'favorites') {
        filterMovies(currentFilter);
    } else {
        displayMovies(allMovies);
    }
}

function getHistory() {
    const hist = localStorage.getItem('movie_history');
    return hist ? JSON.parse(hist) : [];
}

function updateNav() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    if (currentTab === 'favorites') {
        document.getElementById('navFavorites').classList.add('active');
    } else if (currentTab === 'history') {
        document.getElementById('navHistory').classList.add('active');
    } else {
        document.getElementById('navHome').classList.add('active');
    }
    
    if (currentTab === 'favorites' || currentTab === 'history') {
        filterMovies('all');
    }
}

function setupHero() {
    setInterval(() => {
        if (allMovies.length > 0) {
            heroIndex = (heroIndex + 1) % Math.min(3, allMovies.length);
            updateHero();
        }
    }, 5000);
}

function updateHero() {
    if (allMovies.length === 0) return;
    
    const movie = allMovies[heroIndex];
    const heroTitle = document.getElementById('heroTitle');
    const heroDescription = document.getElementById('heroDescription');
    const heroSlide = document.querySelectorAll('.hero-slide')[heroIndex];
    
    heroTitle.textContent = movie.title;
    heroDescription.textContent = movie.description.substring(0, 100) + '...';
    
    document.querySelectorAll('.hero-slide').forEach((slide, index) => {
        slide.classList.toggle('active', index === heroIndex);
    });
    
    const watchBtn = document.querySelector('.hero-actions .btn-primary');
    watchBtn.onclick = () => goToMovie(movie.id);
}

// Khởi tạo khi DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

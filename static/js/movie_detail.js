
        const movieId = MOVIE_ID;
        let movie = null;
        
        async function loadMovie() {
            try {
                const response = await fetch(`/api/movie/${movieId}`);
                movie = await response.json();
                displayMovie();
            } catch (error) {
                console.error('Error loading movie:', error);
                document.getElementById('movieDetail').innerHTML = `
                    <div class="loading">
                        <i class="fas fa-exclamation-triangle" style="font-size: 3em; margin-bottom: 20px;"></i>
                        <p>Không tìm thấy phim</p>
                    </div>
                `;
            }
        }
        
        function displayMovie() {
            const heroContainer = document.getElementById('movieDetail');
            const detailsContainer = document.getElementById('movieDetails');
            const userRating = getUserRating(movieId);
            
            heroContainer.innerHTML = `
                <div class="movie-hero">
                    <div class="movie-poster-large">
                        ${movie.poster}
                    </div>
                    <div class="movie-info">
                        <h1 class="movie-title">${movie.title}</h1>
                        <div class="movie-meta-row">
                            <div class="movie-meta-item">
                                <i class="fas fa-calendar"></i>
                                <span>${movie.year}</span>
                            </div>
                            <div class="movie-meta-item">
                                <i class="fas fa-clock"></i>
                                <span>${movie.duration}</span>
                            </div>
                            <div class="movie-rating-large">
                                <i class="fas fa-star"></i>
                                ${movie.rating}
                            </div>
                        </div>
                        <div class="movie-genres">
                            ${movie.genre.map(g => `<span class="genre-tag">${g}</span>`).join('')}
                        </div>
                        <p class="movie-description">${movie.description}</p>
                        <div class="action-buttons">
                            <a href="/watch/${movieId}" class="btn btn-primary">
                                <i class="fas fa-play"></i> Xem phim
                            </a>
                            <button class="btn btn-secondary" onclick="playTrailer()">
                                <i class="fas fa-play-circle"></i> Trailer
                            </button>
                            <button class="btn btn-favorite ${isFavorite(movieId) ? 'active' : ''}" 
                                    onclick="toggleFavorite(${movieId})">
                                <i class="fas fa-heart"></i> ${isFavorite(movieId) ? 'Đã yêu thích' : 'Yêu thích'}
                            </button>
                        </div>
                    </div>
                </div>
            `;
            
            detailsContainer.innerHTML = `
                <div class="details-section">
                    <h2><i class="fas fa-info-circle"></i> Thông tin phim</h2>
                    <div class="details-grid">
                        <div class="detail-item">
                            <span class="detail-label">Đạo diễn</span>
                            <span class="detail-value">${movie.director}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Năm sản xuất</span>
                            <span class="detail-value">${movie.year}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Thời lượng</span>
                            <span class="detail-value">${movie.duration}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Đánh giá</span>
                            <span class="detail-value"><i class="fas fa-star" style="color: var(--primary-color);"></i> ${movie.rating}/10</span>
                        </div>
                    </div>
                </div>
                
                <div class="details-section">
                    <h2><i class="fas fa-users"></i> Diễn viên</h2>
                    <div class="cast-list">
                        ${movie.cast.map(actor => `<div class="cast-item">${actor}</div>`).join('')}
                    </div>
                </div>
                
                <div class="rating-section">
                    <h2><i class="fas fa-star"></i> Đánh giá của bạn</h2>
                    <div class="rating-input">
                        <span>Đánh giá:</span>
                        <div class="stars" id="stars">
                            ${[1,2,3,4,5].map(i => 
                                `<span class="star" onclick="rateMovie(${i})" style="color: ${i <= (userRating || 0) ? 'var(--primary-color)' : 'rgba(255,255,255,0.3)'}">⭐</span>`
                            ).join('')}
                        </div>
                        ${userRating ? `<span style="margin-left: 10px; font-size: 1.2em; font-weight: 600;">Bạn đã đánh giá: ${userRating}/5 ⭐</span>` : ''}
                    </div>
                    ${userRating ? `<div class="user-rating">Cảm ơn bạn đã đánh giá phim này!</div>` : ''}
                </div>
            `;
            
            addToHistory(movieId);
        }
        
        function isFavorite(id) {
            const favs = localStorage.getItem('movie_favorites');
            return favs ? JSON.parse(favs).includes(id) : false;
        }
        
        function toggleFavorite(id) {
            let favorites = localStorage.getItem('movie_favorites');
            favorites = favorites ? JSON.parse(favorites) : [];
            
            if (favorites.includes(id)) {
                favorites = favorites.filter(f => f !== id);
            } else {
                favorites.push(id);
            }
            
            localStorage.setItem('movie_favorites', JSON.stringify(favorites));
            displayMovie();
        }
        
        function addToHistory(id) {
            let history = localStorage.getItem('movie_history');
            history = history ? JSON.parse(history) : [];
            
            if (!history.includes(id)) {
                history.unshift(id);
                if (history.length > 50) history.pop();
                localStorage.setItem('movie_history', JSON.stringify(history));
            }
        }
        
        function getUserRating(id) {
            const ratings = localStorage.getItem('movie_ratings');
            return ratings ? (JSON.parse(ratings)[id] || 0) : 0;
        }
        
        function rateMovie(rating) {
            let ratings = localStorage.getItem('movie_ratings');
            ratings = ratings ? JSON.parse(ratings) : {};
            ratings[movieId] = rating;
            localStorage.setItem('movie_ratings', JSON.stringify(ratings));
            displayMovie();
        }
        
        function playTrailer() {
            if (movie && movie.trailer) {
                window.open(movie.trailer, '_blank');
            } else {
                alert('Trailer không khả dụng');
            }
        }
        
        loadMovie();
    
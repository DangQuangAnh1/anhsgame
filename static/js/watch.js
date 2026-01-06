
        const movieId = MOVIE_ID;
        let movie = null;
        const video = document.getElementById('videoPlayer');
        let isPlaying = false;
        let hideControlsTimeout;
        let isControlsVisible = false;
        
        async function loadMovie() {
            try {
                const response = await fetch(`/api/movie/${movieId}`);
                movie = await response.json();
                
                document.getElementById('movieTitleMinimal').textContent = movie.title;
                video.src = movie.video_url;
                video.load();
                
                addToHistory(movieId);
                saveWatchProgress(movieId, 0);
            } catch (error) {
                console.error('Error loading movie:', error);
            }
        }
        
        video.addEventListener('loadedmetadata', () => {
            document.getElementById('loadingOverlay').style.display = 'none';
            updateDuration();
            loadWatchProgress();
        });
        
        video.addEventListener('timeupdate', () => {
            updateProgress();
            saveWatchProgress(movieId, video.currentTime);
        });
        
        video.addEventListener('play', () => {
            isPlaying = true;
            updatePlayPauseIcon();
            showPlayPauseOverlay('pause');
        });
        
        video.addEventListener('pause', () => {
            isPlaying = false;
            updatePlayPauseIcon();
            showPlayPauseOverlay('play');
        });
        
        video.addEventListener('waiting', () => {
            document.getElementById('loadingOverlay').style.display = 'flex';
        });
        
        video.addEventListener('canplay', () => {
            document.getElementById('loadingOverlay').style.display = 'none';
        });
        
        document.getElementById('playPauseBtn').addEventListener('click', () => {
            if (isPlaying) {
                video.pause();
            } else {
                video.play();
            }
        });
        
        document.getElementById('progressContainer').addEventListener('click', (e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            video.currentTime = percent * video.duration;
        });
        
        document.getElementById('volumeSlider').addEventListener('click', (e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            video.volume = Math.max(0, Math.min(1, percent));
            updateVolumeDisplay();
        });
        
        document.getElementById('muteBtn').addEventListener('click', () => {
            if (video.volume > 0) {
                video.volume = 0;
            } else {
                video.volume = 1;
            }
            updateVolumeDisplay();
        });
        
        document.getElementById('fullscreenBtn').addEventListener('click', () => {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen();
            } else {
                document.exitFullscreen();
            }
        });
        
        document.getElementById('qualityBtn').addEventListener('click', (e) => {
            e.stopPropagation();
            const menu = document.getElementById('qualityMenu');
            menu.classList.toggle('show');
        });
        
        function updateProgress() {
            const percent = (video.currentTime / video.duration) * 100;
            document.getElementById('progressFilled').style.width = percent + '%';
            document.getElementById('currentTime').textContent = formatTime(video.currentTime);
        }
        
        function updateDuration() {
            document.getElementById('duration').textContent = formatTime(video.duration);
        }
        
        function formatTime(seconds) {
            if (isNaN(seconds)) return '0:00';
            const hours = Math.floor(seconds / 3600);
            const mins = Math.floor((seconds % 3600) / 60);
            const secs = Math.floor(seconds % 60);
            
            if (hours > 0) {
                return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
            }
            return `${mins}:${secs.toString().padStart(2, '0')}`;
        }
        
        function updatePlayPauseIcon() {
            const icon = document.getElementById('playPauseBtn').querySelector('i');
            icon.className = isPlaying ? 'fas fa-pause' : 'fas fa-play';
        }
        
        function updateVolumeDisplay() {
            const icon = document.getElementById('muteBtn').querySelector('i');
            const volumeFilled = document.getElementById('volumeFilled');
            
            if (video.volume === 0) {
                icon.className = 'fas fa-volume-mute';
            } else if (video.volume < 0.5) {
                icon.className = 'fas fa-volume-down';
            } else {
                icon.className = 'fas fa-volume-up';
            }
            
            volumeFilled.style.width = (video.volume * 100) + '%';
        }
        
        function showPlayPauseOverlay(type) {
            const overlay = document.getElementById('playPauseOverlay');
            const icon = overlay.querySelector('i');
            icon.className = type === 'play' ? 'fas fa-play' : 'fas fa-pause';
            overlay.classList.add('show');
            setTimeout(() => {
                overlay.classList.remove('show');
            }, 500);
        }
        
        function changeQuality(quality) {
            document.querySelectorAll('.quality-option').forEach(opt => {
                opt.classList.remove('active');
            });
            event.target.classList.add('active');
            document.getElementById('qualityMenu').classList.remove('show');
            console.log('Changed quality to:', quality);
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
        
        function saveWatchProgress(id, time) {
            let progress = localStorage.getItem('movie_progress');
            progress = progress ? JSON.parse(progress) : {};
            progress[id] = time;
            localStorage.setItem('movie_progress', JSON.stringify(progress));
        }
        
        function loadWatchProgress() {
            const progress = localStorage.getItem('movie_progress');
            if (progress) {
                const data = JSON.parse(progress);
                if (data[movieId] && data[movieId] > 10) {
                    if (confirm('Bạn có muốn tiếp tục xem từ vị trí đã lưu không?')) {
                        video.currentTime = data[movieId];
                    }
                }
            }
        }
        
        function showControls() {
            document.getElementById('controlsOverlay').classList.add('show');
            document.getElementById('headerMinimal').classList.add('show');
            isControlsVisible = true;
            clearTimeout(hideControlsTimeout);
            
            if (isPlaying) {
                hideControlsTimeout = setTimeout(() => {
                    document.getElementById('controlsOverlay').classList.remove('show');
                    document.getElementById('headerMinimal').classList.remove('show');
                    isControlsVisible = false;
                }, 3000);
            }
        }
        
        function hideControls() {
            if (isPlaying) {
                document.getElementById('controlsOverlay').classList.remove('show');
                document.getElementById('headerMinimal').classList.remove('show');
                isControlsVisible = false;
            }
        }
        
        document.addEventListener('mousemove', () => {
            showControls();
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                if (isPlaying) {
                    video.pause();
                } else {
                    video.play();
                }
            } else if (e.code === 'ArrowLeft') {
                video.currentTime = Math.max(0, video.currentTime - 10);
            } else if (e.code === 'ArrowRight') {
                video.currentTime = Math.min(video.duration, video.currentTime + 10);
            } else if (e.code === 'ArrowUp') {
                video.volume = Math.min(1, video.volume + 0.1);
                updateVolumeDisplay();
            } else if (e.code === 'ArrowDown') {
                video.volume = Math.max(0, video.volume - 0.1);
                updateVolumeDisplay();
            } else if (e.code === 'KeyF') {
                if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen();
                } else {
                    document.exitFullscreen();
                }
            }
        });
        
        video.addEventListener('click', () => {
            if (isPlaying) {
                video.pause();
            } else {
                video.play();
            }
        });
        
        loadMovie();
    
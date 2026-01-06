"""
Ứng dụng web Flask - Game Nuôi Thú & Website Xem Phim
"""
from flask import Flask, render_template, jsonify, request
import os
import socket
import json

app = Flask(__name__)

@app.route('/')
def index():
    """Trang chủ"""
    return render_template('index.html')

@app.route('/game')
def game():
    """Trang game nuôi thú"""
    return render_template('game.html')

@app.route('/clear')
def clear_data():
    """Trang xóa dữ liệu"""
    return render_template('clear_data.html')

@app.route('/movies')
def movies():
    """Trang danh sách phim"""
    return render_template('movies.html')

@app.route('/movie/<int:movie_id>')
def movie_detail(movie_id):
    """Trang chi tiết phim"""
    return render_template('movie_detail.html', movie_id=movie_id)

@app.route('/watch/<int:movie_id>')
def watch_movie(movie_id):
    """Trang xem phim"""
    return render_template('watch.html', movie_id=movie_id)

@app.route('/api/movies')
def api_movies():
    """API trả về danh sách phim"""
    return jsonify(get_movies())

@app.route('/api/movie/<int:movie_id>')
def api_movie_detail(movie_id):
    """API trả về chi tiết phim"""
    movies = get_movies()
    movie = next((m for m in movies if m['id'] == movie_id), None)
    if movie:
        return jsonify(movie)
    return jsonify({'error': 'Movie not found'}), 404

def get_movies():
    """Danh sách phim mẫu"""
    return [
        {
            'id': 1,
            'title': 'Avengers: Endgame',
            'description': 'Sau sự kiện tàn phá của Thanos, các siêu anh hùng còn lại phải đoàn kết để đảo ngược thiệt hại.',
            'poster': '🎬',
            'year': 2019,
            'genre': ['Hành động', 'Khoa học viễn tưởng', 'Phiêu lưu'],
            'rating': 8.4,
            'duration': '181 phút',
            'director': 'Anthony Russo, Joe Russo',
            'cast': ['Robert Downey Jr.', 'Chris Evans', 'Mark Ruffalo'],
            'video_url': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            'trailer': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4'
        },
        {
            'id': 2,
            'title': 'The Dark Knight',
            'description': 'Batman phải chấp nhận một trong những bài kiểm tra tâm lý và thể chất lớn nhất trong khả năng của mình.',
            'poster': '🦇',
            'year': 2008,
            'genre': ['Hành động', 'Tội phạm', 'Kịch tính'],
            'rating': 9.0,
            'duration': '152 phút',
            'director': 'Christopher Nolan',
            'cast': ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart'],
            'video_url': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
            'trailer': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4'
        },
        {
            'id': 3,
            'title': 'Inception',
            'description': 'Một tên trộm chuyên đánh cắp bí mật từ tiềm thức được giao nhiệm vụ bất khả thi.',
            'poster': '🌀',
            'year': 2010,
            'genre': ['Khoa học viễn tưởng', 'Hành động', 'Thriller'],
            'rating': 8.8,
            'duration': '148 phút',
            'director': 'Christopher Nolan',
            'cast': ['Leonardo DiCaprio', 'Marion Cotillard', 'Tom Hardy'],
            'video_url': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
            'trailer': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4'
        },
        {
            'id': 4,
            'title': 'Parasite',
            'description': 'Một gia đình nghèo khó lập kế hoạch để con cái của họ được làm việc cho một gia đình giàu có.',
            'poster': '🏠',
            'year': 2019,
            'genre': ['Kịch tính', 'Hài kịch', 'Thriller'],
            'rating': 8.6,
            'duration': '132 phút',
            'director': 'Bong Joon-ho',
            'cast': ['Song Kang-ho', 'Lee Sun-kyun', 'Cho Yeo-jeong'],
            'video_url': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
            'trailer': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4'
        },
        {
            'id': 5,
            'title': 'The Matrix',
            'description': 'Một lập trình viên máy tính khám phá ra rằng thực tế là một mô phỏng máy tính.',
            'poster': '💊',
            'year': 1999,
            'genre': ['Khoa học viễn tưởng', 'Hành động'],
            'rating': 8.7,
            'duration': '136 phút',
            'director': 'Lana Wachowski, Lilly Wachowski',
            'cast': ['Keanu Reeves', 'Laurence Fishburne', 'Carrie-Anne Moss'],
            'video_url': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
            'trailer': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4'
        },
        {
            'id': 6,
            'title': 'Interstellar',
            'description': 'Một nhóm nhà thám hiểm đi qua lỗ sâu để tìm kiếm một hành tinh mới cho nhân loại.',
            'poster': '🌌',
            'year': 2014,
            'genre': ['Khoa học viễn tưởng', 'Phiêu lưu', 'Kịch tính'],
            'rating': 8.6,
            'duration': '169 phút',
            'director': 'Christopher Nolan',
            'cast': ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'],
            'video_url': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4',
            'trailer': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4'
        },
        {
            'id': 7,
            'title': 'Pulp Fiction',
            'description': 'Cuộc sống của hai tay súng, một võ sĩ quyền anh, một cặp đôi và một cặp tội phạm.',
            'poster': '🔫',
            'year': 1994,
            'genre': ['Tội phạm', 'Kịch tính'],
            'rating': 8.9,
            'duration': '154 phút',
            'director': 'Quentin Tarantino',
            'cast': ['John Travolta', 'Samuel L. Jackson', 'Uma Thurman'],
            'video_url': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            'trailer': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4'
        },
        {
            'id': 8,
            'title': 'The Shawshank Redemption',
            'description': 'Hai người bạn trong tù gắn kết qua nhiều năm, tìm thấy sự cứu rỗi và hành vi tốt.',
            'poster': '🔓',
            'year': 1994,
            'genre': ['Kịch tính'],
            'rating': 9.3,
            'duration': '142 phút',
            'director': 'Frank Darabont',
            'cast': ['Tim Robbins', 'Morgan Freeman', 'Bob Gunton'],
            'video_url': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
            'trailer': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4'
        }
    ]

def find_free_port(start_port=5000, max_port=5100):
    """Tìm port trống"""
    for port in range(start_port, max_port):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            if s.connect_ex(('localhost', port)) != 0:
                return port
    return None

if __name__ == '__main__':
    # Tạo thư mục templates nếu chưa có
    os.makedirs('templates', exist_ok=True)
    os.makedirs('static/css', exist_ok=True)
    os.makedirs('static/js', exist_ok=True)
    
    # Lấy port từ environment variable (cho production) hoặc tìm port trống
    port = int(os.environ.get('PORT', 0))
    if port == 0:
        port = find_free_port(5000, 5100)
        if port is None:
            print("Không tìm thấy port trống trong khoảng 5000-5100")
            port = 5000
    
    # Debug mode chỉ bật trong development
    debug = os.environ.get('FLASK_DEBUG', 'False').lower() == 'true'
    
    # Lấy IP local để hiển thị
    import socket
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        local_ip = s.getsockname()[0]
        s.close()
    except:
        local_ip = "localhost"
    
    print("=" * 50)
    print("Đang khởi động ứng dụng web...")
    print(f"Truy cập local: http://127.0.0.1:{port}")
    print(f"Truy cập từ máy khác: http://{local_ip}:{port}")
    print(f"Debug mode: {debug}")
    print("Nhấn Ctrl+C để dừng server")
    print("=" * 50)
    
    app.run(debug=debug, host='0.0.0.0', port=port)

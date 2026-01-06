"""
Ứng dụng web Flask - Game Nuôi Thú & Website Xem Phim
"""
import eventlet
eventlet.monkey_patch()

from flask import Flask, render_template, jsonify, request
from flask_socketio import SocketIO, emit, join_room, leave_room
import os
import socket
import json
import uuid
from datetime import datetime

app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='eventlet')

# Lưu trữ các room
rooms = {}

@app.route('/')
def index():
    """Trang chủ"""
    return render_template('index.html')

@app.route('/games')
def games_menu():
    """Trang menu chọn game"""
    return render_template('games_menu.html')

@app.route('/game/pet')
def game_pet():
    """Trang game nuôi thú"""
    return render_template('game.html')

@app.route('/game/chess')
def game_chess():
    """Trang game cờ tướng"""
    return render_template('chess.html')

@app.route('/game/chess/room')
def chess_room():
    """Trang tạo/join room cờ tướng"""
    return render_template('chess_room.html')

@app.route('/game/chess/play/<room_id>')
def chess_play(room_id):
    """Trang chơi cờ tướng trong room"""
    return render_template('chess_online.html', room_id=room_id)

# SocketIO Events
@socketio.on('create_room')
def handle_create_room(data):
    """Tạo room mới"""
    room_id = str(uuid.uuid4())[:8].upper()
    player_name = data.get('player_name', 'Player 1')
    
    rooms[room_id] = {
        'id': room_id,
        'players': [{'id': request.sid, 'name': player_name, 'color': 'red', 'socket_id': request.sid}],
        'board': None,
        'current_player': 'red',
        'created_at': datetime.now().isoformat(),
        'status': 'waiting'
    }
    
    join_room(room_id)
    # Gửi room_created đến player 1 để set myColor
    emit('room_created', {'room_id': room_id, 'player_color': 'red', 'socket_id': request.sid}, room=request.sid)
    # Gửi room_info đến cả room (hiện tại chỉ có player 1)
    socketio.emit('room_info', rooms[room_id], room=room_id)
    print(f"Room {room_id} created by {player_name} (socket_id: {request.sid[:8]}). Players: {len(rooms[room_id]['players'])}")
    print(f"  Sent room_created to player 1 and room_info to room")

@socketio.on('join_room')
def handle_join_room(data):
    """Join vào room"""
    room_id = data.get('room_id', '').upper()
    player_name = data.get('player_name', 'Player')
    
    if not room_id:
        emit('error', {'message': 'Mã room không hợp lệ!'}, room=request.sid)
        return
    
    if room_id not in rooms:
        print(f"Room {room_id} not found. Available rooms: {list(rooms.keys())}")
        # Tự động tạo room mới nếu chưa tồn tại (trường hợp vào trực tiếp URL)
        print(f"Auto-creating room {room_id} for {player_name}")
        rooms[room_id] = {
            'id': room_id,
            'players': [{'id': request.sid, 'name': player_name, 'color': 'red', 'socket_id': request.sid}],
            'board': None,
            'current_player': 'red',
            'created_at': datetime.now().isoformat(),
            'status': 'waiting'
        }
        join_room(room_id)
        emit('room_created', {'room_id': room_id, 'player_color': 'red', 'socket_id': request.sid}, room=request.sid)
        socketio.emit('room_info', rooms[room_id], room=room_id)  # Gửi đến cả room
        print(f"Auto-created room {room_id} for {player_name} (socket_id: {request.sid[:8]})")
        return
    
    room = rooms[room_id]
    
    # Kiểm tra xem player đã trong room chưa (trường hợp reconnect)
    # Tìm bằng cả id và socket_id, và cả name để match reconnect
    print(f"Checking for existing player - socket_id: {request.sid[:8]}, name: {player_name}")
    print(f"  Current players in room: {[(p.get('name'), p.get('color'), p.get('id', 'no-id')[:8] if 'id' in p else 'no-id', p.get('socket_id', 'no-socket')[:8] if 'socket_id' in p else 'no-socket') for p in room['players']]}")
    existing_player = None
    for p in room['players']:
        if (p.get('id') == request.sid or 
            p.get('socket_id') == request.sid or
            (p.get('name') == player_name and len(room['players']) == 1)):
            existing_player = p
            print(f"  ✓ Found existing player: {p.get('name')} ({p.get('color')})")
            break
    
    if not existing_player:
        print(f"  ✗ No existing player found, will add as new player")
    
    if existing_player:
        # Player đã trong room, chỉ cần join lại (cho phép reconnect ngay cả khi room đã playing)
        # Cập nhật socket_id nếu cần
        if existing_player.get('socket_id') != request.sid:
            existing_player['socket_id'] = request.sid
        if existing_player.get('id') != request.sid:
            existing_player['id'] = request.sid
        join_room(room_id)
        
        # Gửi lại events để sync - QUAN TRỌNG: giữ nguyên color của player
        player_color = existing_player.get('color')
        print(f"Player {existing_player['name']} reconnected to room {room_id} with color: {player_color}")
        if player_color == 'red':
            emit('room_created', {'room_id': room_id, 'player_color': 'red', 'socket_id': request.sid}, room=request.sid)
        else:
            emit('room_joined', {'room_id': room_id, 'player_color': 'black', 'socket_id': request.sid}, room=request.sid)
        
        socketio.emit('room_info', room, room=room_id)  # Gửi đến cả room để sync
        if room['board']:
            socketio.emit('board_updated', {'board': room['board']}, room=room_id)
        socketio.emit('current_player_update', {'current_player': room['current_player']}, room=room_id)
        print(f"  ✓ Reconnected player color: {player_color}")
        return
    
    # Nếu chưa có trong room, kiểm tra có thể join không
    if len(room['players']) >= 2:
        emit('error', {'message': 'Room đã đầy!'}, room=request.sid)
        return
    
    # Cho phép join nếu room đang waiting HOẶC nếu chỉ có 1 player (có thể player 1 đã disconnect)
    if room['status'] != 'waiting':
        # Room đã bắt đầu
        if len(room['players']) == 0:
            # Room trống, player đầu tiên reconnect phải là red (player 1)
            print(f"Room {room_id} is playing but empty, first reconnecting player will be red")
            new_player_color = 'red'
        elif len(room['players']) == 1:
            # Room có 1 player, xác định color dựa trên player còn lại
            print(f"Room {room_id} is playing but only has 1 player, allowing join")
            remaining_player = room['players'][0]
            if remaining_player['color'] == 'red':
                # Player còn lại là red, player mới phải là black
                new_player_color = 'black'
            else:
                # Player còn lại là black, player mới phải là red
                new_player_color = 'red'
            print(f"  Remaining player: {remaining_player['name']} ({remaining_player['color']})")
            print(f"  New player color: {new_player_color}")
        else:
            # Room đã đầy
            emit('error', {'message': 'Room đã bắt đầu!'}, room=request.sid)
            return
    else:
        # Room đang waiting
        if len(room['players']) == 0:
            # Room trống, player đầu tiên phải là red
            new_player_color = 'red'
            print(f"Room {room_id} is waiting and empty, first player will be red")
        else:
            # Room có 1 player, player mới là player 2 nên color là black
            new_player_color = 'black'
            print(f"Room {room_id} is waiting, new player color: {new_player_color}")
    
    # Thêm player 2
    room['players'].append({'id': request.sid, 'name': player_name, 'color': new_player_color, 'socket_id': request.sid})
    if room['status'] == 'waiting':
        room['status'] = 'playing'
    
    join_room(room_id)
    
    # Khởi tạo board ngay khi có đủ 2 người
    if room['board'] is None:
        init_board_for_room(room_id)
    
    # Gửi thông tin room và board đến tất cả players trong room
    # QUAN TRỌNG: Gửi room_joined TRƯỚC để player 2 set myColor
    emit('room_joined', {'room_id': room_id, 'player_color': 'black', 'socket_id': request.sid}, room=request.sid)
    print(f"  ✓ Sent room_joined to player 2 (socket_id: {request.sid[:8]})")
    
    # Gửi room_info đến cả room để cả 2 người nhận được (bao gồm cả player 1)
    # Đảm bảo gửi cả current_player để client sync đúng
    socketio.emit('room_info', room, room=room_id)  # Dùng socketio.emit để gửi đến cả room
    print(f"  ✓ Sent room_info to all players in room")
    
    # Gửi board_updated đến cả room
    if room['board']:
        socketio.emit('board_updated', {'board': room['board']}, room=room_id)
        print(f"  ✓ Sent board_updated to all players")
    else:
        print(f"  ✗ No board to send!")
    
    # Gửi thêm current_player update để đảm bảo sync
    socketio.emit('current_player_update', {'current_player': room['current_player']}, room=room_id)
    print(f"  ✓ Sent current_player_update to all players")
    
    print(f"✓ All events sent to room {room_id}")
    print(f"  Room status: {room['status']}")
    print(f"  Players count: {len(room['players'])}")
    print(f"  Board initialized: {room['board'] is not None}")
    if room['board']:
        piece_count = sum(1 for row in room['board'] for cell in row if cell)
        print(f"  Board pieces: {piece_count}")
    
    # Debug: In ra thông tin players để kiểm tra
    if len(room['players']) >= 1:
        print(f"  Player 1: {room['players'][0]['name']} ({room['players'][0]['color']}) - socket_id: {room['players'][0]['socket_id'][:8]}")
    if len(room['players']) >= 2:
        print(f"  Player 2: {room['players'][1]['name']} ({room['players'][1]['color']}) - socket_id: {room['players'][1]['socket_id'][:8]}")
    
    print(f"Room {room_id}: Player 2 joined. Total players: {len(room['players'])}")
    print(f"  Players: {[(p['name'], p['color'], p['id'][:8] if 'id' in p else 'no-id', p.get('socket_id', 'no-socket')[:8] if 'socket_id' in p else 'no-socket') for p in room['players']]}")
    print(f"  Current player: {room['current_player']}")
    print(f"  Board initialized: {room['board'] is not None}")
    print(f"  Board has pieces: {sum(1 for row in room['board'] for cell in row if cell) if room['board'] else 0}")

@socketio.on('make_move')
def handle_make_move(data):
    """Xử lý nước đi"""
    room_id = data.get('room_id')
    from_pos = data.get('from')
    to_pos = data.get('to')
    
    if room_id not in rooms:
        return
    
    room = rooms[room_id]
    
    # Kiểm tra lượt chơi - tìm player bằng cả id và socket_id
    player = None
    for p in room['players']:
        if p['id'] == request.sid or p.get('socket_id') == request.sid:
            player = p
            break
    
    print(f"Move attempt - Socket: {request.sid[:8]}")
    print(f"  Player found: {player['name'] if player else 'None'}")
    print(f"  Player color: {player['color'] if player else 'None'}")
    print(f"  Current turn: {room['current_player']}")
    print(f"  All players: {[(p['name'], p['color'], p['id'][:8] if 'id' in p else 'no-id') for p in room['players']]}")
    
    if not player:
        print(f"  ✗ Player not found!")
        emit('error', {'message': 'Bạn chưa tham gia room này!'}, room=request.sid)
        return
    
    if player['color'] != room['current_player']:
        print(f"  ✗ Wrong turn! Player: {player['color']}, Current: {room['current_player']}")
        emit('error', {'message': f'Chưa đến lượt bạn! Lượt hiện tại: {"Đỏ" if room["current_player"] == "red" else "Đen"}'}, room=request.sid)
        return
    
    print(f"  ✓ Correct turn! Processing move...")
    
    # Cập nhật board (logic sẽ được xử lý ở client)
    # Gửi nước đi cho tất cả trong room
    socketio.emit('move_made', {
        'from': from_pos,
        'to': to_pos,
        'player': player['color'],
        'board': data.get('board')
    }, room=room_id)
    
    # Đổi lượt
    room['current_player'] = 'black' if room['current_player'] == 'red' else 'red'
    room['board'] = data.get('board')
    
    # Gửi update current_player đến cả room
    socketio.emit('current_player_update', {'current_player': room['current_player']}, room=room_id)
    socketio.emit('room_info', room, room=room_id)  # Gửi lại room_info với current_player mới

@socketio.on('reset_game')
def handle_reset_game(data):
    """Reset game"""
    room_id = data.get('room_id')
    if room_id in rooms:
        room = rooms[room_id]
        if len(room['players']) == 2:
            init_board_for_room(room_id)
            room['current_player'] = 'red'
            socketio.emit('board_updated', {'board': room['board']}, room=room_id)
            socketio.emit('room_info', room, room=room_id)

@socketio.on('disconnect')
def handle_disconnect():
    """Xử lý khi người chơi disconnect"""
    print(f"Player disconnected: socket_id = {request.sid[:8]}")
    # Tìm và xóa player khỏi room
    for room_id, room in list(rooms.items()):
        # Tìm player bằng cả id và socket_id
        original_count = len(room['players'])
        room['players'] = [p for p in room['players'] 
                           if p.get('id') != request.sid and p.get('socket_id') != request.sid]
        new_count = len(room['players'])
        
        if original_count != new_count:
            print(f"  Removed player from room {room_id}: {original_count} -> {new_count} players")
            if len(room['players']) == 0:
                # Không xóa room ngay, giữ lại để reconnect
                print(f"  Room {room_id} is now empty, keeping for reconnect")
            else:
                # Thông báo cho player còn lại
                socketio.emit('player_left', {'room_id': room_id}, room=room_id)
                print(f"  Notified remaining players in room {room_id}")

def init_board_for_room(room_id):
    """Khởi tạo board cho room"""
    if room_id not in rooms:
        print(f"Error: Room {room_id} not found when initializing board")
        return
    
    board = [[None for _ in range(9)] for _ in range(10)]
    
    # Đặt quân Đỏ
    board[0][0] = {'type': 'rook', 'color': 'red'}
    board[0][1] = {'type': 'horse', 'color': 'red'}
    board[0][2] = {'type': 'elephant', 'color': 'red'}
    board[0][3] = {'type': 'advisor', 'color': 'red'}
    board[0][4] = {'type': 'king', 'color': 'red'}
    board[0][5] = {'type': 'advisor', 'color': 'red'}
    board[0][6] = {'type': 'elephant', 'color': 'red'}
    board[0][7] = {'type': 'horse', 'color': 'red'}
    board[0][8] = {'type': 'rook', 'color': 'red'}
    board[2][1] = {'type': 'cannon', 'color': 'red'}
    board[2][7] = {'type': 'cannon', 'color': 'red'}
    board[3][0] = {'type': 'pawn', 'color': 'red'}
    board[3][2] = {'type': 'pawn', 'color': 'red'}
    board[3][4] = {'type': 'pawn', 'color': 'red'}
    board[3][6] = {'type': 'pawn', 'color': 'red'}
    board[3][8] = {'type': 'pawn', 'color': 'red'}
    
    # Đặt quân Đen
    board[9][0] = {'type': 'rook', 'color': 'black'}
    board[9][1] = {'type': 'horse', 'color': 'black'}
    board[9][2] = {'type': 'elephant', 'color': 'black'}
    board[9][3] = {'type': 'advisor', 'color': 'black'}
    board[9][4] = {'type': 'king', 'color': 'black'}
    board[9][5] = {'type': 'advisor', 'color': 'black'}
    board[9][6] = {'type': 'elephant', 'color': 'black'}
    board[9][7] = {'type': 'horse', 'color': 'black'}
    board[9][8] = {'type': 'rook', 'color': 'black'}
    board[7][1] = {'type': 'cannon', 'color': 'black'}
    board[7][7] = {'type': 'cannon', 'color': 'black'}
    board[6][0] = {'type': 'pawn', 'color': 'black'}
    board[6][2] = {'type': 'pawn', 'color': 'black'}
    board[6][4] = {'type': 'pawn', 'color': 'black'}
    board[6][6] = {'type': 'pawn', 'color': 'black'}
    board[6][8] = {'type': 'pawn', 'color': 'black'}
    
    rooms[room_id]['board'] = board
    print(f"Board initialized for room {room_id}. Total pieces: {sum(1 for row in board for cell in row if cell)}")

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

@app.route('/fireworks')
def fireworks():
    """Trang hiệu ứng pháo hoa"""
    return render_template('fireworks.html')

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
    
    socketio.run(app, debug=debug, host='0.0.0.0', port=port, allow_unsafe_werkzeug=True)

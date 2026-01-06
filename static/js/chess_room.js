// Socket.IO connection
const socket = io();

let currentRoomId = null;

socket.on('connect', () => {
    console.log('Connected to server');
});

socket.on('room_created', (data) => {
    currentRoomId = data.room_id;
    // Lưu thông tin vào localStorage
    localStorage.setItem('room_id', data.room_id);
    localStorage.setItem('player_color', data.player_color);
    const playerName = document.getElementById('createName').value.trim();
    if (playerName) {
        localStorage.setItem('player_name', playerName);
    }
    showRoomInfo(data.room_id, 'waiting', 'Đỏ (Đi trước)');
    showMessage(`Room ${data.room_id} đã được tạo! Chia sẻ mã này cho người chơi khác.`, 'success');
    
    // Lắng nghe khi có người join
    socket.on('room_info', (room) => {
        if (room.id === currentRoomId && room.status === 'playing' && room.players.length === 2) {
            window.location.href = `/game/chess/play/${currentRoomId}`;
        }
    });
});

socket.on('room_joined', (data) => {
    currentRoomId = data.room_id;
    // Lưu thông tin vào localStorage
    localStorage.setItem('room_id', data.room_id);
    localStorage.setItem('player_color', data.player_color);
    showMessage(`Đã tham gia room ${data.room_id}!`, 'success');
    
    // Redirect đến game
    setTimeout(() => {
        window.location.href = `/game/chess/play/${currentRoomId}`;
    }, 1000);
});

socket.on('room_info', (room) => {
    if (room.status === 'playing' && room.players.length === 2) {
        window.location.href = `/game/chess/play/${currentRoomId}`;
    } else {
        updateRoomInfo(room);
    }
});

socket.on('error', (data) => {
    showMessage(data.message, 'error');
});

socket.on('player_left', (data) => {
    showMessage('Người chơi khác đã rời khỏi room!', 'error');
});

function createRoom() {
    const playerName = document.getElementById('createName').value.trim();
    if (!playerName) {
        showMessage('Vui lòng nhập tên của bạn!', 'error');
        return;
    }
    
    socket.emit('create_room', { player_name: playerName });
}

function joinRoom() {
    const roomId = document.getElementById('joinRoomId').value.trim().toUpperCase();
    const playerName = document.getElementById('joinName').value.trim();
    
    if (!roomId) {
        showMessage('Vui lòng nhập mã room!', 'error');
        return;
    }
    
    if (!playerName) {
        showMessage('Vui lòng nhập tên của bạn!', 'error');
        return;
    }
    
    // Lưu thông tin vào localStorage
    localStorage.setItem('player_name', playerName);
    localStorage.setItem('room_id', roomId);
    
    socket.emit('join_room', { room_id: roomId, player_name: playerName });
}

function showRoomInfo(roomId, status, players) {
    document.getElementById('roomInfo').style.display = 'block';
    document.getElementById('roomIdDisplay').textContent = roomId;
    document.getElementById('roomCodeDisplay').textContent = roomId;
    document.getElementById('roomStatus').textContent = status === 'waiting' ? 'Đang chờ người chơi...' : 'Đang chơi';
    document.getElementById('roomPlayers').textContent = players;
}

function updateRoomInfo(room) {
    const players = room.players.map(p => p.name).join(', ');
    showRoomInfo(room.id, room.status, players);
}

function copyRoomCode() {
    const roomCode = document.getElementById('roomCodeDisplay').textContent;
    navigator.clipboard.writeText(roomCode).then(() => {
        showMessage('Đã copy mã room!', 'success');
    });
}

function showMessage(text, type) {
    const messageEl = document.getElementById('message');
    messageEl.textContent = text;
    messageEl.className = `message ${type}`;
    
    setTimeout(() => {
        messageEl.style.display = 'none';
    }, 5000);
}

// Cho phép Enter để submit
document.getElementById('createName').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') createRoom();
});

document.getElementById('joinRoomId').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') joinRoom();
});

document.getElementById('joinName').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') joinRoom();
});

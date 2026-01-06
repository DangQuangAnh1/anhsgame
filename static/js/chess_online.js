// Game cờ tướng Online với Socket.IO
const socket = io();
let board = [];
let currentPlayer = 'red';
let selectedCell = null;
let moveHistory = [];
let gameOver = false;
let myColor = null;
let roomId = ROOM_ID;

// Định nghĩa các quân cờ
const PIECES = {
    red: {
        king: '帥',
        advisor: '仕',
        elephant: '相',
        horse: '馬',
        rook: '車',
        cannon: '砲',
        pawn: '兵'
    },
    black: {
        king: '將',
        advisor: '士',
        elephant: '象',
        horse: '馬',
        rook: '車',
        cannon: '砲',
        pawn: '卒'
    }
};

// Socket events
socket.on('connect', () => {
    console.log('=== Socket Connected ===');
    console.log('Socket ID:', socket.id);
    console.log('Room ID:', roomId);
    
    // Lấy thông tin từ localStorage
    const playerName = localStorage.getItem('player_name') || 'Player';
    const savedRoomId = localStorage.getItem('room_id');
    
    console.log('Player name:', playerName);
    console.log('Attempting to join room:', roomId);
    
    // Đợi một chút để đảm bảo connection ổn định
    setTimeout(() => {
        // Join room với room_id từ URL
        socket.emit('join_room', { room_id: roomId, player_name: playerName });
        console.log('Join room request sent');
    }, 100);
});

socket.on('disconnect', (reason) => {
    console.error('=== Socket Disconnected ===');
    console.error('Reason:', reason);
    console.error('This might cause the game to stop working!');
    
    // Thử reconnect sau 1 giây
    if (reason === 'io server disconnect') {
        // Server đã disconnect, không tự động reconnect
        console.log('Server disconnected, manual reconnect required');
    } else {
        // Tự động reconnect
        console.log('Attempting to reconnect in 1 second...');
        setTimeout(() => {
            console.log('Reconnecting...');
            socket.connect();
        }, 1000);
    }
});

socket.on('connect_error', (error) => {
    console.error('=== Socket Connection Error ===');
    console.error('Error:', error);
});

socket.on('room_created', (data) => {
    console.log('=== Room Created Event ===');
    console.log('Data:', data);
    if (data.player_color) {
        myColor = data.player_color;
        console.log('✓ My color set from room_created:', myColor);
        console.log('Current player at this moment:', currentPlayer);
        // Cập nhật game status ngay khi set myColor
        if (currentPlayer) {
            console.log('Updating game status...');
            updateGameStatus();
        } else {
            console.log('currentPlayer not set yet, will update when room_info arrives');
        }
    } else {
        console.warn('✗ No player_color in room_created event!');
    }
});

socket.on('room_joined', (data) => {
    console.log('=== Room Joined Event ===');
    console.log('Data:', data);
    if (data.player_color) {
        myColor = data.player_color;
        console.log('✓ My color set from room_joined:', myColor);
        console.log('Current player at this moment:', currentPlayer);
        // Cập nhật game status ngay khi set myColor
        if (currentPlayer) {
            console.log('Updating game status...');
            updateGameStatus();
        } else {
            console.log('currentPlayer not set yet, will update when room_info arrives');
        }
    } else {
        console.warn('✗ No player_color in room_joined event!');
    }
});

socket.on('room_info', (room) => {
    console.log('=== Room info received ===');
    console.log('Room players:', room.players);
    console.log('Room status:', room.status);
    console.log('Room board:', room.board ? 'exists' : 'null');
    console.log('Current player from server:', room.current_player);
    console.log('Socket ID:', socket.id.substring(0, 8));
    
    // Nếu myColor đã được set từ room_created/room_joined, không cần set lại
    if (!myColor) {
        console.log('⚠️ myColor not set yet, trying to find player...');
        // Xác định màu của mình - thử nhiều cách để tìm player
        let player = room.players.find(p => p.id === socket.id);
        if (!player) {
            player = room.players.find(p => p.socket_id === socket.id);
        }
        // Nếu vẫn không tìm thấy và chỉ có 1 player, đó là player đó
        if (!player && room.players.length === 1) {
            player = room.players[0];
            console.log('Only one player, assuming it\'s me');
        }
        
        console.log('Found player:', player);
        
        if (player) {
            myColor = player.color;
            console.log('✓ My color set to:', myColor);
        } else {
            console.error('✗✗✗ Player not found in room.players! ✗✗✗');
            console.log('All players:', room.players.map(p => ({
                id: p.id ? p.id.substring(0, 8) : 'no-id',
                socket_id: p.socket_id ? p.socket_id.substring(0, 8) : 'no-socket',
                name: p.name,
                color: p.color
            })));
            console.log('My socket.id:', socket.id.substring(0, 8));
            // Nếu không tìm thấy nhưng có 2 players, không thể chơi được
            if (room.players.length === 2 && room.status === 'playing') {
                console.error('✗✗✗ Cannot identify player! Game cannot start. ✗✗✗');
                alert('Lỗi: Không thể xác định người chơi! Vui lòng refresh trang.');
                return; // Dừng xử lý nếu không tìm thấy player
            }
        }
    } else {
        console.log('✓ My color already set:', myColor);
    }
    
    // Chỉ tiếp tục nếu myColor đã được set
    if (!myColor) {
        console.error('✗✗✗ Cannot proceed without myColor! ✗✗✗');
        console.log('Waiting for room_created or room_joined event...');
        // Không return, vẫn cập nhật player info và board nếu có
        // Nhưng không update game status
    }
    
    // Cập nhật thông tin người chơi (chỉ set tên, không set status)
    updatePlayerInfo(room);
    
    // Khởi tạo board nếu có
    if (room.board) {
        board = room.board;
        console.log('Drawing board with', board.length, 'rows');
        console.log('Board sample:', board[0] ? board[0].slice(0, 3) : 'empty');
        drawBoard();
    } else if (room.status === 'playing' && room.players.length === 2) {
        // Nếu đã có 2 người nhưng chưa có board, yêu cầu khởi tạo
        console.log('Room has 2 players but no board, requesting board initialization');
    }
    
    // Sync currentPlayer từ server
    currentPlayer = room.current_player || 'red';
    console.log('Current player set to:', currentPlayer);
    
    // Chỉ update game status nếu myColor đã được set
    if (myColor) {
        console.log('Can I play?', currentPlayer === myColor, '(currentPlayer:', currentPlayer, ', myColor:', myColor, ')');
        updateGameStatus();
    } else {
        console.log('Cannot update game status yet - myColor not set');
    }
    console.log('=== End room_info ===');
});

socket.on('board_updated', (data) => {
    console.log('=== Board Updated Event ===');
    console.log('Board data received:', data.board ? 'exists' : 'null');
    if (data.board) {
        board = data.board;
        console.log('Board has', board.length, 'rows');
        drawBoard();
        // Cập nhật game status sau khi vẽ board
        if (myColor) {
            updateGameStatus();
        }
    } else {
        console.warn('✗ No board data in board_updated event!');
    }
});

socket.on('current_player_update', (data) => {
    console.log('=== Current Player Update ===');
    console.log('New current player:', data.current_player);
    console.log('Previous current player:', currentPlayer);
    console.log('My color:', myColor);
    currentPlayer = data.current_player;
    console.log('Updated currentPlayer to:', currentPlayer);
    console.log('Can I play now?', currentPlayer === myColor);
    updateGameStatus();
});

socket.on('move_made', (data) => {
    // Cập nhật board từ server
    if (data.board) {
        board = data.board;
    }
    
    // Cập nhật lượt chơi
    currentPlayer = data.player === 'red' ? 'black' : 'red';
    
    // Thêm vào lịch sử
    moveHistory.push({
        from: data.from,
        to: data.to,
        player: data.player
    });
    
    clearSelection();
    drawBoard();
    updateGameStatus();
    updateMoveHistory();
});

socket.on('error', (data) => {
    console.error('Socket error:', data);
    alert(data.message);
    // Nếu là lỗi room không tồn tại, redirect về trang room
    if (data.message && data.message.includes('không tồn tại')) {
        setTimeout(() => {
            window.location.href = '/game/chess/room';
        }, 2000);
    }
});

socket.on('player_left', (data) => {
    alert('Người chơi khác đã rời khỏi room!');
});

// Khởi tạo bàn cờ
function initBoard() {
    board = Array(10).fill(null).map(() => Array(9).fill(null));
}

// Vẽ bàn cờ
function drawBoard() {
    const boardElement = document.getElementById('chessBoard');
    if (!boardElement) {
        console.error('chessBoard element not found!');
        return;
    }
    
    if (!board || !Array.isArray(board) || board.length === 0) {
        console.warn('Board is empty or not initialized');
        return;
    }
    
    console.log('Drawing board, rows:', board.length);
    boardElement.innerHTML = '';
    let pieceCount = 0;
    
    for (let row = 0; row < 10; row++) {
        for (let col = 0; col < 9; col++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            
            if ((row + col) % 2 === 0) {
                cell.classList.add('light');
            } else {
                cell.classList.add('dark');
            }
            
            // Sông (hàng 4 và 5)
            if (row === 4 || row === 5) {
                cell.classList.add('river');
            }
            
            // Cung Đỏ (hàng 0-2, cột 3-5)
            if (row >= 0 && row <= 2 && col >= 3 && col <= 5) {
                cell.classList.add('palace', 'palace-red');
                // Đường chéo trong cung
                if ((row === 0 && col === 3) || (row === 2 && col === 5)) {
                    cell.classList.add('palace-diagonal-top-left');
                }
                if ((row === 0 && col === 5) || (row === 2 && col === 3)) {
                    cell.classList.add('palace-diagonal-top-right');
                }
            }
            
            // Cung Đen (hàng 7-9, cột 3-5)
            if (row >= 7 && row <= 9 && col >= 3 && col <= 5) {
                cell.classList.add('palace', 'palace-black');
                // Đường chéo trong cung
                if ((row === 7 && col === 3) || (row === 9 && col === 5)) {
                    cell.classList.add('palace-diagonal-bottom-left');
                }
                if ((row === 7 && col === 5) || (row === 9 && col === 3)) {
                    cell.classList.add('palace-diagonal-bottom-right');
                }
            }
            
            const piece = board[row] && board[row][col];
            if (piece && piece.type && piece.color) {
                const pieceElement = document.createElement('div');
                pieceElement.className = `piece ${piece.color}`;
                pieceElement.textContent = PIECES[piece.color][piece.type];
                pieceElement.dataset.row = row;
                pieceElement.dataset.col = col;
                cell.appendChild(pieceElement);
            }
            
            cell.dataset.row = row;
            cell.dataset.col = col;
            cell.addEventListener('click', () => handleCellClick(row, col));
            
            boardElement.appendChild(cell);
        }
    }
    
    console.log('Board drawn with', pieceCount, 'pieces');
    updateGameStatus();
}

// Xử lý click vào ô
function handleCellClick(row, col) {
    if (gameOver) return;
    
    // Kiểm tra myColor đã được set chưa
    if (!myColor) {
        console.warn('myColor not set yet!');
        console.log('Current board:', board);
        console.log('Current player:', currentPlayer);
        // Không alert, chỉ log để debug
        console.log('Waiting for player info...');
        return;
    }
    
    // Chỉ cho phép di chuyển khi đến lượt mình
    console.log('=== Click Check ===');
    console.log('currentPlayer:', currentPlayer);
    console.log('myColor:', myColor);
    console.log('Can play?', currentPlayer === myColor);
    
    if (!myColor) {
        console.error('✗ myColor not set!');
        alert('Đang chờ thông tin người chơi...');
        return;
    }
    
    if (currentPlayer !== myColor) {
        console.log('✗ Not your turn!');
        console.log('  Current turn:', currentPlayer);
        console.log('  My color:', myColor);
        alert(`Chưa đến lượt bạn! Lượt hiện tại: ${currentPlayer === 'red' ? 'Đỏ' : 'Đen'}`);
        return;
    }
    
    console.log('✓ Your turn! Proceeding with move...');
    
    if (!board[row] || col < 0 || col >= 9) {
        console.error('Invalid position:', row, col);
        return;
    }
    
    const piece = board[row][col];
    const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    
    if (!cell) {
        console.error('Cell not found for', row, col);
        return;
    }
    
    // Nếu đã chọn một quân và click vào ô trống hoặc quân đối phương
    if (selectedCell) {
        const [selectedRow, selectedCol] = selectedCell;
        if (!piece || piece.color !== myColor) {
            // Click vào ô trống hoặc quân đối phương - thử di chuyển
            if (isValidMove(selectedRow, selectedCol, row, col)) {
                makeMove(selectedRow, selectedCol, row, col);
            } else {
                clearSelection();
                // Nếu click vào quân của mình, chọn quân đó
                if (piece && piece.color === myColor) {
                    selectCell(row, col);
                }
            }
        } else {
            // Click vào quân của mình - chọn quân mới
            clearSelection();
            selectCell(row, col);
        }
    }
    // Nếu chưa chọn quân và click vào quân của mình
    else if (piece && piece.color === myColor) {
        selectCell(row, col);
    }
}

// Chọn một ô
function selectCell(row, col) {
    clearSelection();
    selectedCell = [row, col];
    const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    cell.classList.add('selected');
    showPossibleMoves(row, col);
}

// Xóa selection
function clearSelection() {
    if (selectedCell) {
        const [row, col] = selectedCell;
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        if (cell) cell.classList.remove('selected');
    }
    
    document.querySelectorAll('.possible-move').forEach(cell => {
        cell.classList.remove('possible-move');
    });
    
    selectedCell = null;
}

// Hiển thị các nước đi có thể
function showPossibleMoves(row, col) {
    for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 9; c++) {
            if (isValidMove(row, col, r, c)) {
                const cell = document.querySelector(`[data-row="${r}"][data-col="${c}"]`);
                cell.classList.add('possible-move');
            }
        }
    }
}

// Kiểm tra nước đi hợp lệ (copy từ chess.js)
function isValidMove(fromRow, fromCol, toRow, toCol) {
    if (!board[fromRow] || !board[fromRow][fromCol]) return false;
    const piece = board[fromRow][fromCol];
    if (!piece) return false;
    
    if (!board[toRow] || toCol < 0 || toCol >= 9) return false;
    const targetPiece = board[toRow][toCol];
    if (targetPiece && targetPiece.color === piece.color) {
        return false;
    }
    
    switch (piece.type) {
        case 'king':
            return isValidKingMove(fromRow, fromCol, toRow, toCol, piece.color);
        case 'advisor':
            return isValidAdvisorMove(fromRow, fromCol, toRow, toCol, piece.color);
        case 'elephant':
            return isValidElephantMove(fromRow, fromCol, toRow, toCol, piece.color);
        case 'horse':
            return isValidHorseMove(fromRow, fromCol, toRow, toCol);
        case 'rook':
            return isValidRookMove(fromRow, fromCol, toRow, toCol);
        case 'cannon':
            return isValidCannonMove(fromRow, fromCol, toRow, toCol);
        case 'pawn':
            return isValidPawnMove(fromRow, fromCol, toRow, toCol, piece.color);
        default:
            return false;
    }
}

// Copy các hàm logic di chuyển từ chess.js
function isValidKingMove(fromRow, fromCol, toRow, toCol, color) {
    const palaceRows = color === 'red' ? [0, 1, 2] : [7, 8, 9];
    const palaceCols = [3, 4, 5];
    
    if (!palaceRows.includes(toRow) || !palaceCols.includes(toCol)) {
        return false;
    }
    
    const rowDiff = Math.abs(toRow - fromRow);
    const colDiff = Math.abs(toCol - fromCol);
    
    return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
}

function isValidAdvisorMove(fromRow, fromCol, toRow, toCol, color) {
    const palaceRows = color === 'red' ? [0, 1, 2] : [7, 8, 9];
    const palaceCols = [3, 4, 5];
    
    if (!palaceRows.includes(toRow) || !palaceCols.includes(toCol)) {
        return false;
    }
    
    const rowDiff = Math.abs(toRow - fromRow);
    const colDiff = Math.abs(toCol - fromCol);
    
    return rowDiff === 1 && colDiff === 1;
}

function isValidElephantMove(fromRow, fromCol, toRow, toCol, color) {
    const allowedRows = color === 'red' ? [0, 1, 2, 3, 4] : [5, 6, 7, 8, 9];
    if (!allowedRows.includes(toRow)) {
        return false;
    }
    
    const rowDiff = toRow - fromRow;
    const colDiff = toCol - fromCol;
    
    if (Math.abs(rowDiff) !== 2 || Math.abs(colDiff) !== 2) {
        return false;
    }
    
    const midRow = fromRow + rowDiff / 2;
    const midCol = fromCol + colDiff / 2;
    return !board[midRow][midCol];
}

function isValidHorseMove(fromRow, fromCol, toRow, toCol) {
    const rowDiff = toRow - fromRow;
    const colDiff = toCol - fromCol;
    
    const absRowDiff = Math.abs(rowDiff);
    const absColDiff = Math.abs(colDiff);
    
    if (!((absRowDiff === 2 && absColDiff === 1) || (absRowDiff === 1 && absColDiff === 2))) {
        return false;
    }
    
    let blockRow, blockCol;
    if (absRowDiff === 2) {
        blockRow = fromRow + rowDiff / 2;
        blockCol = fromCol;
    } else {
        blockRow = fromRow;
        blockCol = fromCol + colDiff / 2;
    }
    
    return !board[blockRow][blockCol];
}

function isValidRookMove(fromRow, fromCol, toRow, toCol) {
    if (fromRow !== toRow && fromCol !== toCol) {
        return false;
    }
    
    if (fromRow === toRow) {
        const start = Math.min(fromCol, toCol);
        const end = Math.max(fromCol, toCol);
        for (let c = start + 1; c < end; c++) {
            if (board[fromRow][c]) return false;
        }
    } else {
        const start = Math.min(fromRow, toRow);
        const end = Math.max(fromRow, toRow);
        for (let r = start + 1; r < end; r++) {
            if (board[r][fromCol]) return false;
        }
    }
    
    return true;
}

function isValidCannonMove(fromRow, fromCol, toRow, toCol) {
    if (fromRow !== toRow && fromCol !== toCol) {
        return false;
    }
    
    let pieceCount = 0;
    
    if (fromRow === toRow) {
        const start = Math.min(fromCol, toCol);
        const end = Math.max(fromCol, toCol);
        for (let c = start + 1; c < end; c++) {
            if (board[fromRow][c]) pieceCount++;
        }
    } else {
        const start = Math.min(fromRow, toRow);
        const end = Math.max(fromRow, toRow);
        for (let r = start + 1; r < end; r++) {
            if (board[r][fromCol]) pieceCount++;
        }
    }
    
    const targetPiece = board[toRow][toCol];
    
    if (!targetPiece) {
        return pieceCount === 0;
    } else {
        return pieceCount === 1;
    }
}

function isValidPawnMove(fromRow, fromCol, toRow, toCol, color) {
    const rowDiff = toRow - fromRow;
    const colDiff = Math.abs(toCol - fromCol);
    
    if (color === 'red') {
        if (fromRow < 5) {
            return rowDiff === 1 && colDiff === 0;
        } else {
            return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
        }
    } else {
        if (fromRow > 4) {
            return rowDiff === -1 && colDiff === 0;
        } else {
            return (rowDiff === -1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
        }
    }
}

// Thực hiện nước đi
function makeMove(fromRow, fromCol, toRow, toCol) {
    console.log('Making move from', [fromRow, fromCol], 'to', [toRow, toCol]);
    
    if (!board[fromRow] || !board[fromRow][fromCol]) {
        console.error('No piece at source position!');
        return;
    }
    
    const piece = board[fromRow][fromCol];
    
    // Tạo bản sao của board để gửi lên server
    const boardCopy = board.map(row => row ? row.map(cell => cell ? {...cell} : null) : null);
    
    // Cập nhật board copy
    boardCopy[toRow][toCol] = {...piece};
    boardCopy[fromRow][fromCol] = null;
    
    // Gửi nước đi lên server
    console.log('Sending move to server');
    socket.emit('make_move', {
        room_id: roomId,
        from: [fromRow, fromCol],
        to: [toRow, toCol],
        board: boardCopy
    });
    
    // Cập nhật local board (optimistic update)
    board[toRow][toCol] = {...piece};
    board[fromRow][fromCol] = null;
    
    clearSelection();
    drawBoard();
}

// Cập nhật trạng thái game
function updateGameStatus() {
    if (!myColor) return;
    
    document.getElementById('currentPlayer').textContent = currentPlayer === 'red' ? 'Đỏ' : 'Đen';
    document.getElementById('currentPlayer').style.color = currentPlayer === 'red' ? '#c9302c' : '#2c3e50';
    
    const redPlayer = document.getElementById('redPlayer');
    const blackPlayer = document.getElementById('blackPlayer');
    const redStatus = document.getElementById('redStatus');
    const blackStatus = document.getElementById('blackStatus');
    
    if (currentPlayer === 'red') {
        redPlayer.classList.add('active');
        blackPlayer.classList.remove('active');
        redStatus.textContent = myColor === 'red' ? 'Đang chơi' : 'Chờ lượt';
        blackStatus.textContent = myColor === 'black' ? 'Chờ lượt' : 'Đang chơi';
    } else {
        blackPlayer.classList.add('active');
        redPlayer.classList.remove('active');
        blackStatus.textContent = myColor === 'black' ? 'Đang chơi' : 'Chờ lượt';
        redStatus.textContent = myColor === 'red' ? 'Chờ lượt' : 'Đang chơi';
    }
}

function updatePlayerInfo(room) {
    const redPlayer = document.getElementById('redPlayer');
    const blackPlayer = document.getElementById('blackPlayer');
    const redStatus = document.getElementById('redStatus');
    const blackStatus = document.getElementById('blackStatus');
    
    const redPlayerData = room.players.find(p => p.color === 'red');
    const blackPlayerData = room.players.find(p => p.color === 'black');
    
    // Cập nhật tên người chơi vào .player-name element
    if (redPlayerData) {
        const nameElement = redPlayer.querySelector('.player-name');
        if (nameElement) {
            nameElement.textContent = `🔴 ${redPlayerData.name || 'Đỏ'}`;
        }
        // Status sẽ được set bởi updateGameStatus, KHÔNG set ở đây
        // Chỉ set "Chờ người chơi..." nếu chưa có player và chưa có myColor
    } else {
        const nameElement = redPlayer.querySelector('.player-name');
        if (nameElement) {
            nameElement.textContent = '🔴 Đỏ';
        }
        // Chỉ set "Chờ người chơi..." nếu thực sự chưa có player
        if (redStatus && room.status === 'waiting') {
            redStatus.textContent = 'Chờ người chơi...';
        }
    }
    
    if (blackPlayerData) {
        const nameElement = blackPlayer.querySelector('.player-name');
        if (nameElement) {
            nameElement.textContent = `⚫ ${blackPlayerData.name || 'Đen'}`;
        }
        // Status sẽ được set bởi updateGameStatus, KHÔNG set ở đây
    } else {
        const nameElement = blackPlayer.querySelector('.player-name');
        if (nameElement) {
            nameElement.textContent = '⚫ Đen';
        }
        // Chỉ set "Chờ người chơi..." nếu thực sự chưa có player
        if (blackStatus && room.status === 'waiting') {
            blackStatus.textContent = 'Chờ người chơi...';
        }
    }
    
    // Nếu có đủ 2 người và đang chơi, đảm bảo board được hiển thị
    if (room.status === 'playing' && room.players.length === 2) {
        if (!room.board) {
            console.log('Warning: Room playing but no board!');
        }
        // Gọi updateGameStatus để cập nhật status (nếu myColor đã được set)
        if (myColor) {
            updateGameStatus();
        } else {
            console.log('Cannot update game status - myColor not set yet');
        }
    }
}

// Cập nhật lịch sử nước đi
function updateMoveHistory() {
    const historyElement = document.getElementById('moveHistory');
    historyElement.innerHTML = '';
    
    moveHistory.forEach((move, index) => {
        const moveItem = document.createElement('div');
        moveItem.className = `move-item ${move.player}`;
        const fromPos = `${String.fromCharCode(97 + move.from[1])}${10 - move.from[0]}`;
        const toPos = `${String.fromCharCode(97 + move.to[1])}${10 - move.to[0]}`;
        moveItem.textContent = `${index + 1}. ${move.player === 'red' ? 'Đỏ' : 'Đen'}: ${fromPos} → ${toPos}`;
        historyElement.appendChild(moveItem);
    });
    
    historyElement.scrollTop = historyElement.scrollHeight;
}

// Chơi lại
function resetGame() {
    if (confirm('Bạn có chắc muốn chơi lại?')) {
        socket.emit('reset_game', { room_id: roomId });
    }
}

// Khởi tạo
initBoard();
drawBoard();

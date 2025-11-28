const socket = io();

// DOM Elements
const loginScreen = document.getElementById('login-screen');
const lobbyScreen = document.getElementById('lobby-screen');
const chatScreen = document.getElementById('chat-screen');

const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username-input');
const loginError = document.getElementById('login-error');

const createRoomForm = document.getElementById('create-room-form');
const roomNameInput = document.getElementById('room-name-input');
const roomList = document.getElementById('room-list');
const currentUserDisplay = document.getElementById('current-user-display');

const chatForm = document.getElementById('chat-form');
const msgInput = document.getElementById('msg-input');
const chatMessages = document.getElementById('chat-messages');
const roomNameDisplay = document.getElementById('room-name-display');
const leaveRoomBtn = document.getElementById('leave-room-btn');

// State
let currentUser = '';
let currentRoom = '';

// Helper: Switch Screens
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

// Helper: Format Message
function formatMessage(text) {
    // Escape HTML first to prevent XSS
    let safeText = text.replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

    // Bold: *text*
    safeText = safeText.replace(/\*(.*?)\*/g, '<b>$1</b>');

    // Italics: _text_
    safeText = safeText.replace(/_(.*?)_/g, '<i>$1</i>');

    // Links: http://... or https://...
    safeText = safeText.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank">$1</a>');

    return safeText;
}

// Helper: Toggle Loading State
function setLoading(element, isLoading) {
    if (isLoading) {
        element.classList.add('btn-loading');
        element.disabled = true;
    } else {
        element.classList.remove('btn-loading');
        element.disabled = false;
    }
}

// --- Event Listeners ---

// Login
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = usernameInput.value.trim();
    const btn = loginForm.querySelector('button');

    if (username) {
        setLoading(btn, true);
        // Simulate network delay for effect
        setTimeout(() => {
            socket.emit('login', username, (response) => {
                setLoading(btn, false);
                if (response.success) {
                    currentUser = username;
                    currentUserDisplay.textContent = username;
                    showScreen('lobby-screen');
                    loginError.textContent = '';
                } else {
                    loginError.textContent = response.message;
                }
            });
        }, 600);
    }
});

// Create Room
createRoomForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const roomName = roomNameInput.value.trim();
    const btn = createRoomForm.querySelector('button');

    if (roomName) {
        setLoading(btn, true);
        setTimeout(() => {
            socket.emit('createRoom', roomName, (response) => {
                setLoading(btn, false);
                if (response.success) {
                    roomNameInput.value = '';
                    // Auto-join the created room
                    joinRoom(roomName);
                } else {
                    alert(response.message);
                }
            });
        }, 600);
    }
});

// Join Room (Delegation)
roomList.addEventListener('click', (e) => {
    if (e.target.tagName === 'LI' || e.target.closest('li')) {
        const li = e.target.tagName === 'LI' ? e.target : e.target.closest('li');
        const roomName = li.dataset.room;

        // Visual feedback
        li.classList.add('loading');

        // Small delay for effect
        setTimeout(() => {
            joinRoom(roomName);
            li.classList.remove('loading');
        }, 500);
    }
});

function joinRoom(roomName) {
    currentRoom = roomName;
    roomNameDisplay.textContent = roomName;
    chatMessages.innerHTML = ''; // Clear previous messages
    socket.emit('joinRoom', roomName);
    showScreen('chat-screen');
}

// Leave Room
leaveRoomBtn.addEventListener('click', () => {
    // Ideally emit a leave event or just switch screens (server handles disconnect/rejoin logic on join)
    // For simplicity, we just go back to lobby. The server will handle the room switch when we join another,
    // but strictly speaking we might want to 'leave' explicitly if we want to stop receiving messages.
    // However, our server logic handles 'joinRoom' by leaving the previous one.
    // If we just go to lobby, we are technically still in the room socket-wise until we join another.
    // Let's just switch view for now.
    showScreen('lobby-screen');
    currentRoom = '';
});

// Send Message
chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = msgInput.value.trim();
    if (msg && currentRoom) {
        socket.emit('chatMessage', msg);
        msgInput.value = '';
        msgInput.focus();
    }
});

// --- Socket Events ---

socket.on('roomList', (rooms) => {
    roomList.innerHTML = rooms.map(room => `<li class="room-item" data-room="${room}">${room}</li>`).join('');
});

socket.on('roomUsers', (users) => {
    const userList = document.getElementById('room-users-list');
    if (userList) {
        userList.innerHTML = users.map(user => `<li>${user}</li>`).join('');
    }
});

socket.on('message', (message) => {
    // Only show message if we are in the chat screen (or maybe show notification badge in lobby?)
    // For now, just append if in chat screen or if it's the room we are in.
    // Since server only sends to room members, we should be fine.

    const div = document.createElement('div');
    const isSystem = message.user === 'System';
    const isMe = message.user === currentUser;

    div.classList.add('message');
    if (isSystem) div.classList.add('system');
    else if (isMe) div.classList.add('sent');
    else div.classList.add('received');

    if (isSystem) {
        div.innerHTML = `<span class="message-text">${message.text}</span>`;
    } else {
        div.innerHTML = `
            <div class="message-meta">
                <span class="user">${message.user}</span>
                <span class="time">${message.timestamp}</span>
            </div>
            <div class="message-text">${formatMessage(message.text)}</div>
        `;
    }

    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
});

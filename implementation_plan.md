# Chat Application Implementation Plan

## Project Overview
A real-time chat application using HTML, CSS, JavaScript, Node.js, and Socket.io. The app will feature user authentication (username based), room management (create/join), and real-time messaging with basic formatting.

## Technology Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express
- **Real-time**: Socket.io

## Architecture
- **Server (`server.js`)**: Handles HTTP requests and WebSocket connections. Manages state for users and rooms in memory.
- **Client (`public/`)**:
    - `index.html`: Single Page Application (SPA) structure with sections for Login, Lobby, and Chat.
    - `style.css`: Styling for a premium, responsive look.
    - `script.js`: Client-side logic for socket communication and DOM manipulation.

## Features & Implementation Steps

### 1. Project Setup
- [ ] Initialize `package.json`.
- [ ] Install `express` and `socket.io`.
- [ ] Create project structure (`server.js`, `public/`).

### 2. Backend Development (`server.js`)
- [ ] Set up Express server to serve static files.
- [ ] Initialize Socket.io.
- [ ] Implement data structures for `users` and `rooms`.
- [ ] Handle Socket Events:
    - `join`: User joins with a username. Validate uniqueness.
    - `createRoom`: User creates a new room.
    - `joinRoom`: User joins an existing room.
    - `chatMessage`: Broadcast messages to specific rooms.
    - `disconnect`: Handle user cleanup.

### 3. Frontend - HTML Structure (`public/index.html`)
- [ ] Create container for the app.
- [ ] **Login Screen**: Input for username, "Join" button.
- [ ] **Lobby Screen**: List of active rooms, "Create Room" input & button.
- [ ] **Chat Screen**: Header (Room info), Message Area, Input Area (Text input, Send button).

### 4. Frontend - Styling (`public/style.css`)
- [ ] Reset and Base styles (Font: Inter/Roboto).
- [ ] Layouts for Login, Lobby, and Chat screens (hidden/shown based on state).
- [ ] Message styling (sent vs received).
- [ ] Responsive design for mobile.
- [ ] Animations for transitions.

### 5. Frontend - Logic (`public/script.js`)
- [ ] Initialize Socket.io client.
- [ ] Handle UI transitions (Login -> Lobby -> Chat).
- [ ] Emit events (`join`, `createRoom`, `joinRoom`, `chatMessage`).
- [ ] Listen for events (`userJoined`, `roomList`, `message`, `error`).
- [ ] Implement message formatting (Regex for *bold*, _italic_, links).

### 6. Refinement & Polish
- [ ] Add timestamps to messages.
- [ ] Auto-scroll to bottom of chat.
- [ ] Handle edge cases (empty inputs, duplicate names).
- [ ] Security checks (HTML escaping to prevent XSS, except for allowed formatting).

## Data Structures (In-Memory)
```javascript
const users = {
  'socketId': { username: 'Alice', room: 'General' }
};

const rooms = {
  'General': { users: [] },
  'Tech': { users: [] }
};
```

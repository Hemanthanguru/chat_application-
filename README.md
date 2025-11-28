# Real-Time Chat Application

A premium, real-time chat application built with HTML, CSS, JavaScript, Node.js, and Socket.io.

## Features

- **Real-Time Messaging**: Instant message delivery using WebSockets.
- **Rooms**: Join existing rooms or create new ones.
- **User Authentication**: Simple username-based login (session based).
- **Rich UI**: Modern, responsive design with dark mode and glassmorphism.
- **Message Formatting**: Support for **bold**, _italics_, and [links](http://example.com).

## Prerequisites

- Node.js installed on your machine.

## Installation

1. Clone the repository or download the source code.
2. Open a terminal in the project directory.
3. Install dependencies:
   ```bash
   npm install
   ```

## Running the Application

1. Start the server:
   ```bash
   npm start
   ```
   (or `node server.js`)

2. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

## Usage

1. Enter a unique username to join.
2. Select a room from the list or create a new one.
3. Start chatting! Use `*text*` for bold and `_text_` for italics.

## Technologies

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express
- **Real-Time**: Socket.io

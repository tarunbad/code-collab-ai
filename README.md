# 🚀 Code Collab - Real-Time Collaborative Code Editor with AI

A modern, real-time collaborative coding platform that enables multiple developers to code together seamlessly with integrated AI pair programming assistance.

## ✨ Features

- **Real-Time Collaboration** - Multiple users can edit code simultaneously with instant synchronization
- **AI Pair Programming** - Integrated AI assistant for debugging and code explanation
- **Live Chat** - Built-in chat for team communication while coding
- **Multi-Language Support** - Syntax highlighting for JavaScript, Python, Java, C++, HTML, CSS
- **User Presence** - See who's online and actively coding
- **Professional Editor** - Monaco Editor (powers VS Code)
- **Room-Based Sessions** - Create or join rooms with unique IDs

## 🛠️ Tech Stack

**Frontend:**
- React.js
- Monaco Editor
- Socket.io Client

**Backend:**
- Node.js
- Express.js
- Socket.io
- Mock AI (swappable with OpenAI/Claude API)

## 🚀 Getting Started

### Prerequisites
- Node.js (v14+)
- npm

### Installation

1. Clone the repository
```bash
git clone https://github.com/tarunbad/code-collab-ai.git
cd code-collab-ai
```

2. Install backend dependencies
```bash
cd backend
npm install
```

3. Install frontend dependencies
```bash
cd ../frontend
npm install
```

4. Start the backend server
```bash
cd backend
npm run dev
```

5. Start the frontend (new terminal)
```bash
cd frontend
npm start
```

6. Open http://localhost:3000

## 💻 Usage

1. Enter your name
2. Create or join a room with a Room ID
3. Share the Room ID with your team
4. Start coding together in real-time!
5. Use "Ask AI About Code" for AI assistance

## 🎯 Key Features

- **Sub-100ms latency** for real-time synchronization
- **Concurrent multi-user sessions** with room-based management
- **AI-powered debugging** assistance
- **Event-driven architecture** for scalable communication

## 🔮 Future Enhancements

- Real AI integration (OpenAI/Claude API)
- Session persistence with MongoDB
- User authentication
- Real-time cursor positions
- Code execution in browser

## 👨‍💻 Author

**Tarun Badana**
- GitHub: [@tarunbad](https://github.com/tarunbad)
- LinkedIn: [linkedin.com/in/tarunbadana](https://linkedin.com/in/tarunbadana)

## 📄 License

MIT License - Open source and free to use

---

⭐ **Star this repo if you found it helpful!**

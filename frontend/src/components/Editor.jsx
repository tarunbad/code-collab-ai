// frontend/src/components/Editor.jsx
import React, { useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import io from 'socket.io-client';

const CodeEditor = ({ roomId, userName }) => {
  const [code, setCode] = useState('// 🚀 Welcome to Code Collab!\n// Start coding together in real-time!\n\nfunction hello() {\n  console.log("Happy coding! 🎉");\n}\n');
  const [users, setUsers] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [showChat, setShowChat] = useState(true);
  const [language, setLanguage] = useState('javascript');
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);
  const editorRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    // Connect to backend
    console.log('Attempting to connect to socket...');
    socketRef.current = io('http://localhost:5001', {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    socketRef.current.on('connect', () => {
      console.log('Socket connected!');
      setConnected(true);
      // Join room after connection
      socketRef.current.emit('join-room', roomId, userName);
      console.log(`Joining room ${roomId} as ${userName}`);
    });

    socketRef.current.on('disconnect', () => {
      console.log('Socket disconnected!');
      setConnected(false);
    });

    socketRef.current.on('connect_error', (error) => {
      console.error('Connection error:', error);
    });

    // Listen for room users
    socketRef.current.on('room-users', (roomUsers) => {
      console.log('Received room users:', roomUsers);
      setUsers(Array.isArray(roomUsers) ? roomUsers : []);
    });

    // Listen for user joined
    socketRef.current.on('user-joined', (data) => {
      console.log('User joined:', data);
      if (data && data.userName) {
        setUsers(prev => [...prev, { id: data.userId, name: data.userName }]);
        setChatMessages(prev => [...prev, {
          type: 'system',
          message: `${data.userName} joined the room`,
          timestamp: new Date()
        }]);
      }
    });

    // Listen for code updates
    socketRef.current.on('code-update', (newCode) => {
      console.log('Code update received');
      if (newCode !== undefined && newCode !== null) {
        setCode(newCode);
      }
    });

    // Listen for chat messages
    socketRef.current.on('chat-message', (data) => {
      console.log('Chat message received:', data);
      if (data && data.message) {
        setChatMessages(prev => [...prev, {
          type: 'user',
          userId: data.userId,
          message: data.message,
          timestamp: data.timestamp || new Date()
        }]);
      }
    });

    // Listen for user left
    socketRef.current.on('user-left', (userId) => {
      console.log('User left:', userId);
      setUsers(prev => {
        const filtered = prev.filter(user => user.id !== userId);
        const leavingUser = prev.find(u => u.id === userId);
        if (leavingUser) {
          setChatMessages(current => [...current, {
            type: 'system',
            message: `${leavingUser.name} left the room`,
            timestamp: new Date()
          }]);
        }
        return filtered;
      });
    });

    // Cleanup
    return () => {
      console.log('Cleaning up socket connection');
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [roomId, userName]);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleEditorChange = (value) => {
    if (value !== undefined && value !== null) {
      setCode(value);
      if (socketRef.current && connected) {
        socketRef.current.emit('code-change', roomId, value);
        console.log('Code change emitted');
      }
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (chatInput.trim() && socketRef.current && connected) {
      console.log('Sending chat message:', chatInput);
      socketRef.current.emit('chat-message', roomId, chatInput);
      setChatInput('');
    }
  };

  const handleAskAI = async (question) => {
    if (!question.trim()) return;

    // Add user's question to chat
    setChatMessages(prev => [...prev, {
      type: 'user',
      userId: socketRef.current.id,
      message: `🤖 Asking AI: ${question}`,
      timestamp: new Date()
    }]);

    // Add "AI is thinking" message
    setChatMessages(prev => [...prev, {
      type: 'system',
      message: '🤖 AI is analyzing your code...',
      timestamp: new Date()
    }]);

    try {
      // Call your AI endpoint
      const response = await fetch('http://localhost:5001/api/ai/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code,
          question: question,
          language: language
        })
      });

      const data = await response.json();

      if (data.success) {
        // Add AI response to chat
        setChatMessages(prev => [...prev, {
          type: 'ai',
          message: data.response,
          timestamp: new Date()
        }]);
      } else {
        setChatMessages(prev => [...prev, {
          type: 'system',
          message: '❌ AI Error: ' + data.error,
          timestamp: new Date()
        }]);
      }
    } catch (error) {
      console.error('AI request failed:', error);
      setChatMessages(prev => [...prev, {
        type: 'system',
        message: '❌ Failed to get AI response. Check your connection.',
        timestamp: new Date()
      }]);
    }
  };

  const handleEditorDidMount = (editor) => {
    editorRef.current = editor;
    console.log('Editor mounted');
  };

  const getUserColor = (userId) => {
    const colors = ['#667eea', '#f093fb', '#4facfe', '#43e97b', '#fa709a'];
    const index = users.findIndex(u => u.id === userId);
    return colors[index >= 0 ? index % colors.length : 0];
  };

  const getUserName = (userId) => {
    const user = users.find(u => u.id === userId);
    return user ? user.name : 'Unknown';
  };

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: '#1e1e1e',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '15px 30px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '700' }}>
            👨‍💻 Code Collab
          </h2>
          <span style={{
            background: 'rgba(255,255,255,0.2)',
            padding: '6px 14px',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: '600',
          }}>
            Room: {roomId}
          </span>
          {!connected && (
            <span style={{
              background: 'rgba(255,0,0,0.3)',
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '600',
            }}>
              ⚠️ Disconnected
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {/* Language Selector */}
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={{
              padding: '8px 15px',
              borderRadius: '8px',
              border: 'none',
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              fontWeight: '600',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
            <option value="html">HTML</option>
            <option value="css">CSS</option>
          </select>

          {/* Users Online */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: 'rgba(255,255,255,0.2)',
            padding: '8px 16px',
            borderRadius: '20px',
          }}>
            <div style={{
              width: '10px',
              height: '10px',
              background: connected ? '#43e97b' : '#ff6b6b',
              borderRadius: '50%',
              animation: connected ? 'pulse 2s ease-in-out infinite' : 'none',
            }} />
            <span style={{ fontWeight: '600', fontSize: '14px' }}>
              {users.length} {users.length === 1 ? 'User' : 'Users'} Online
            </span>
          </div>

          {/* Chat Toggle */}
          <button
            onClick={() => setShowChat(!showChat)}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              fontWeight: '600',
              cursor: 'pointer',
              fontSize: '14px',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.3)'}
            onMouseLeave={(e) => e.target.style.background = 'rgba(255,255,255,0.2)'}
          >
            💬 {showChat ? 'Hide' : 'Show'} Chat
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ display: 'flex', flexGrow: 1, overflow: 'hidden' }}>
        {/* Editor */}
        <div style={{ flex: showChat ? '0 0 70%' : '1', position: 'relative' }}>
          <Editor
            height="100%"
            language={language}
            theme="vs-dark"
            value={code}
            onChange={handleEditorChange}
            onMount={handleEditorDidMount}
            options={{
              fontSize: 15,
              minimap: { enabled: true },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              padding: { top: 20 },
              lineNumbers: 'on',
              roundedSelection: true,
              cursorStyle: 'line',
              cursorBlinking: 'smooth',
            }}
          />
        </div>

        {/* Chat Panel */}
        {showChat && (
          <div style={{
            flex: '0 0 30%',
            background: '#252526',
            display: 'flex',
            flexDirection: 'column',
            borderLeft: '1px solid #3e3e42',
          }}>
            {/* Chat Header */}
            <div style={{
              padding: '15px 20px',
              background: '#2d2d30',
              borderBottom: '1px solid #3e3e42',
            }}>
              <h3 style={{
                margin: '0 0 12px 0',
                color: 'white',
                fontSize: '16px',
                fontWeight: '600',
              }}>
                💬 Chat & Users
              </h3>
              
              {/* Active Users List */}
              <div style={{ marginTop: '12px' }}>
                {users.map((user) => (
                  <div
                    key={user.id}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      background: getUserColor(user.id) + '20',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      marginRight: '6px',
                      marginBottom: '6px',
                      fontSize: '13px',
                      color: 'white',
                    }}
                  >
                    <div style={{
                      width: '8px',
                      height: '8px',
                      background: getUserColor(user.id),
                      borderRadius: '50%',
                    }} />
                    {user.name}
                    {user.name === userName && ' (You)'}
                  </div>
                ))}
              </div>
            </div>

            {/* Chat Messages */}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              padding: '15px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}>
              {chatMessages.length === 0 && (
                <div style={{
                  textAlign: 'center',
                  color: '#888',
                  fontSize: '14px',
                  marginTop: '20px',
                  fontStyle: 'italic',
                }}>
                  No messages yet. Start the conversation! 💬
                </div>
              )}
              {chatMessages.map((msg, index) => (
                <div key={index}>
                  {msg.type === 'system' ? (
                    <div style={{
                      textAlign: 'center',
                      color: '#888',
                      fontSize: '12px',
                      padding: '8px',
                      fontStyle: 'italic',
                    }}>
                      {msg.message}
                    </div>
                  ) : msg.type === 'ai' ? (
                    <div style={{
                      background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.2) 0%, rgba(118, 75, 162, 0.2) 100%)',
                      padding: '12px',
                      borderRadius: '8px',
                      borderLeft: '3px solid #667eea',
                      marginBottom: '8px',
                    }}>
                      <div style={{
                        color: '#667eea',
                        fontSize: '12px',
                        fontWeight: '600',
                        marginBottom: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}>
                        <span>🤖</span>
                        AI Assistant
                      </div>
                      <div style={{
                        color: '#d4d4d4',
                        fontSize: '14px',
                        lineHeight: '1.6',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                      }}>
                        {msg.message}
                      </div>
                    </div>
                  ) : (
                    <div style={{
                      background: '#2d2d30',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      borderLeft: `3px solid ${getUserColor(msg.userId)}`,
                    }}>
                      <div style={{
                        color: getUserColor(msg.userId),
                        fontSize: '12px',
                        fontWeight: '600',
                        marginBottom: '4px',
                      }}>
                        {getUserName(msg.userId)}
                      </div>
                      <div style={{
                        color: '#d4d4d4',
                        fontSize: '14px',
                        wordBreak: 'break-word',
                      }}>
                        {msg.message}
                      </div>
                    </div>
                  )}
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input */}
            <div style={{
              padding: '15px',
              background: '#2d2d30',
              borderTop: '1px solid #3e3e42',
            }}>
              {/* AI Ask Section */}
              <div style={{
                marginBottom: '10px',
                padding: '12px',
                background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
                borderRadius: '8px',
                border: '1px solid rgba(102, 126, 234, 0.3)',
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '8px',
                }}>
                  <div style={{ fontSize: '20px' }}>🤖</div>
                  <span style={{
                    color: '#667eea',
                    fontWeight: '600',
                    fontSize: '14px',
                  }}>
                    AI Assistant
                  </span>
                </div>
                <button
                  onClick={() => {
                    const question = prompt('Ask AI about your code:');
                    if (question) {
                      handleAskAI(question);
                    }
                  }}
                  disabled={!connected}
                  style={{
                    width: '100%',
                    padding: '10px',
                    background: connected 
                      ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                      : '#555',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: connected ? 'pointer' : 'not-allowed',
                    fontWeight: '600',
                    fontSize: '13px',
                    transition: 'transform 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    if (connected) e.target.style.transform = 'scale(1.02)';
                  }}
                  onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                >
                  💬 Ask AI About Code
                </button>
              </div>

              {/* Regular Chat Input */}
              <form onSubmit={handleSendMessage}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type a message..."
                    disabled={!connected}
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      background: '#3e3e42',
                      border: 'none',
                      borderRadius: '8px',
                      color: 'white',
                      fontSize: '14px',
                      outline: 'none',
                    }}
                  />
                  <button
                    type="submit"
                    disabled={!connected || !chatInput.trim()}
                    style={{
                      padding: '10px 20px',
                      background: connected && chatInput.trim() 
                        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                        : '#555',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: connected && chatInput.trim() ? 'pointer' : 'not-allowed',
                      fontWeight: '600',
                      fontSize: '14px',
                      transition: 'transform 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (connected && chatInput.trim()) {
                        e.target.style.transform = 'scale(1.05)';
                      }
                    }}
                    onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                  >
                    Send
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
      `}</style>
    </div>
  );
};

export default CodeEditor;
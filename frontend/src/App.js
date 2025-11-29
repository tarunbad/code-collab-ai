// frontend/src/App.js
import React, { useState } from 'react';
import RoomJoin from './components/RoomJoin';
import CodeEditor from './components/Editor';

function App() {
  const [joined, setJoined] = useState(false);
  const [roomId, setRoomId] = useState('');
  const [userName, setUserName] = useState('');

  const handleJoinRoom = (room, name) => {
    setRoomId(room);
    setUserName(name);
    setJoined(true);
  };

  return (
    <div className="App">
      {!joined ? (
        <RoomJoin onJoin={handleJoinRoom} />
      ) : (
        <CodeEditor roomId={roomId} userName={userName} />
      )}
    </div>
  );
}

export default App;
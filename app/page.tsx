'use client'

import { useState, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'
import CreateRoom from '@/components/CreateRoom'
import JoinRoom from '@/components/JoinRoom'
import VoiceRoom from '@/components/VoiceRoom'
import { connectSocket, disconnectSocket } from '@/lib/socket'

export default function Home() {
  const [currentView, setCurrentView] = useState<'home' | 'create' | 'join' | 'room'>('home')
  const [roomCode, setRoomCode] = useState<string | null>(null)
  const [userId] = useState(() => uuidv4())
  const [isSocketConnected, setIsSocketConnected] = useState(false)

  // Connect socket on component mount
  useEffect(() => {
    const socket = connectSocket()
    
    const handleConnect = () => setIsSocketConnected(true)
    const handleDisconnect = () => setIsSocketConnected(false)
    
    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    
    if (socket.connected) {
      setIsSocketConnected(true)
    }

    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      disconnectSocket()
    }
  }, [])

  const handleRoomCreated = (code: string) => {
    setRoomCode(code)
    setCurrentView('room')
  }

  const handleRoomJoined = (code: string) => {
    setRoomCode(code)
    setCurrentView('room')
  }

  const handleLeaveRoom = () => {
    setRoomCode(null)
    setCurrentView('home')
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case 'create':
        return (
          <CreateRoom
            onRoomCreated={handleRoomCreated}
            onBack={() => setCurrentView('home')}
          />
        )
      case 'join':
        return (
          <JoinRoom
            onRoomJoined={handleRoomJoined}
            onBack={() => setCurrentView('home')}
            userId={userId}
          />
        )
      case 'room':
        return roomCode ? (
          <VoiceRoom
            roomCode={roomCode}
            userId={userId}
            onLeave={handleLeaveRoom}
          />
        ) : null
      default:
        return (
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              Voice Room App
            </h1>
            <p className="text-gray-600 mb-8">
              Create or join a voice room to start talking with others
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => setCurrentView('create')}
                disabled={!isSocketConnected}
                className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
              >
                Create Room
              </button>
              <button
                onClick={() => setCurrentView('join')}
                disabled={!isSocketConnected}
                className="bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
              >
                Join Room
              </button>
            </div>
            
            <div className="mt-6">
              <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                isSocketConnected 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                <div className={`w-2 h-2 rounded-full mr-2 ${
                  isSocketConnected ? 'bg-green-500' : 'bg-red-500'
                }`}></div>
                {isSocketConnected ? 'Connected' : 'Disconnected'}
              </div>
            </div>
          </div>
        )
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {renderCurrentView()}
        </div>
      </div>
    </div>
  )
}

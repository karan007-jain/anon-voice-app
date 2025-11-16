'use client'

import { useState } from 'react'
import { getSocket } from '@/lib/socket'

interface JoinRoomProps {
  onRoomJoined: (roomCode: string) => void
  onBack: () => void
  userId: string
}

export default function JoinRoom({ onRoomJoined, onBack, userId }: JoinRoomProps) {
  const [roomCode, setRoomCode] = useState('')
  const [isJoining, setIsJoining] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!roomCode.trim()) {
      setError('Please enter a room code')
      return
    }

    setIsJoining(true)
    setError(null)
    
    const socket = getSocket()
    
    try {
      socket.emit('join-room', { 
        roomCode: roomCode.trim().toUpperCase(), 
        userId 
      }, (response: { success: boolean; roomId?: string; participants?: string[]; error?: string }) => {
        setIsJoining(false)
        
        if (response.success) {
          onRoomJoined(roomCode.trim().toUpperCase())
        } else {
          setError(response.error || 'Failed to join room')
        }
      })
    } catch (err) {
      setIsJoining(false)
      setError('Network error occurred')
      console.error('Error joining room:', err)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          Join Voice Room
        </h2>
        
        <p className="text-gray-600 mb-8">
          Enter the room code to join an existing voice room
        </p>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-sm mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleJoinRoom} className="space-y-6">
          <div>
            <input
              type="text"
              placeholder="Enter room code (e.g., ABC123)"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              disabled={isJoining}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center text-lg font-mono tracking-wider"
              maxLength={6}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              type="submit"
              disabled={isJoining || !roomCode.trim()}
              className="bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white font-semibold py-3 px-8 rounded-lg transition duration-200 flex items-center justify-center min-w-[140px]"
            >
              {isJoining ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Joining...
                </>
              ) : (
                'Join Room'
              )}
            </button>
            
            <button
              type="button"
              onClick={onBack}
              disabled={isJoining}
              className="bg-gray-500 hover:bg-gray-600 disabled:bg-gray-300 text-white font-semibold py-3 px-8 rounded-lg transition duration-200"
            >
              Back
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

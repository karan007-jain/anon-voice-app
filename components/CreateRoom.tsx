'use client'

import { useState } from 'react'
import { getSocket } from '@/lib/socket'

interface CreateRoomProps {
  onRoomCreated: (roomCode: string) => void
  onBack: () => void
}

export default function CreateRoom({ onRoomCreated, onBack }: CreateRoomProps) {
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleCreateRoom = async () => {
    setIsCreating(true)
    setError(null)
    
    const socket = getSocket()
    
    try {
      socket.emit('create-room', (response: { success: boolean; roomCode?: string; error?: string }) => {
        setIsCreating(false)
        
        if (response.success && response.roomCode) {
          onRoomCreated(response.roomCode)
        } else {
          setError(response.error || 'Failed to create room')
        }
      })
    } catch (err) {
      setIsCreating(false)
      setError('Network error occurred')
      console.error('Error creating room:', err)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          Create Voice Room
        </h2>
        
        <p className="text-gray-600 mb-8">
          Create a new voice room and get a unique code to share with others
        </p>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-sm mb-6">
            {error}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={handleCreateRoom}
            disabled={isCreating}
            className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-semibold py-3 px-8 rounded-lg transition duration-200 flex items-center justify-center min-w-[140px]"
          >
            {isCreating ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Creating...
              </>
            ) : (
              'Create Room'
            )}
          </button>
          
          <button
            onClick={onBack}
            disabled={isCreating}
            className="bg-gray-500 hover:bg-gray-600 disabled:bg-gray-300 text-white font-semibold py-3 px-8 rounded-lg transition duration-200"
          >
            Back
          </button>
        </div>
      </div>
    </div>
  )
}

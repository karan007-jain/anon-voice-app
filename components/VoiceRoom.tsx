'use client'

import { useEffect, useState } from 'react'
import { useWebRTC } from '@/app/hooks/useWebRTC'
import { getSocket } from '@/lib/socket'

interface VoiceRoomProps {
    roomCode: string
    userId: string
    onLeave: () => void
}

export default function VoiceRoom({ roomCode, userId, onLeave }: VoiceRoomProps) {
    const [isJoining, setIsJoining] = useState(true)
    const [joinError, setJoinError] = useState<string | null>(null)

    const {
        isConnected,
        participants,
        isMuted,
        error,
        initializeConnections,
        toggleMute,
        leaveRoom,
        setIsConnected,
        setParticipants,
        setError
    } = useWebRTC({ roomCode, userId })

    useEffect(() => {
        const socket = getSocket()

        // Ensure socket is connected before proceeding
        if (!socket.connected) {
            socket.connect()
        }
        navigator.mediaDevices.getUserMedia({ audio: true })
            .then((e) => alert("Permissions granted"))
            .catch((e) => alert("Permissions Denied"))

        console.log(socket)

        // Join the room when component mounts
        socket.emit('join-room', { roomCode, userId }, (response: {
            success: boolean;
            roomId?: string;
            participants?: string[];
            error?: string
        }) => {
            setIsJoining(false)

            if (response.success) {
                setIsConnected(true)
                const existingParticipants = new Set(response.participants) || new Set<string>()
                setParticipants(existingParticipants)

                // Initialize WebRTC connections with existing participants
                if (existingParticipants.size > 0) {
                    initializeConnections(Array.from(existingParticipants))
                }
            } else {
                setJoinError(response.error || 'Failed to join room')
            }
        })
    }, [roomCode, userId, initializeConnections, setIsConnected, setParticipants])

    const handleLeaveRoom = () => {
        leaveRoom()
        onLeave()
    }

    const copyRoomCode = () => {
        navigator.clipboard.writeText(roomCode)
            .then(() => {
                // You could add a toast notification here
                console.log('Room code copied to clipboard')
            })
            .catch(() => {
                console.error('Failed to copy room code')
            })
    }

    if (isJoining) {
        return (
            <div className="bg-white rounded-lg shadow-lg p-8">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">
                        Joining Room...
                    </h2>
                    <p className="text-gray-600">
                        Connecting to room {roomCode}
                    </p>
                </div>
            </div>
        )
    }

    if (joinError) {
        return (
            <div className="bg-white rounded-lg shadow-lg p-8">
                <div className="text-center">
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
                        {joinError}
                    </div>
                    <button
                        onClick={onLeave}
                        className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-8 rounded-lg transition duration-200"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                    Voice Room
                </h2>

                <div className="flex items-center justify-center gap-2 mb-6">
                    <span className="text-gray-600">Room Code:</span>
                    <button
                        onClick={copyRoomCode}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-mono text-lg px-3 py-1 rounded border transition duration-200"
                        title="Click to copy"
                    >
                        {roomCode}
                    </button>
                </div>

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
                        {error}
                    </div>
                )}

                <div className="mb-8">
                    <h3 className="text-lg font-semibold text-gray-700 mb-4">
                        Participants ({participants.size + 1})
                    </h3>

                    <div className="space-y-2">
                        <div className="flex items-center justify-center bg-blue-50 p-3 rounded-lg">
                            <div className="flex items-center gap-3">
                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                <span className="font-medium text-blue-800">You</span>
                                {isMuted && (
                                    <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                                        Muted
                                    </span>
                                )}
                            </div>
                        </div>

                        {Array.from(participants).map((participantId) => (
                            <div key={participantId} className="flex items-center justify-center bg-gray-50 p-3 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                    <span className="text-gray-700">
                                        User {participantId.slice(-4)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                        onClick={toggleMute}
                        className={`font-semibold py-3 px-6 rounded-lg transition duration-200 ${isMuted
                            ? 'bg-red-500 hover:bg-red-600 text-white'
                            : 'bg-green-500 hover:bg-green-600 text-white'
                            }`}
                    >
                        {isMuted ? '🔇 Unmute' : '🎤 Mute'}
                    </button>

                    <button
                        onClick={handleLeaveRoom}
                        className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
                    >
                        Leave Room
                    </button>
                </div>

                <p className="text-sm text-gray-500 mt-6">
                    Share the room code with others to let them join this voice room
                </p>
            </div>
        </div>
    )
}

'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { getSocket } from '@/lib/socket'

interface UseWebRTCProps {
    roomCode: string | null
    userId: string
}

export const useWebRTC = ({ roomCode, userId }: UseWebRTCProps) => {
    const [isConnected, setIsConnected] = useState(false)
    const [participants, setParticipants] = useState<Set<string>>(new Set())
    const [isMuted, setIsMuted] = useState(false)
    const [error, setError] = useState<string | null>(null)

    // In useWebRTC hook, make sure all refs are properly initialized
    const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map())
    const remoteStreamsRef = useRef<Map<string, MediaStream>>(new Map())
    const localStreamRef = useRef<MediaStream | null>(null)
    const socket = getSocket()

    // WebRTC configuration
    const rtcConfig: RTCConfiguration = {
        iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' }
        ]
    }

    // Get user media (microphone)
    const getUserMedia = useCallback(async () => {

        navigator.mediaDevices.getUserMedia({ audio: true })
            .then((e) => alert("Permissions granted"))
            .catch((e) => alert("Permissions Denied"))

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
                video: false
            })
            alert(stream)
            localStreamRef.current = stream
            return stream
        } catch (err) {
            console.error('Error accessing microphone:', err)
            setError('Unable to access microphone')
            throw err
        }
    }, [])

    // Create peer connection
    const createPeerConnection = useCallback((targetUserId: string): RTCPeerConnection => {
        const peerConnection = new RTCPeerConnection(rtcConfig)

        // Add local stream tracks
        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach(track => {
                peerConnection.addTrack(track, localStreamRef.current!)
            })
        }

        // Handle remote stream
        peerConnection.ontrack = (event) => {
            const remoteStream = event.streams[0]
            remoteStreamsRef.current.set(targetUserId, remoteStream)

            // Create audio element and play remote stream
            const audioElement = document.createElement('audio')
            audioElement.srcObject = remoteStream
            audioElement.autoplay = true
            audioElement.id = `audio-${targetUserId}`

            // Remove existing audio element if any
            const existingElement = document.getElementById(audioElement.id)
            if (existingElement) {
                existingElement.remove()
            }

            document.body.appendChild(audioElement)
        }

        // Handle ICE candidates
        peerConnection.onicecandidate = (event) => {
            if (event.candidate && roomCode) {
                socket.emit('webrtc-ice-candidate', {
                    candidate: event.candidate,
                    targetUserId,
                    roomCode
                })
            }
        }

        // Handle connection state changes
        peerConnection.onconnectionstatechange = () => {
            console.log(`Connection with ${targetUserId}:`, peerConnection.connectionState)
        }

        peerConnectionsRef.current.set(targetUserId, peerConnection)
        return peerConnection
    }, [socket, roomCode])

    // Initialize WebRTC for existing participants
    const initializeConnections = useCallback(async (existingParticipants: string[]) => {
        try {
            await getUserMedia()
            alert('Please allow microphone access to use voice features')

            for (const participantId of existingParticipants) {
                const peerConnection = createPeerConnection(participantId)

                // Create and send offer
                const offer = await peerConnection.createOffer()
                await peerConnection.setLocalDescription(offer)

                socket.emit('webrtc-offer', {
                    offer,
                    targetUserId: participantId,
                    roomCode: roomCode!
                })
            }
        } catch (err) {
            console.error('Error initializing connections:', err)
            setError('Failed to initialize voice connections')
        }
    }, [getUserMedia, createPeerConnection, socket, roomCode])

    // Handle new user joining
    const handleUserJoined = useCallback(async ({ userId: newUserId }: { userId: string }) => {
        setParticipants(prev => new Set([...Array.from(prev), newUserId]))

        // Create peer connection for new user (they will send us an offer)
        createPeerConnection(newUserId)
    }, [createPeerConnection])

    // Handle user leaving
    const handleUserLeft = useCallback(({ userId: leftUserId }: { userId: string }) => {
        setParticipants(prev => new Set( Array.from(prev).filter(id => id !== leftUserId)))

        // Clean up peer connection
        const peerConnection = peerConnectionsRef.current.get(leftUserId)
        if (peerConnection) {
            peerConnection.close()
            peerConnectionsRef.current.delete(leftUserId)
        }

        // Remove audio element
        const audioElement = document.getElementById(`audio-${leftUserId}`)
        if (audioElement) {
            audioElement.remove()
        }

        // Clean up remote stream
        remoteStreamsRef.current.delete(leftUserId)
    }, [])

    // Handle WebRTC offer
    const handleWebRTCOffer = useCallback(async ({ offer, fromUserId }: { offer: RTCSessionDescription; fromUserId: string }) => {
        if (fromUserId === userId) return

        try {
            let peerConnection = peerConnectionsRef.current.get(fromUserId)
            if (!peerConnection) {
                peerConnection = createPeerConnection(fromUserId)
            }

            await peerConnection.setRemoteDescription(offer)
            const answer = await peerConnection.createAnswer()
            await peerConnection.setLocalDescription(answer)

            socket.emit('webrtc-answer', {
                answer,
                targetUserId: fromUserId,
                roomCode: roomCode!
            })
        } catch (err) {
            console.error('Error handling offer:', err)
        }
    }, [userId, createPeerConnection, socket, roomCode])

    // Handle WebRTC answer
    const handleWebRTCAnswer = useCallback(async ({ answer, fromUserId }: { answer: RTCSessionDescription; fromUserId: string }) => {
        if (fromUserId === userId) return

        try {
            const peerConnection = peerConnectionsRef.current.get(fromUserId)
            if (peerConnection) {
                await peerConnection.setRemoteDescription(answer)
            }
        } catch (err) {
            console.error('Error handling answer:', err)
        }
    }, [userId])

    // Handle ICE candidate
    const handleICECandidate = useCallback(async ({ candidate, fromUserId }: { candidate: RTCIceCandidate; fromUserId: string }) => {
        if (fromUserId === userId) return

        try {
            const peerConnection = peerConnectionsRef.current.get(fromUserId)
            if (peerConnection) {
                await peerConnection.addIceCandidate(candidate)
            }
        } catch (err) {
            console.error('Error handling ICE candidate:', err)
        }
    }, [userId])

    // Toggle mute
    const toggleMute = useCallback(() => {
        if (localStreamRef.current) {
            const audioTrack = localStreamRef.current.getAudioTracks()[0]
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled
                setIsMuted(!audioTrack.enabled)
            }
        }
    }, [])

    // Leave room
    const leaveRoom = useCallback(() => {
        // Close all peer connections
        peerConnectionsRef.current.forEach(peerConnection => {
            peerConnection.close()
        })
        peerConnectionsRef.current.clear()

        // Stop local stream
        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach(track => track.stop())
            localStreamRef.current = null
        }

        // Remove all audio elements
        remoteStreamsRef.current.forEach((_, userId) => {
            const audioElement = document.getElementById(`audio-${userId}`)
            if (audioElement) {
                audioElement.remove()
            }
        })
        remoteStreamsRef.current.clear()

        // Emit leave room event
        socket.emit('leave-room')

        setIsConnected(false)
        setParticipants(new Set())
        setIsMuted(false)
        setError(null)
    }, [socket])

    // Setup socket event listeners
    useEffect(() => {
        if (!socket || !roomCode) return

        socket.on('user-joined', handleUserJoined)
        socket.on('user-left', handleUserLeft)
        socket.on('webrtc-offer', handleWebRTCOffer)
        socket.on('webrtc-answer', handleWebRTCAnswer)
        socket.on('webrtc-ice-candidate', handleICECandidate)

        return () => {
            socket.off('user-joined', handleUserJoined)
            socket.off('user-left', handleUserLeft)
            socket.off('webrtc-offer', handleWebRTCOffer)
            socket.off('webrtc-answer', handleWebRTCAnswer)
            socket.off('webrtc-ice-candidate', handleICECandidate)
        }
    }, [socket, roomCode, handleUserJoined, handleUserLeft, handleWebRTCOffer, handleWebRTCAnswer, handleICECandidate])

    return {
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
    }
}

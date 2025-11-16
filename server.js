const { createServer } = require('http')
const { parse } = require('url')
const next = require('next')
const { Server } = require('socket.io')
const { v4: uuidv4 } = require('uuid')

const dev = process.env.NODE_ENV !== 'production'
const hostname = 'localhost'
const port = process.env.PORT || 3000

const app = next({ dev: true, hostname, port })
const handler = app.getRequestHandler()

// Store active rooms and their participants
const rooms = new Map()

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true)
      await handler(req, res, parsedUrl)
    } catch (err) {
      console.error('Error occurred handling', req.url, err)
      res.statusCode = 500
      res.end('internal server error')
    }
  })

  const io = new Server(httpServer, {
    cors: {
      origin: `*`,
      methods: ['GET', 'POST']
    }
  })

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id)

    // Create a new voice room
    socket.on('create-room', (callback) => {
      const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase()
      const roomId = uuidv4()
      
      rooms.set(roomCode, {
        id: roomId,
        participants: new Set(),
        createdAt: new Date()
      })

      console.log('Room created:', roomCode)
      callback({ success: true, roomCode, roomId })
    })

    // Join an existing voice room
    socket.on('join-room', ({ roomCode, userId }, callback) => {
      const room = rooms.get(roomCode)
      
      if (!room) {
        callback({ success: false, error: 'Room not found' })
        return
      }

      // Join the socket room
      socket.join(roomCode)
      socket.userId = userId
      socket.currentRoom = roomCode
      
      // Add participant to room
      room.participants.add(userId)
      
      // Notify existing participants about new user
      socket.to(roomCode).emit('user-joined', { userId })
      
      // Get list of existing participants (excluding the current user)
      const existingParticipants = Array.from(room.participants).filter(id => id !== userId)
      
      console.log(`User ${userId} joined room ${roomCode}`)
      callback({ 
        success: true, 
        roomId: room.id,
        participants: existingParticipants 
      })
    })

    // Handle WebRTC signaling
    socket.on('webrtc-offer', ({ offer, targetUserId, roomCode }) => {
      socket.to(roomCode).emit('webrtc-offer', {
        offer,
        fromUserId: socket.userId,
        targetUserId
      })
    })

    socket.on('webrtc-answer', ({ answer, targetUserId, roomCode }) => {
      socket.to(roomCode).emit('webrtc-answer', {
        answer,
        fromUserId: socket.userId,
        targetUserId
      })
    })

    socket.on('webrtc-ice-candidate', ({ candidate, targetUserId, roomCode }) => {
      socket.to(roomCode).emit('webrtc-ice-candidate', {
        candidate,
        fromUserId: socket.userId,
        targetUserId
      })
    })

    // Handle user disconnect
    socket.on('disconnect', () => {
      if (socket.currentRoom && socket.userId) {
        const room = rooms.get(socket.currentRoom)
        if (room) {
          room.participants.delete(socket.userId)
          
          // Notify other participants about user leaving
          socket.to(socket.currentRoom).emit('user-left', { userId: socket.userId })
          
          // Clean up empty rooms
          if (room.participants.size === 0) {
            rooms.delete(socket.currentRoom)
            console.log('Room deleted:', socket.currentRoom)
          }
        }
      }
      console.log('User disconnected:', socket.id)
    })

    socket.on('leave-room', () => {
      if (socket.currentRoom && socket.userId) {
        const room = rooms.get(socket.currentRoom)
        if (room) {
          room.participants.delete(socket.userId)
          socket.to(socket.currentRoom).emit('user-left', { userId: socket.userId })
          socket.leave(socket.currentRoom)
          
          if (room.participants.size === 0) {
            rooms.delete(socket.currentRoom)
          }
        }
        socket.currentRoom = null
        socket.userId = null
      }
    })
  })

  httpServer
    .once('error', (err) => {
      console.error(err)
      process.exit(1)
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`)
    })
})

import { NextRequest } from 'next/server';
import { Server } from 'socket.io';

let io: Server | null = null;

export async function GET(req: NextRequest) {
  if (!io) {
    const httpServer = (global as any).httpServer;
    io = new Server(httpServer, {
      cors: {
        origin: "*",
        methods: ["GET", "POST"]
      }
    });

    io.on('connection', (socket) => {
      console.log('User connected:', socket.id);

      // Join room
      socket.on('join-room', (roomId: string, userId: string) => {
        socket.join(roomId);
        socket.to(roomId).emit('user-connected', userId);
        console.log(`User ${userId} joined room ${roomId}`);
      });

      // Leave room
      socket.on('leave-room', (roomId: string, userId: string) => {
        socket.leave(roomId);
        socket.to(roomId).emit('user-disconnected', userId);
      });

      // Voice control signals
      socket.on('toggle-audio', (roomId: string, userId: string, isAudioEnabled: boolean) => {
        socket.to(roomId).emit('user-audio-toggle', userId, isAudioEnabled);
      });

      // WebRTC signaling
      socket.on('offer', (roomId: string, offer: RTCSessionDescriptionInit, userId: string) => {
        socket.to(roomId).emit('offer', offer, userId);
      });

      socket.on('answer', (roomId: string, answer: RTCSessionDescriptionInit, userId: string) => {
        socket.to(roomId).emit('answer', answer, userId);
      });

      socket.on('ice-candidate', (roomId: string, candidate: RTCIceCandidateInit, userId: string) => {
        socket.to(roomId).emit('ice-candidate', candidate, userId);
      });

      socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
      });
    });
  }

  return new Response('Socket.IO server initialized');
}

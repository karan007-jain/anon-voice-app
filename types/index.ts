import { SVGProps } from "react";

export type IconSvgProps = SVGProps<SVGSVGElement> & {
  size?: number;
};


export interface Room {
  id: string
  code: string
  participants: string[]
}

export interface User {
  id: string
  name?: string
}

export interface WebRTCMessage {
  type: 'offer' | 'answer' | 'ice-candidate'
  data: any
  from: string
  to?: string
}

export interface SocketEvents {
  'create-room': (callback: (result: { success: boolean; roomCode?: string; roomId?: string; error?: string }) => void) => void
  'join-room': (data: { roomCode: string; userId: string }, callback: (result: { success: boolean; roomId?: string; participants?: string[]; error?: string }) => void) => void
  'leave-room': () => void
  'user-joined': (data: { userId: string }) => void
  'user-left': (data: { userId: string }) => void
  'webrtc-offer': (data: { offer: RTCSessionDescription; targetUserId: string; roomCode: string }) => void
  'webrtc-answer': (data: { answer: RTCSessionDescription; targetUserId: string; roomCode: string }) => void
  'webrtc-ice-candidate': (data: { candidate: RTCIceCandidate; targetUserId: string; roomCode: string }) => void
}

'use client';

import { useState } from 'react';
import { Card, CardBody, CardHeader } from '@heroui/card';
import { Button, Input } from '@heroui/react';

import { Mic, Users, Zap } from 'lucide-react';

interface HeroSectionProps {
  onCreateRoom: (roomName: string) => void;
  onJoinRoom: (roomId: string) => void;
}

export default function HeroSection({ onCreateRoom, onJoinRoom }: HeroSectionProps) {
  const [roomName, setRoomName] = useState('');
  const [roomId, setRoomId] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateRoom = async () => {
    if (!roomName.trim()) return;
    
    setIsCreating(true);
    try {
      await onCreateRoom(roomName);
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinRoom = () => {
    if (!roomId.trim()) return;
    onJoinRoom(roomId);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      <div className="max-w-4xl w-full">
        {/* Hero Content */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Voice Connect
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Create instant voice rooms and connect with people around the world. 
            High-quality audio, zero setup required.
          </p>
          
          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="flex flex-col items-center space-y-3">
              <div className="p-3 rounded-full bg-purple-600/20 border border-purple-500/30">
                <Mic className="w-8 h-8 text-purple-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">Crystal Clear Audio</h3>
              <p className="text-gray-400 text-sm">Advanced noise cancellation and echo reduction</p>
            </div>
            
            <div className="flex flex-col items-center space-y-3">
              <div className="p-3 rounded-full bg-blue-600/20 border border-blue-500/30">
                <Users className="w-8 h-8 text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">Instant Rooms</h3>
              <p className="text-gray-400 text-sm">Create or join rooms with just a click</p>
            </div>
            
            <div className="flex flex-col items-center space-y-3">
              <div className="p-3 rounded-full bg-pink-600/20 border border-pink-500/30">
                <Zap className="w-8 h-8 text-pink-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">Lightning Fast</h3>
              <p className="text-gray-400 text-sm">Optimized for low latency connections</p>
            </div>
          </div>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Create Room Card */}
          <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
            <CardHeader className="pb-2">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                Create New Room
              </h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <Input
                placeholder="Enter room name..."
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="text-white"
                classNames={{
                  input: "bg-white/10 border-white/20 text-white placeholder:text-gray-400",
                  inputWrapper: "bg-white/10 border border-white/20 hover:border-white/40"
                }}
              />
              <Button
                onClick={handleCreateRoom}
                disabled={!roomName.trim() || isCreating}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold"
                size="lg"
              >
                {isCreating ? 'Creating...' : 'Create & Enter Room'}
              </Button>
            </CardBody>
          </Card>

          {/* Join Room Card */}
          <Card className="bg-white/10 backdrop-blur-lg border border-white/20">
            <CardHeader className="pb-2">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
                Join Existing Room
              </h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <Input
                placeholder="Enter room ID..."
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                className="text-white"
                classNames={{
                  input: "bg-white/10 border-white/20 text-white placeholder:text-gray-400",
                  inputWrapper: "bg-white/10 border border-white/20 hover:border-white/40"
                }}
              />
              <Button
                onClick={handleJoinRoom}
                disabled={!roomId.trim()}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold"
                size="lg"
              >
                Join Room
              </Button>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}

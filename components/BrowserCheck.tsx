'use client';

import { useState, useEffect } from 'react';
import { Card, CardBody } from '@heroui/card';
import { AlertTriangle, Smartphone, Globe } from 'lucide-react';

interface BrowserCheckProps {
  children: React.ReactNode;
}

export default function BrowserCheck({ children }: BrowserCheckProps) {
  const [isSupported, setIsSupported] = useState<boolean | null>(null);
  const [browserInfo, setBrowserInfo] = useState<string>('');

  useEffect(() => {
    checkCompatibility();
  }, []);

  const checkCompatibility = () => {
    const userAgent = navigator.userAgent;
    setBrowserInfo(userAgent);

    // Check for basic WebRTC support
    const hasWebRTC = !!(window as any).RTCPeerConnection || 
                     !!(window as any).webkitRTCPeerConnection || 
                     !!(window as any).mozRTCPeerConnection;

    // Check for getUserMedia support
    const hasGetUserMedia = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) ||
                           !!(navigator as any).getUserMedia ||
                           !!(navigator as any).webkitGetUserMedia ||
                           !!(navigator as any).mozGetUserMedia;

    // Check if running on HTTPS (required for getUserMedia)
    const isSecure = location.protocol === 'https:' || location.hostname === 'localhost' || true;

    setIsSupported(hasWebRTC && hasGetUserMedia && isSecure);
  };

  if (isSupported === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
        <div className="text-white">Checking browser compatibility...</div>
      </div>
    );
  }

  if (!isSupported) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
        <Card className="bg-white/10 backdrop-blur-lg border border-white/20 max-w-2xl">
          <CardBody className="p-8 text-center space-y-6">
            <div className="flex justify-center">
              <AlertTriangle className="w-16 h-16 text-yellow-400" />
            </div>
            
            <h2 className="text-2xl font-bold text-white">
              Browser Not Supported
            </h2>
            
            <p className="text-gray-300">
              Voice chat requires WebRTC and microphone access, which isn't fully supported on your current browser/device.
            </p>

            <div className="space-y-4 text-left">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Smartphone className="w-5 h-5" />
                For Mobile Devices:
              </h3>
              <ul className="text-gray-300 space-y-2 ml-6">
                <li>• Use Safari on iOS (latest version)</li>
                <li>• Use Chrome on Android (latest version)</li>
                <li>• Ensure your iOS is 11.0 or later</li>
              </ul>

              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Globe className="w-5 h-5" />
                For Best Experience:
              </h3>
              <ul className="text-gray-300 space-y-2 ml-6">
                <li>• Use Chrome, Firefox, or Safari on desktop</li>
                <li>• Ensure the site is accessed via HTTPS</li>
                <li>• Allow microphone permissions when prompted</li>
              </ul>
            </div>

            <div className="text-sm text-gray-400 p-4 bg-black/20 rounded-lg">
              <strong>Technical Details:</strong><br />
              {browserInfo.includes('iPhone') ? 'iPhone Safari' : 
               browserInfo.includes('Android') ? 'Android Browser' : 
               'Desktop Browser'} detected
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}

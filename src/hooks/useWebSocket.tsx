/**
 * WebSocket React Hook
 * Easy-to-use React hook for WebSocket functionality
 * Compatible with native WebSocket (Gorilla WebSocket)
 */

import { useEffect, useState, useCallback } from 'react';
import { websocketService } from '../services/api-websocket';
import { useApp } from '../contexts/AppContext';

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const { user } = useApp();

  useEffect(() => {
    if (!user) return;

    // Connect when user is authenticated
    const socket = websocketService.connect();
    if (!socket) return;

    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);

    websocketService.on('connect', handleConnect);
    websocketService.on('disconnect', handleDisconnect);

    // Set initial connection state
    setIsConnected(websocketService.isConnected());

    return () => {
      websocketService.off('connect', handleConnect);
      websocketService.off('disconnect', handleDisconnect);
    };
  }, [user]);

  return {
    isConnected,
    socket: websocketService.getSocket(),
  };
}

/**
 * Hook for Global Room WebSocket functionality
 */
export function useGlobalRoomWebSocket(globalRoomId: string | null) {
  const { user } = useApp();
  const [messages, setMessages] = useState<any[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);

  useEffect(() => {
    if (!globalRoomId || !user) return;

    // Connect to WebSocket
    const socket = websocketService.connect();
    if (!socket) return;
    
    // Join the global room
    websocketService.joinGlobalRoom(globalRoomId, user.id || user.username);

    // Listen for incoming messages
    const handleMessage = (message: any) => {
      setMessages((prev) => [...prev, message]);
    };

    // Listen for user joined
    const handleUserJoined = (data: { username: string }) => {
      console.log(`${data.username} joined the room`);
    };

    // Listen for user left
    const handleUserLeft = (data: { username: string }) => {
      console.log(`${data.username} left the room`);
    };

    // Listen for typing status
    const handleTypingStatus = (data: { username: string; isTyping: boolean }) => {
      if (data.isTyping) {
        setTypingUsers((prev) => [...new Set([...prev, data.username])]);
      } else {
        setTypingUsers((prev) => prev.filter((u) => u !== data.username));
      }
    };

    websocketService.onGlobalMessage(handleMessage);
    websocketService.onUserJoined(handleUserJoined);
    websocketService.onUserLeft(handleUserLeft);
    websocketService.onTypingStatus(handleTypingStatus);

    return () => {
      // Leave the room
      websocketService.leaveGlobalRoom(globalRoomId, user.id || user.username);
      
      // Clean up listeners
      websocketService.off('global-room:message-received', handleMessage);
      websocketService.off('global-room:user-joined', handleUserJoined);
      websocketService.off('global-room:user-left', handleUserLeft);
      websocketService.off('global-room:typing-status', handleTypingStatus);
    };
  }, [globalRoomId, user]);

  const sendMessage = useCallback(
    (content: string, options?: { replyTo?: string; gifUrl?: string; imageUrl?: string }) => {
      if (!globalRoomId) return;

      websocketService.sendGlobalMessage(globalRoomId, {
        content,
        ...options,
      });
    },
    [globalRoomId]
  );

  const sendTypingStatus = useCallback(
    (isTyping: boolean) => {
      if (!globalRoomId) return;

      websocketService.sendTypingStatus(globalRoomId, isTyping);
    },
    [globalRoomId]
  );

  return {
    messages,
    typingUsers,
    sendMessage,
    sendTypingStatus,
  };
}

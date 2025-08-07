"use client"
 
// SocketProvider.tsx
import { createContext, useEffect, useState, useMemo, ReactNode } from "react";
import { io, Socket } from "socket.io-client";
 
// Type untuk konteks
type SocketContextType = {
  socket: Socket | null;
  isConnected: boolean;
};
 
// Type untuk props komponen
type SocketProviderProps = {
  children: ReactNode;
};
 
// Buat konteks dengan nilai default
export const WebSocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
});
 
export const SocketProvider = ({ children }: SocketProviderProps) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
 
  // Konfigurasi dasar socket
  const socketOptions = useMemo(
    () => ({
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    }),
    []
  );
 
  useEffect(() => {
    // Inisialisasi socket
    const newSocket = io("http://localhost:3000/events", socketOptions);
 
    // Event handler untuk koneksi
    newSocket.on("connect", () => {
      console.log("Socket connected");
      setIsConnected(true);
    });
 
    // Event handler untuk disconnect
    newSocket.on("disconnect", () => {
      console.log("Socket disconnected");
      setIsConnected(false);
    });
 
    // Event handler untuk error koneksi
    newSocket.on("connect_error", (err) => {
      console.error("Connection error:", err);
    });
 
    setSocket(newSocket);
 
    // Cleanup function
    return () => {
      newSocket.off("connect");
      newSocket.off("disconnect");
      newSocket.off("connect_error");
      newSocket.close();
    };
  }, [socketOptions]);
 
  // Nilai yang akan disediakan ke komponen anak
  const contextValue = useMemo(
    () => ({
      socket,
      isConnected,
    }),
    [socket, isConnected]
  );
 
  return (
    <WebSocketContext.Provider value={contextValue}>
      {children}
    </WebSocketContext.Provider>
  );
};
"use client";

import { useState, FormEvent, useEffect, useRef, useContext } from "react";
import { WebSocketContext } from "../context/WebSocketContext";
// Import useContext dan WebSocketContext akan ditambahkan pada langkah selanjutnya
// import { useContext } from 'react';
// import { WebSocketContext } from '@/app/context/WebSocketContext';

export default function ChatPage() {
  // Simulasi status koneksi dan pesan. Ini akan diganti dengan data dari WebSocketContext.
  //   const isConnected = false;
  const [messages, setMessages] = useState<
    { message: string; sender: string; timeStamp: string }[]
  >([]);
  const { socket, isConnected } = useContext(WebSocketContext);
  console.log("Status koneksi socket:", isConnected ? "Terhubung" : "Terputus");

  const [inputName, setInputName] = useState<string>("");
  const [inputRoom, setInputRoom] = useState<string>("");
  const [inputMessage, setInputMessage] = useState<string>("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [grup, setGrup] = useState<string>("");
  const [userJoin, setUserJoin] = useState<
    { message: string; visible: boolean }[]
  >([]);
  const timeoutRefs = useRef<NodeJS.Timeout[]>([]);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState<boolean>(false);

  // Efek untuk otomatisasi pengguliran ke bagian bawah pesan
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]); // Dependensi messages agar efek berjalan saat ada pesan baru

  useEffect(() => {
    if (!socket) return;

    socket.on("joined_room", (data) => {
      setUserName(data.name);
      setGrup(data.room);
      alert(data.message);
    });
    socket.on("new_message", (data) => {
      setMessages((prev) => [
        ...prev,
        {
          message: data.message,
          sender: data.sender,
          timeStamp: new Date().toISOString(),
        },
      ]);
    });

    socket.on("user_joined", (data) => {
      const newUser = { message: data.message, visible: true };
      setUserJoin((prev) => [...prev, newUser]);

      // Set timeout untuk menghilangkan notifikasi setelah 5 detik
      const timeout = setTimeout(() => {
        setUserJoin((prev) =>
          prev.map((user) =>
            user.message === data.message ? { ...user, visible: false } : user
          )
        );
      }, 2000);

      timeoutRefs.current.push(timeout);
    });

    socket.on("typing", (data) => {
      if (data.sender !== userName) {
        setTypingUser(data.sender);
        setIsTyping(true);
        setTimeout(() => {
          setIsTyping(false);
          setTypingUser(null);
        }, 1500); // hilangkan setelah 1.5 detik
      }
    });

    socket.on("stop_typing", (data) => {
      if (data.sender !== userName) {
        setIsTyping(false);
        setTypingUser(null);
      }
    });

    return () => {
      socket.off("joined_room");
      socket.off("user_joined");
      socket.off("new_message");
      socket.off("typing");
      socket.off("stop_typing");
    };
  }, [socket]);

  // Fungsi placeholder untuk bergabung ke room (akan diimplementasikan di langkah selanjutnya)
  const handleJoinRoom = (e: FormEvent) => {
    e.preventDefault();
    console.log("Fungsi handleJoinRoom dipanggil (placeholder)");
    // Logika gabung room akan ditambahkan di Langkah 7
    if (inputName && inputRoom && socket) {
      console.log("Jalan");
      socket.emit("join_room", { name: inputName, room: inputRoom });

      // Reset input setelah bergabung
    }
  };

  // Fungsi placeholder untuk mengirim pesan (akan diimplementasikan di langkah selanjutnya)
  const handleSendMessage = (e: FormEvent) => {
    e.preventDefault();
    if (inputMessage && socket && userName) {
      const messageData = {
        room: grup,
        sender: userName,
        message: inputMessage,
      };

      socket.emit("chat_message", messageData);
      setInputMessage(""); // Reset input pesan setelah mengirim
    }
  };

  const handleInputMessageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputMessage(e.target.value);
    if (socket && userName) {
      if (e.target.value.trim() !== "") {
        socket.emit("typing", { room: grup, sender: userName });
      } else {
        socket.emit("stop_typing", { room: grup, sender: userName });
      }
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100 font-inter">
      {/* Notifikasi Pengguna Bergabung (akan aktif di Langkah 8) */}
      {userJoin
        .filter((user) => user.visible)
        .map((user, index) => (
          <div
            key={index}
            className="fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg animate-fade-in-out z-50"
            style={{ animationDuration: "0.5s" }}
          >
            {user.message}
          </div>
        ))}
      {userJoin
        .filter((user) => user.visible)
        .map((user, index) => (
          <div
            key={index}
            className="fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg animate-fade-in-out z-50"
            style={{ animationDuration: "5s" }}
          >
            {user.message}
          </div>
        ))}

      {/* Header Aplikasi */}
      <header className="bg-blue-600 text-white p-4 shadow-md rounded-b-lg">
        <h1 className="text-3xl font-bold text-center">
          Aplikasi Chat WebSocket
        </h1>
        <p className="text-center text-sm mt-1">
          Status Koneksi: {isConnected ? "Terhubung" : "Terputus"}
        </p>
      </header>

      <main className="flex-1 flex flex-col p-4 overflow-hidden">
        {/* Formulir Bergabung ke Room */}
        {!userName && (
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-md mx-auto mb-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Bergabung ke Sesi Chat
            </h2>
            <form onSubmit={handleJoinRoom} className="flex flex-col space-y-4">
              <input
                type="text"
                placeholder="Nama Pengguna"
                value={inputName}
                onChange={(e) => setInputName(e.target.value)}
                className="p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                required
              />
              <input
                type="text"
                placeholder="Nama Ruangan"
                value={inputRoom}
                onChange={(e) => setInputRoom(e.target.value)}
                className="p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                required
              />
              <button
                type="submit"
                className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-md shadow-md transition duration-300 ease-in-out"
                disabled={!isConnected}
              >
                {isConnected ? "Gabung Chat" : "Menunggu Koneksi..."}
              </button>
            </form>
          </div>
        )}

        {/* Area Tampilan Chat */}
        {userName && (
          <div className="flex flex-col flex-1 bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="p-4 bg-gray-200 border-b border-gray-300">
              <h3 className="text-xl font-semibold text-gray-800">
                Ruangan: {grup}{" "}
              </h3>
              <p className="text-sm text-gray-600">
                Anda Teridentifikasi Sebagai: {userName}
              </p>
            </div>
            <div className="flex-1 p-4 overflow-y-auto custom-scrollbar">
              {messages.length === 0 ? (
                <p className="text-center text-gray-500 italic">
                  Belum ada pesan. Mulai percakapan.
                </p>
              ) : (
                messages.map((msg, index) => (
                  <div
                    key={index}
                    className={`mb-3 p-3 rounded-lg shadow-sm max-w-[80%] ${
                      msg.sender === userName
                        ? "bg-blue-100 ml-auto text-right"
                        : "bg-gray-100 mr-auto text-left"
                    }`}
                  >
                    <p className="font-semibold text-blue-700">
                      {msg.sender === userName ? "Anda" : msg.sender}
                    </p>
                    <p className="text-gray-800 break-words">{msg.message}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(msg.timeStamp).toLocaleTimeString()}
                    </p>
                  </div>
                ))
              )}
              {isTyping && typingUser && (
                <p className="text-sm text-gray-500 italic mb-2">
                  {typingUser} sedang mengetik...
                </p>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Formulir Input Pesan */}
            <form
              onSubmit={handleSendMessage}
              className="p-4 border-t border-gray-300 bg-gray-50 flex space-x-3"
            >
              <input
                type="text"
                placeholder="Ketik pesan Anda..."
                value={inputMessage}
                onChange={handleInputMessageChange}
                className="flex-1 p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                disabled={!isConnected || !userName}
                required
              />
              <button
                type="submit"
                className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-5 rounded-md shadow-md transition duration-300 ease-in-out"
                disabled={!isConnected || !userName || !inputMessage.trim()}
              >
                Kirim
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
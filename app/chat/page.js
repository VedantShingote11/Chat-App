"use client"
import React from 'react'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { socket } from '@/lib/socket'
import Link from 'next/link'
import { useRef } from 'react'

const chat = () => {

    const router = useRouter();
    const [currUser, setCurrUser] = useState({ username: "", id: "" })
    const [messages, setMessages] = useState([])
    const [newMessage, setNewMessage] = useState("")
    const [chatGroups, setChatGroups] = useState([])
    const [activeChat, setActiveChat] = useState({
        _id: "",
        isGroupChat: false,
        chatName: ""
    })

    const [isConnected, setIsConnected] = useState(false);
    const [transport, setTransport] = useState("N/A");

    useEffect(() => {

        if (socket.connected) {
            onConnect();
        }

        function onConnect() {
            setIsConnected(true);
            setTransport(socket.io.engine.transport.name);

            socket.io.engine.on("upgrade", (transport) => {
                setTransport(transport.name);
            });
        }

        function onDisconnect() {
            setIsConnected(false);
            setTransport("N/A");
        }

        socket.on("connect", onConnect);
        socket.on("disconnect", onDisconnect);

        return () => {
            socket.off("connect", onConnect);
            socket.off("disconnect", onDisconnect);
        };

    }, []);

    useEffect(() => {
        socket.on("receiveMessage", (message) => {
            setMessages((prevMessages) => [...prevMessages, message]);
        });

        return () => {
            socket.off("receiveMessage");
        };
    }, []);

    useEffect(() => {
        getChat();
        getCurrUser();
    }, []);

    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleChange = (e) => {
        setNewMessage(e.target.value);
    }
    
    const onSend = async (e) => {
        e.preventDefault();
        try {
            if (!activeChat) {
                toast.error("No chat selected");
                return;
            }

            const message = {
                senderId: currUser.id,
                content: newMessage,
                chatId: activeChat._id,
                receivers: activeChat.receivers
            };

            const res = await fetch('/api/message', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(message),
            });

            if (!res.ok) {
                throw new Error('Failed to save message to the database');
            }

            // Emit the message via Socket.IO
            socket.emit('sendMessage', message);

            setNewMessage("");
        } catch (error) {
            console.log("Error sending message", error);
        }
    };

    const getCurrUser = async () => {
        try {
            const req = await fetch('/api/getUser', {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
            })

            const data = await req.json();

            setCurrUser({
                username: data.user.username,
                id: data.user._id
            })

        }
        catch (error) {
            console.log("Cant get user")
        }
    }

    const getMessages = async (item) => {

        try {
            const chatId = item._id;

            setActiveChat({
                _id: chatId,
                isGroupChat: item.isGroupChat,
                chatName: (currUser.id === item.users[0]._id ? item.users[1].username : item.users[0].username)
            });

            const req = await fetch(`/api/message?chatId=${chatId}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
            });

            const data = await req.json();
            console.log(data)
            setMessages(data?.messages || []);

        } catch (error) {
            console.log("Error getting messages", error);
        }
    }
    const getChat = async () => {

        try {

            const req = await fetch('/api/chat', {
                method: "GET",
                headers: {
                    'Content-Type': 'application/json',
                },
            })
            const list = await req.json();
            console.log(list)
            setChatGroups(list.chats)

        } catch (error) {
            console.log("error while getting users", error)
        }
    }
    const logout = async () => {
        try {

            const req = await fetch('/api/users/logout', {
                method: "GET",
                headers: {
                    'Content-Type': 'application/json',
                },
            })

            socket.disconnect(); // close socket connection
            toast.success("Logout successful")
            router.push('/login')

        } catch (error) {
            toast.error(error.message)
        }
    }

    return (
        <div className="flex h-[95vh]">
            {/* Sidebar */}
            <div className=" flex flex-col gap-6 h-full w-12 p-2 border border-gray-600">
                <button className="cursor-pointer text-gray-500 hover:text-gray-700">
                    📩
                </button>
                <button className="cursor-pointer text-gray-500 hover:text-gray-700">
                    👤
                </button>
                <button className="cursor-pointer" onClick={() => { logout() }}>LogOut</button>
            </div>
            <div className="w-1/4 bg-gray-100 border-r">
                <div className="p-4 border-b flex justify-between items-center">
                    <h2 className="text-lg font-semibold">Conversations</h2>
                    <Link href={'createChat'}>
                        <button className="cursor-pointer text-gray-500 hover:text-gray-700">
                            ➕
                        </button>
                    </Link>
                </div>
                <div className="p-2">
                    {chatGroups.length != 0 && chatGroups.map((item, index) => (
                        <div key={index} onClick={() => getMessages(item)} className="flex items-center gap-2 p-2 hover:bg-gray-200 rounded cursor-pointer">
                            <div className="w-10 h-10 bg-purple-500 text-white rounded-full flex items-center justify-center">
                                {item.isGroupChat ? item.chatName.charAt(0).toUpperCase() : (currUser.id === item.users[0]._id ? item.users[1].username.charAt(0).toUpperCase() : item.users[0].username.charAt(0).toUpperCase())}
                            </div>
                            <div>
                                <p className="font-semibold">{item.isGroupChat ? item.chatName : (currUser.id === item.users[0]._id ? item.users[1].username : item.users[0].username)}</p>
                                <p className="text-sm text-gray-500">Start the conversation!</p>
                            </div>
                        </div>
                    ))}
                    {chatGroups.length == 0 &&
                        <div>
                            Add members
                        </div>}
                </div>
            </div>

            {/* Chat Window */}
            <div className="flex-1 flex flex-col">
                <div className="p-4 border-b flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-purple-500 text-white rounded-full flex items-center justify-center">
                            {activeChat.chatName.charAt(0).toUpperCase()}
                        </div>
                        <p className="font-semibold">{activeChat.chatName}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <button className="cursor-pointer text-gray-500 hover:text-gray-700">📞</button>
                        <button className="cursor-pointer text-gray-500 hover:text-gray-700">🎥</button>
                        <button className="cursor-pointer text-gray-500 hover:text-gray-700">⚙️</button>
                    </div>
                </div>
                <div className="flex-1 bg-white p-4 overflow-y-auto">
                    {messages?.length !== 0 ? messages.map((item, index) => (
                        <div
                            key={index}
                            className={`flex flex-col mb-3 ${item.senderId === currUser.id ? 'items-end' : 'items-start'}`}
                        >
                            <div className="text-xs text-gray-500 mb-1">
                                {item.senderId === currUser.id ? "You" : item.sender}
                            </div>
                            <div
                                className={`max-w-[70%] px-4 py-2 rounded-lg ${item.senderId === currUser.id
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-gray-200 text-black'
                                    }`}
                            >
                                {item.content}
                            </div>
                        </div>
                    )) : (
                        <div>No chat available</div>
                    )}
                    <div ref={messagesEndRef}></div>
                </div>

                <div className="p-4 border-t flex items-center gap-2">
                    <input
                        onChange={handleChange}
                        value={newMessage}
                        name='newMessage'
                        type="text"
                        placeholder="Type a message..."
                        className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                    <button onClick={onSend} className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                        ➤
                    </button>
                </div>
            </div>
        </div>
    )
}

export default chat
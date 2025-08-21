'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiArrowLeft, FiSearch, FiUser, FiUsers } from 'react-icons/fi';

export default function CreateChatPage() {
    const router = useRouter();
    const [chatName, setChatName] = useState('');
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [users, setUsers] = useState([])

    const filteredUsers = users.filter(user =>
        user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (selectedUsers.length === 0) {
            setError('Please select at least one user');
            return;
        }
        if (selectedUsers.length > 1 && !chatName.trim()) {
            setError('Please enter a chat name for group chat');
            return;
        }

        const isGroupChat = selectedUsers.length > 1;

        const newChat = {
            chatName: isGroupChat ? chatName : undefined,
            isGroupChat,
            users: selectedUsers,
        };

        const req = await fetch('/api/chat', {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(newChat)
        })

        const res = await req.json();
        console.log(res)


        router.push('/chat');
    };

    const handleUserSelect = (userId) => {
        setSelectedUsers(prev =>
            prev.includes(userId)
                ? prev.filter(id => id !== userId)
                : [...prev, userId]
        );
    };

    useEffect(() => {
        const getUser = async () => {
            try {
                const req = await fetch('/api/getUsers');
                const data = await req.json();

                if (data.success) {
                    setUsers(data.users);
                }
            } catch (error) {
                console.log("Error while getting users", error);
            }
        }
        getUser();
    }, []);



    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b">
                <div className="max-w-4xl mx-auto px-4 py-4">
                    <div className="flex items-center">
                        <button
                            onClick={() => router.back()}
                            className="p-2 hover:bg-gray-100 rounded-full mr-4 transition-colors"
                        >
                            <FiArrowLeft className="w-5 h-5 text-gray-600" />
                        </button>
                        <h1 className="text-xl font-semibold text-gray-800">Create New Chat</h1>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 py-6">
                <div className="bg-white rounded-xl shadow-sm">
                    {/* Selected Users Preview */}
                    {selectedUsers.length > 0 && (
                        <div className="p-4 border-b">
                            <div className="flex items-center space-x-2">
                                {selectedUsers.length > 1 ? (
                                    <FiUsers className="w-5 h-5 text-blue-500" />
                                ) : (
                                    <FiUser className="w-5 h-5 text-blue-500" />
                                )}
                                <span className="text-sm font-medium text-gray-700">
                                    {selectedUsers.length} {selectedUsers.length === 1 ? 'user' : 'users'} selected
                                </span>
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="p-4">
                        {/* Group Chat Name Input */}
                        {selectedUsers.length > 1 && (
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Group Chat Name
                                </label>
                                <input
                                    type="text"
                                    value={chatName}
                                    onChange={(e) => setChatName(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    placeholder="Enter group chat name"
                                />
                            </div>
                        )}

                        {/* Search Users */}
                        <div className="mb-6">
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FiSearch className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    placeholder="Search users..."
                                />
                            </div>
                        </div>

                        {/* Users List */}
                        <div className="space-y-2 max-h-[400px] overflow-y-auto">
                            {filteredUsers.map((user) => (
                                <div
                                    key={user._id}
                                    className={`flex items-center p-3 rounded-lg cursor-pointer transition-all ${selectedUsers.includes(user._id)
                                        ? 'bg-blue-50 border border-blue-200'
                                        : 'hover:bg-gray-50 border border-gray-200'
                                        }`}
                                    onClick={() => handleUserSelect(user._id)}
                                >
                                    <div className="flex-shrink-0">
                                        {/* Add default avatar handling */}
                                        <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                                            {user.username[0].toUpperCase()}
                                        </div>
                                    </div>
                                    <div className="ml-3 flex-grow">
                                        {/* Use username instead of name */}
                                        <p className="text-sm font-medium text-gray-900">{user.username}</p>
                                        <p className="text-sm text-gray-500">{user.email}</p>
                                    </div>
                                    <div className="flex-shrink-0">
                                        <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${selectedUsers.includes(user._id)
                                            ? 'border-blue-500 bg-blue-500'
                                            : 'border-gray-300'
                                            }`}>
                                            {selectedUsers.includes(user._id) && (
                                                <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                    <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                                                </svg>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {error && (
                            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-sm text-red-600">{error}</p>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="mt-6 w-full bg-blue-500 text-white py-2.5 rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all"
                        >
                            {selectedUsers.length > 1 ? 'Create Group Chat' : 'Start Chat'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
} 
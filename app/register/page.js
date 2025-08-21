"use client"
import React from 'react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const register = () => {
    const router = useRouter();
    const [user, setUser] = useState({
        username: "",
        email: "",
        password: ""
    })
    const [loading, setLoading] = useState(false)

    const handleChange = (e) => {
        setUser({ ...user, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        setLoading(true)
        try {
            const res = await fetch('/api/users/signUp', {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(user),
            })

            const response = await res.json();

            console.log(response)

            router.push('/login')
        }
        catch (error) {
            console.log("Error occur :", error)
        }
        finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex justify-center items-center h-full bg-gray-100">
            <div className="bg-white p-6 rounded-lg shadow-md w-96">
                <h2 className="text-2xl font-bold mb-4 text-center">{loading ? "Processing" : "Sign Up"}</h2>
                <form action={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-gray-700">Username</label>
                        <input
                            name='username'
                            value={user.username}
                            onChange={handleChange}
                            type="text"
                            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700">Email</label>
                        <input
                            name='email'
                            value={user.email}
                            onChange={handleChange}
                            type="email"
                            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700">Password</label>
                        <input
                            name='password'
                            value={user.password}
                            onChange={handleChange}
                            type="password"
                            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>

                    <button type="submit" className="w-full bg-green-500 text-white p-2 rounded-md hover:bg-green-600">Sign Up</button>
                </form>
            </div>
        </div>
    )
}

export default register
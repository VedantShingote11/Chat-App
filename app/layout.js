import { Inter } from 'next/font/google';
import './globals.css';


export const metadata = {
  title: 'Chat App',
  description: 'Real-time chat application with Next.js, MongoDB, and Socket.IO',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="h-full">{children}</body>
    </html>
  );
}

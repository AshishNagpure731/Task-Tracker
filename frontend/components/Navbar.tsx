'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { isAuthenticated, removeToken } from '../utils/auth';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const router = useRouter();
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    setIsAuth(isAuthenticated());
  }, []);

  const handleLogout = () => {
    removeToken();
    setIsAuth(false);
    router.push('/login');
  };

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold">
          Task Tracker
        </Link>

        <div className="flex gap-4">
          {isAuth ? (
            <>
              <Link
                href="/dashboard"
                className="px-4 py-2 hover:bg-blue-700 rounded"
              >
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 rounded"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 hover:bg-blue-700 rounded"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="px-4 py-2 bg-green-500 hover:bg-green-600 rounded"
              >
                Signup
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
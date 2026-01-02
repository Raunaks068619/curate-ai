'use client';

import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import ReelTestForm from '@/components/ReelTestForm';

export default function Dashboard() {
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/');
        }
    }, [status, router]);

    if (status === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-pink-600">
                <div className="text-white text-2xl">Loading...</div>
            </div>
        );
    }

    if (!session) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-600 to-pink-600 py-12 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-4xl font-bold text-gray-800 mb-2">
                                InstaShop-Bot Dashboard
                            </h1>
                            <p className="text-gray-600">
                                Welcome back, <span className="font-semibold">{session.user.username || session.user.name}</span>!
                            </p>
                        </div>
                        <button
                            onClick={() => signOut()}
                            className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
                        >
                            Sign Out
                        </button>
                    </div>
                </div>

                {/* User Info Card */}
                <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Your Instagram Info</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-gradient-to-r from-purple-100 to-pink-100 p-4 rounded-lg">
                            <p className="text-sm text-gray-600 mb-1">Username</p>
                            <p className="text-lg font-semibold text-gray-800">
                                @{session.user.username || session.user.name}
                            </p>
                        </div>
                        <div className="bg-gradient-to-r from-purple-100 to-pink-100 p-4 rounded-lg">
                            <p className="text-sm text-gray-600 mb-1">Instagram ID</p>
                            <p className="text-lg font-semibold text-gray-800">
                                {session.user.instagramId || 'N/A'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Reel Test Form */}
                <ReelTestForm />

                {/* Instructions Card */}
                <div className="bg-white rounded-2xl shadow-2xl p-8 mt-8">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">How It Works</h2>
                    <ol className="list-decimal list-inside space-y-3 text-gray-700">
                        <li>Users share Instagram Reels to your bot via DM</li>
                        <li>The webhook receives the shared reel and extracts the Reel ID</li>
                        <li>System looks up the reel in the database to find matching products</li>
                        <li>Bot responds with product links (carousel - coming soon)</li>
                    </ol>

                    <div className="mt-6 p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
                        <p className="text-sm text-blue-800">
                            <strong>💡 Tip:</strong> Use the form above to test the database by adding reel-to-product mappings manually.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

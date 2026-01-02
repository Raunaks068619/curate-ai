'use client';

import { useState } from 'react';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function ReelTestForm() {
    const [reelId, setReelId] = useState('');
    const [carouselPayload, setCarouselPayload] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Example payload to help users
    const examplePayload = {
        template_type: 'generic',
        elements: [
            {
                title: 'Product 1',
                image_url: 'https://example.com/product1.jpg',
                subtitle: '$49.99',
                default_action: {
                    type: 'web_url',
                    url: 'https://example.com/product1',
                },
                buttons: [
                    {
                        type: 'web_url',
                        url: 'https://example.com/product1',
                        title: 'View Product',
                    },
                ],
            },
        ],
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            // Validate JSON
            let parsedPayload;
            try {
                parsedPayload = JSON.parse(carouselPayload);
            } catch (error) {
                throw new Error('Invalid JSON format. Please check your payload.');
            }

            // Insert into Supabase
            const { data, error } = await supabase
                .from('reel_product_map')
                .insert([
                    {
                        instagram_reel_id: reelId,
                        carousel_payload: parsedPayload,
                    },
                ])
                .select();

            if (error) {
                if (error.code === '23505') {
                    throw new Error('This Reel ID already exists in the database.');
                }
                throw error;
            }

            setMessage({
                type: 'success',
                text: `Successfully added mapping for Reel ID: ${reelId}`,
            });

            // Reset form
            setReelId('');
            setCarouselPayload('');
        } catch (error) {
            setMessage({
                type: 'error',
                text: error.message || 'Failed to add mapping. Please try again.',
            });
        } finally {
            setLoading(false);
        }
    };

    const loadExample = () => {
        setCarouselPayload(JSON.stringify(examplePayload, null, 2));
    };

    return (
        <div className="bg-white rounded-2xl shadow-2xl p-8">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Test Reel Mapping</h2>
                <button
                    type="button"
                    onClick={loadExample}
                    className="text-sm bg-purple-100 hover:bg-purple-200 text-purple-700 px-4 py-2 rounded-lg transition-colors"
                >
                    Load Example
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Reel ID Input */}
                <div>
                    <label htmlFor="reelId" className="block text-sm font-semibold text-gray-700 mb-2">
                        Instagram Reel ID
                    </label>
                    <input
                        type="text"
                        id="reelId"
                        value={reelId}
                        onChange={(e) => setReelId(e.target.value)}
                        placeholder="e.g., CyQxy1AS123"
                        required
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition-colors"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                        Extract this from a reel URL: instagram.com/reel/<strong>CyQxy1AS123</strong>/
                    </p>
                </div>

                {/* Carousel Payload Input */}
                <div>
                    <label htmlFor="carouselPayload" className="block text-sm font-semibold text-gray-700 mb-2">
                        Carousel Payload (JSON)
                    </label>
                    <textarea
                        id="carouselPayload"
                        value={carouselPayload}
                        onChange={(e) => setCarouselPayload(e.target.value)}
                        placeholder="Paste your Facebook Generic Template JSON here..."
                        required
                        rows={12}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition-colors font-mono text-sm"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                        Must be valid JSON following Facebook's Generic Template format
                    </p>
                </div>

                {/* Message Display */}
                {message.text && (
                    <div
                        className={`p-4 rounded-lg ${message.type === 'success'
                                ? 'bg-green-50 border-l-4 border-green-500 text-green-800'
                                : 'bg-red-50 border-l-4 border-red-500 text-red-800'
                            }`}
                    >
                        {message.text}
                    </div>
                )}

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-4 rounded-lg font-bold text-white text-lg transition-all duration-200 ${loading
                            ? 'bg-gray-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl'
                        }`}
                >
                    {loading ? 'Adding to Database...' : 'Add to Database'}
                </button>
            </form>
        </div>
    );
}

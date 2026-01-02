import NextAuth from 'next-auth';
import InstagramProvider from 'next-auth/providers/instagram';

/**
 * NextAuth Configuration for Instagram Login
 * 
 * Setup Instructions:
 * 1. Create a Meta/Facebook App at developers.facebook.com
 * 2. Add Instagram Basic Display or Instagram Graph API product
 * 3. Configure OAuth redirect URI: {YOUR_DOMAIN}/api/auth/callback/instagram
 * 4. Get your App ID and App Secret
 * 5. Add them to your .env.local file
 */

const authOptions = {
    providers: [
        InstagramProvider({
            clientId: process.env.INSTAGRAM_APP_ID,
            clientSecret: process.env.INSTAGRAM_APP_SECRET,
            authorization: {
                params: {
                    scope: 'user_profile,user_media',
                },
            },
        }),
    ],
    callbacks: {
        async jwt({ token, account, profile }) {
            // Persist the OAuth access_token and user info to the token right after signin
            if (account) {
                token.accessToken = account.access_token;
                token.instagramId = profile.id;
                token.username = profile.username;
            }
            return token;
        },
        async session({ session, token }) {
            // Send properties to the client session
            session.accessToken = token.accessToken;
            session.user.instagramId = token.instagramId;
            session.user.username = token.username;
            return session;
        },
    },
    pages: {
        signIn: '/auth/signin',
        error: '/auth/error',
    },
    secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };

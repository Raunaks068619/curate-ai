const express = require('express');
const axios = require('axios');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize Supabase Client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// Environment Variables
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || 'your_verify_token_here';
const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN;
const INSTAGRAM_API_VERSION = process.env.INSTAGRAM_API_VERSION || 'v18.0';

/**
 * GET /webhook - Webhook Verification Endpoint
 * Meta requires this to verify your webhook endpoint
 */
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  console.log('📥 Webhook verification request received');
  console.log('Mode:', mode);
  console.log('Token:', token);

  // Check if mode and token are provided
  if (mode && token) {
    // Verify the mode and token
    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
      console.log('✅ Webhook verified successfully');
      // Respond with the challenge token from the request
      res.status(200).send(challenge);
    } else {
      console.log('❌ Verification failed: Invalid token or mode');
      // Respond with '403 Forbidden' if verify tokens do not match
      res.sendStatus(403);
    }
  } else {
    console.log('❌ Verification failed: Missing parameters');
    res.sendStatus(400);
  }
});

/**
 * POST /webhook - Main Webhook Listener
 * Handles incoming messages from Instagram
 */
app.post('/webhook', async (req, res) => {
  console.log('📬 Received webhook POST request');
  
  try {
    const body = req.body;

    // Quick response to Meta (required within 20 seconds)
    res.status(200).send('EVENT_RECEIVED');

    // Log the incoming payload
    console.log('📦 Webhook body:', JSON.stringify(body, null, 2));

    // Check if this is a page webhook
    if (body.object === 'instagram') {
      // Process entries
      body.entry?.forEach(async (entry) => {
        // Get the messaging events
        const messagingEvents = entry.messaging || [];

        messagingEvents.forEach(async (event) => {
          const senderId = event.sender.id;
          const recipientId = event.recipient.id;
          const message = event.message;

          console.log(`📨 Message from ${senderId} to ${recipientId}`);

          // Check if message exists and has attachments
          if (message && message.attachments && message.attachments.length > 0) {
            console.log('📎 Message has attachments');

            // Check for Instagram Reel shares
            const reelAttachment = message.attachments.find(
              (attachment) =>
                attachment.type === 'ig_reel' ||
                attachment.type === 'share' ||
                (attachment.payload && attachment.payload.url && attachment.payload.url.includes('/reel/'))
            );

            if (reelAttachment) {
              console.log('🎥 Instagram Reel detected!');
              console.log('Attachment:', JSON.stringify(reelAttachment, null, 2));

              await handleReelShare(senderId, reelAttachment);
            } else {
              console.log('ℹ️  Attachment is not a reel');
            }
          } else if (message && message.text) {
            console.log('💬 Text message received:', message.text);
          }
        });
      });
    }
  } catch (error) {
    console.error('❌ Error processing webhook:', error);
  }
});

/**
 * Handle Instagram Reel Share
 * @param {string} senderId - The Instagram user ID who shared the reel
 * @param {object} attachment - The reel attachment object
 */
async function handleReelShare(senderId, attachment) {
  try {
    // Extract the Reel URL from the attachment
    let reelUrl = null;
    let reelId = null;

    // Try to get URL from different possible locations in the payload
    if (attachment.payload && attachment.payload.url) {
      reelUrl = attachment.payload.url;
    } else if (attachment.url) {
      reelUrl = attachment.url;
    }

    console.log('🔍 Extracted Reel URL:', reelUrl);

    // Extract Reel ID from URL
    if (reelUrl) {
      // Pattern for Instagram reel URLs: instagram.com/reel/[REEL_ID]/
      const reelIdMatch = reelUrl.match(/\/reel\/([A-Za-z0-9_-]+)/);
      if (reelIdMatch && reelIdMatch[1]) {
        reelId = reelIdMatch[1];
        console.log('🆔 Extracted Reel ID:', reelId);
      }
    }

    if (!reelId) {
      console.log('⚠️  Could not extract Reel ID from URL');
      await sendMessage(senderId, 'We received your content, but could not identify the Reel ID.');
      return;
    }

    // Query Supabase for matching product mapping
    const productData = await lookupReelInDatabase(reelId);

    if (productData) {
      console.log('✅ Product mapping found in database');
      // TODO: Send carousel template with product links
      // For MVP, we'll send a simple acknowledgment
      await sendMessage(
        senderId,
        `We received your Reel! Link found: ${reelUrl}\n\nReel ID: ${reelId}\n\nProduct data is available. (Carousel implementation pending)`
      );
    } else {
      console.log('❌ No product mapping found for this Reel');
      await sendMessage(
        senderId,
        `We received your Reel! Link found: ${reelUrl}\n\nReel ID: ${reelId}\n\nNo product mapping found for this reel yet.`
      );
    }
  } catch (error) {
    console.error('❌ Error handling reel share:', error);
    await sendMessage(senderId, 'Sorry, we encountered an error processing your reel.');
  }
}

/**
 * Look up Reel in Supabase Database
 * @param {string} reelId - The Instagram Reel ID
 * @returns {object|null} - The product data or null if not found
 */
async function lookupReelInDatabase(reelId) {
  try {
    const { data, error } = await supabase
      .from('reel_product_map')
      .select('*')
      .eq('instagram_reel_id', reelId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows returned
        console.log('No matching reel found in database');
        return null;
      }
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Error querying database:', error);
    return null;
  }
}

/**
 * Send a text message via Instagram Send API
 * @param {string} recipientId - The Instagram user ID to send the message to
 * @param {string} messageText - The text message to send
 */
async function sendMessage(recipientId, messageText) {
  try {
    const url = `https://graph.facebook.com/${INSTAGRAM_API_VERSION}/me/messages`;

    const payload = {
      recipient: {
        id: recipientId,
      },
      message: {
        text: messageText,
      },
    };

    const response = await axios.post(url, payload, {
      params: {
        access_token: PAGE_ACCESS_TOKEN,
      },
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log('✅ Message sent successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error sending message:', error.response?.data || error.message);
    throw error;
  }
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', service: 'InstaShop-Bot Backend' });
});

// Start server (only if not in Vercel environment)
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`🚀 InstaShop-Bot backend listening on port ${PORT}`);
  });
}

// Export for Vercel
module.exports = app;

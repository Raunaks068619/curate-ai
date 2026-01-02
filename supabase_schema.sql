-- Create the reel_product_map table for storing Instagram Reel to Product mappings

CREATE TABLE IF NOT EXISTS reel_product_map (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    instagram_reel_id TEXT UNIQUE NOT NULL,
    carousel_payload JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create an index on instagram_reel_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_reel_product_map_instagram_reel_id 
ON reel_product_map(instagram_reel_id);

-- Add a comment to the table
COMMENT ON TABLE reel_product_map IS 'Maps Instagram Reel IDs to product carousel payloads for the InstaShop-Bot';

-- Add comments to columns
COMMENT ON COLUMN reel_product_map.id IS 'Unique identifier for each mapping';
COMMENT ON COLUMN reel_product_map.instagram_reel_id IS 'The unique ID extracted from the Instagram reel URL';
COMMENT ON COLUMN reel_product_map.carousel_payload IS 'Facebook Generic Template structure for the product carousel (JSONB format)';
COMMENT ON COLUMN reel_product_map.created_at IS 'Timestamp when the mapping was created';

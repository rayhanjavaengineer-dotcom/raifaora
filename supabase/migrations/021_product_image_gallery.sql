-- Backward-compatible product image gallery.
-- Existing primary image URLs remain in products.image; this column stores additional images only.
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS gallery_images jsonb NOT NULL DEFAULT '[]'::jsonb;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'products_gallery_images_is_array'
      AND conrelid = 'public.products'::regclass
  ) THEN
    ALTER TABLE public.products
      ADD CONSTRAINT products_gallery_images_is_array
      CHECK (jsonb_typeof(gallery_images) = 'array');
  END IF;
END
$$;

COMMENT ON COLUMN public.products.gallery_images IS
  'Additional product image URLs; the legacy products.image column remains the primary image.';

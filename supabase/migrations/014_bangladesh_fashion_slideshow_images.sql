-- Refresh only the men's and women's homepage slides with Bangladesh-based fashion catalogue images.
-- Apply this migration to RAIFAORA STAGING Supabase only.

begin;

update public.homepage_slides
set image_url = 'https://twelvebd.com/cdn/shop/files/MY-PANE-TM24-04F-47220_1.jpg?v=1756710553&width=1445',
    image_alt = 'Men''s Panjabi from a Bangladesh-based fashion collection',
    image_position = 'center',
    updated_at = now()
where slug = 'mens-modern-tradition';

update public.homepage_slides
set image_url = 'https://wlfirxaowdvmwqybesjq.supabase.co/storage/v1/object/public/media/products/2026/sample-classic-nida-abaya-1.webp',
    image_alt = 'Women''s modest abaya from a Bangladesh-based fashion collection',
    image_position = 'center',
    updated_at = now()
where slug = 'womens-modest-style';

commit;

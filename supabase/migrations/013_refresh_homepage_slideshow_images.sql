-- Replace the original homepage carousel photos with new HD editorial images.
-- Apply this migration to the RAIFAORA STAGING Supabase project only.

begin;

update public.homepage_slides
set image_url = 'https://images.unsplash.com/photo-1772567732989-1ddce59230e4?auto=format&fit=max&w=2600&q=85',
    image_alt = 'Modern luxury kitchen with marble countertops and sleek cabinetry',
    image_position = 'center',
    updated_at = now()
where slug = 'kitchen-everyday-ease';

update public.homepage_slides
set image_url = 'https://images.unsplash.com/photo-1793061922581-8d4cd508506a?auto=format&fit=max&w=2600&q=85',
    image_alt = 'Sunlit bedroom with quilted beige bedding and decorative pillows',
    image_position = 'center',
    updated_at = now()
where slug = 'bedroom-better-living';

update public.homepage_slides
set image_url = 'https://images.unsplash.com/photo-1770359993283-a2c2f386584e?auto=format&fit=max&w=2600&q=85',
    image_alt = 'Men traditional blue kurta fashion portrait',
    image_position = 'center',
    updated_at = now()
where slug = 'mens-modern-tradition';

update public.homepage_slides
set image_url = 'https://images.unsplash.com/photo-1773991188360-87e01a338cbc?auto=format&fit=max&w=2600&q=85',
    image_alt = 'Modest fashion portrait with blue dress and orange hijab',
    image_position = 'center',
    updated_at = now()
where slug = 'womens-modest-style';

update public.homepage_slides
set image_url = 'https://images.unsplash.com/photo-1777397660834-67c6d0eabe15?auto=format&fit=max&w=2600&q=85',
    image_alt = 'Neutral baby outfit flat lay with sandals and wooden toy',
    image_position = 'center',
    updated_at = now()
where slug = 'kids-little-essentials';

commit;

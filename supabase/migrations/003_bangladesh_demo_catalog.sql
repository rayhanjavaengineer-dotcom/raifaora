-- RAIFAORA Bangladesh demo catalogue (50 products; 10 per department)
-- Indicative retail reference prices only; not final RAIFAORA selling prices.
-- Product source/origin, exact photos, specs and supplier must be verified before launch.
-- All demo inventory starts at zero; this migration never overwrites stock on conflict.
-- Existing product/order records are preserved.

insert into public.products (id,name,category,price,old_price,image,description,stock,active) values
  ('RAI-BD-001','Baby Cotton Romper Set','Kids & Baby',650,null,'photo-1503919005314-30d93d07d823','Soft cotton romper set for everyday baby wear. Local supplier and Bangladesh origin to be confirmed.',0,true),
  ('RAI-BD-002','Baby Nakshi Kantha Quilt','Kids & Baby',1450,null,'photo-1519689680058-324335c77eba','Traditional-inspired baby quilt concept for a locally sourced nursery collection.',0,true),
  ('RAI-BD-003','Soft Muslin Swaddle Set','Kids & Baby',690,null,'photo-1516627145497-ae6968895b74','Lightweight muslin swaddles; Bangladesh-made supplier to be verified.',0,true),
  ('RAI-BD-004','Cotton Baby Vest – 3 Pack','Kids & Baby',650,null,'photo-1503454537195-1dcabb73ffb9','Everyday cotton baby vest multipack for the local baby essentials range.',0,true),
  ('RAI-BD-005','Baby Hooded Bath Towel','Kids & Baby',800,null,'photo-1519238263530-99bdd11df2ea','Soft hooded towel for bath time; local textile sourcing to be confirmed.',0,true),
  ('RAI-BD-006','Girls'' Cotton Frock','Kids & Baby',950,null,'photo-1516627145497-ae6968895b74','Comfortable cotton frock in a simple everyday silhouette.',0,true),
  ('RAI-BD-007','Kids'' Printed T-Shirt','Kids & Baby',450,null,'photo-1503454537195-1dcabb73ffb9','Printed cotton tee concept for the locally sourced kidswear edit.',0,true),
  ('RAI-BD-008','Boys'' Cotton Pajama Set','Kids & Baby',750,null,'photo-1519238263530-99bdd11df2ea','Breathable two-piece sleepwear set for children.',0,true),
  ('RAI-BD-009','Baby Bedding Set – 5 Piece','Kids & Baby',1380,null,'photo-1519689680058-324335c77eba','Five-piece nursery bedding set; Bangladesh supplier verification pending.',0,true),
  ('RAI-BD-010','Wooden Shape Sorter Toy','Kids & Baby',1250,null,'photo-1503454537195-1dcabb73ffb9','Early-learning wooden shape sorter; local workshop origin to be confirmed.',0,true),
  ('RAI-BD-011','Floral Cotton Three-Piece','Women',3250,null,'photo-1539109136881-3be0616acf4b','Bangladeshi fashion retail reference: printed and embroidered three-piece styles.',0,true),
  ('RAI-BD-012','Olive Grey Embroidered Three-Piece','Women',5500,null,'photo-1483985988355-763728e1935b','Premium embroidered three-piece style inspired by local designer collections.',0,true),
  ('RAI-BD-013','Coral Embroidered Kurti','Women',1650,null,'photo-1551232864-3f0890e580d9','Contemporary kurti concept for a Bangladesh-made womenswear collection.',0,true),
  ('RAI-BD-014','Classic Cotton Saree','Women',2850,null,'photo-1490481651871-ab68de25d43d','Classic handloom-inspired saree concept; local weaving source to be confirmed.',0,true),
  ('RAI-BD-015','Jamdani-Inspired Saree','Women',4800,null,'photo-1539109136881-3be0616acf4b','Premium Jamdani-inspired saree concept from Bangladesh''s handloom tradition.',0,true),
  ('RAI-BD-016','Block-Print Cotton Dupatta','Women',850,1100,'photo-1551232864-3f0890e580d9','Lightweight dupatta concept with locally produced block-print styling.',0,true),
  ('RAI-BD-017','Everyday Canvas Handbag','Women',1250,null,'photo-1590874103328-eac38a683ce7','Everyday bag concept for a locally sourced accessories collection.',0,true),
  ('RAI-BD-018','Nakshi Embroidered Clutch','Women',1450,null,'photo-1483985988355-763728e1935b','Embroidered clutch concept featuring Bengali craft-inspired detailing.',0,true),
  ('RAI-BD-019','Cotton Lounge Set','Women',1850,null,'photo-1490481651871-ab68de25d43d','Comfortable cotton lounge set for everyday wear.',0,true),
  ('RAI-BD-020','Handcrafted Brass Earrings','Women',450,null,'photo-1535632066927-ab7c9ab60908','Lightweight handcrafted accessory concept; artisan source to be confirmed.',0,true),
  ('RAI-BD-021','Classic Cotton Panjabi','Men',2390,null,'photo-1617137968427-85924c800a22','Bangladeshi menswear reference inspired by local cotton Panjabi collections.',0,true),
  ('RAI-BD-022','White Embroidered Panjabi','Men',2955,null,'photo-1516257984-b1b4d707412e','Traditional embroidered Panjabi style from a Bangladesh retail price reference.',0,true),
  ('RAI-BD-023','Printed Casual Panjabi','Men',2490,null,'photo-1617137968427-85924c800a22','Printed Panjabi concept based on current local brand catalogue pricing.',0,true),
  ('RAI-BD-024','Premium Endi Cotton Panjabi','Men',4050,null,'photo-1515886657613-9f3515b0c78f','Premium Endi cotton Panjabi concept for festive and formal occasions.',0,true),
  ('RAI-BD-025','Everyday Cotton Shirt','Men',1650,null,'photo-1618354691373-d851c5c3a990','Smart casual cotton shirt concept for the local menswear edit.',0,true),
  ('RAI-BD-026','Textured Executive Shirt','Men',1625,2050,'photo-1516257984-b1b4d707412e','Textured executive shirt; price reference from a Bangladeshi retail listing.',0,true),
  ('RAI-BD-027','Essential Cotton T-Shirt','Men',650,null,'photo-1618354691373-d851c5c3a990','Everyday cotton tee concept for locally sourced basics.',0,true),
  ('RAI-BD-028','Classic Polo Shirt','Men',890,null,'photo-1515886657613-9f3515b0c78f','Classic polo concept for the Bangladesh-made menswear range.',0,true),
  ('RAI-BD-029','Cotton Pajama','Men',750,null,'photo-1617137968427-85924c800a22','Comfortable cotton pajama for daily wear.',0,true),
  ('RAI-BD-030','Leather Wallet','Men',1250,null,'photo-1516257984-b1b4d707412e','Minimal wallet concept; local leather workshop and origin to be confirmed.',0,true),
  ('RAI-BD-031','RFL Italiano 28-Piece Melamine Dinner Set','Kitchen',2490,null,'photo-1603199506016-b9a594b593c0','RFL Italiano melamine dinnerware; manufacturer listing identifies Bangladesh as country of origin.',0,true),
  ('RAI-BD-032','RFL Italiano 44-Piece Dinner Set','Kitchen',3890,null,'photo-1556911220-e15b29be8c8f','Large-family melamine dinner set from a Bangladesh-origin manufacturer range.',0,true),
  ('RAI-BD-033','Premium Ceramic Table Set','Kitchen',2890,null,'photo-1495521821757-a1efb6729352','Premium ceramic tableware concept; exact local manufacturer to be confirmed.',0,true),
  ('RAI-BD-034','Everyday Tea Cup & Mug Set','Kitchen',950,null,'photo-1556912172-45b7abe8b7e1','Everyday tableware concept for a locally sourced kitchen collection.',0,true),
  ('RAI-BD-035','Kiam 7-Piece Cookware Set','Kitchen',3900,null,'photo-1556911220-bff31c812dba','Kiam cookware reference range in Bangladesh; verify model and current price before launch.',0,true),
  ('RAI-BD-036','Food-Grade Storage Container Set','Kitchen',790,990,'photo-1556911220-e15b29be8c8f','Kitchen storage set concept; local manufacturer and food-grade certification to be verified.',0,true),
  ('RAI-BD-037','RFL Melamine Serving Bowl Set','Kitchen',650,null,'photo-1603199506016-b9a594b593c0','Melamine serving bowl concept from local householdware category.',0,true),
  ('RAI-BD-038','Spice Jar & Rack Set','Kitchen',1250,null,'photo-1556912172-45b7abe8b7e1','Countertop spice organisation set for the modern Bangladeshi kitchen.',0,true),
  ('RAI-BD-039','Bamboo Serving Tray','Kitchen',850,null,'photo-1610701596007-11502861dcfa','Bamboo serving tray concept; local artisan and material source to be verified.',0,true),
  ('RAI-BD-040','Non-Stick Fry Pan','Kitchen',1450,null,'photo-1556911220-bff31c812dba','Everyday cookware concept; Bangladesh-market model and manufacturer to be confirmed.',0,true),
  ('RAI-BD-041','Hometex Pure Cotton Bedsheet','Bedroom',2890,null,'photo-1616486338812-3dadae4b4ace','Hometex Bangladesh cotton bedding reference; current design and price to be reconfirmed.',0,true),
  ('RAI-BD-042','ORTHA Luxury Twill Bedsheet','Bedroom',1299,null,'photo-1618221195710-dd6b41faaea6','ORTHA local home-textile retail reference for king-size twill bedsheets.',0,true),
  ('RAI-BD-043','Premium Cotton Comforter','Bedroom',3190,null,'photo-1615874694520-474822394e73','Premium comforter price reference from a Bangladesh home-textile retailer.',0,true),
  ('RAI-BD-044','Matching Pillow Cover Pair','Bedroom',720,900,'photo-1617104678098-de229db51175','Cotton pillow-cover pair concept based on local home-textile listings.',0,true),
  ('RAI-BD-045','Soft Microfiber Pillow','Bedroom',900,null,'photo-1616594039964-ae9021a400a0','Microfiber pillow price reference from a Bangladesh home-textile retailer.',0,true),
  ('RAI-BD-046','Decorative Cushion Cover','Bedroom',750,null,'photo-1618221195710-dd6b41faaea6','Decorative cushion cover concept for a coordinated bedroom look.',0,true),
  ('RAI-BD-047','Premium Bedroom Curtain','Bedroom',650,null,'photo-1616486338812-3dadae4b4ace','Local curtain range reference; exact fabric and size to be confirmed.',0,true),
  ('RAI-BD-048','Cotton Quilt / Comforter Set','Bedroom',3449,null,'photo-1615874694520-474822394e73','Five-piece comforter set price reference from a Bangladesh retailer.',0,true),
  ('RAI-BD-049','King Size Mosquito Net','Bedroom',1999,null,'photo-1616594039964-ae9021a400a0','King-size mosquito-net combo reference from a Bangladesh bedding retailer.',0,true),
  ('RAI-BD-050','Soft Bath Sheet Towel','Bedroom',1350,null,'photo-1617104678098-de229db51175','Bath-sheet price reference from Hometex Bangladesh.',0,true)
on conflict (id) do update set
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  old_price = excluded.old_price,
  image = excluded.image,
  description = excluded.description;
-- Preserve existing active flags and stock quantities when this migration is re-run.
-- Newly inserted demo rows still start with active=true and stock=0.
-- These rows remain demo-only until replaced with verified supplier inventory.
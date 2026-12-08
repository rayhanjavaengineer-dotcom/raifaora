-- RAIFAORA Bangladesh demo catalogue (30 products)
-- Reference prices observed on Bangladesh retailer listings in Dec 2026.
-- All stock is intentionally 0: demo listings must not accept customer orders
-- until RAIFAORA confirms its own supplier, product photos, selling price and stock.
-- Existing RAI-001..RAI-008 records and historical orders are left unchanged.

insert into public.products (id,name,category,price,old_price,image,description,stock,active) values
  ('RAI-BD-001','Aporajita Jamdani Saree','Handloom & Textiles',2800,null,'photo-1490481651871-ab68de25d43d','Off-white Jamdani with a crimson border, handwoven in Dhaka.',0,true),
  ('RAI-BD-002','Megher Pori Jamdani Saree','Handloom & Textiles',3500,null,'photo-1490481651871-ab68de25d43d','Sky-blue Jamdani with silver buti motifs.',0,true),
  ('RAI-BD-003','Lal Pari Jamdani Saree','Handloom & Textiles',4200,null,'photo-1490481651871-ab68de25d43d','Crimson-red Jamdani with a golden border.',0,true),
  ('RAI-BD-004','Sandhya Tara Jamdani Saree','Handloom & Textiles',4800,null,'photo-1490481651871-ab68de25d43d','Deep-maroon Jamdani with golden zari detailing.',0,true),
  ('RAI-BD-005','Gold Weave Jamdani Saree','Handloom & Textiles',2650,null,'photo-1490481651871-ab68de25d43d','Traditional Jamdani-style saree with gold-toned woven motifs.',0,true),
  ('RAI-BD-006','Two-Tone Jamdani Saree','Handloom & Textiles',2400,null,'photo-1490481651871-ab68de25d43d','Two-tone Jamdani-inspired handloom saree.',0,true),
  ('RAI-BD-007','Everyday Soft Jamdani Saree','Handloom & Textiles',2000,null,'photo-1490481651871-ab68de25d43d','Light everyday Jamdani saree for comfortable wear.',0,true),
  ('RAI-BD-008','Nakshi Kantha','Handloom & Textiles',12000,null,'photo-1584100936595-c0654b55a2e2','Traditional Bengali hand-stitched Nakshi Kantha bed cover.',0,true),
  ('RAI-BD-009','Baby Nakshi Kantha','Handloom & Textiles',600,null,'photo-1584100936595-c0654b55a2e2','Small-format Nakshi Kantha for a baby''s bedding.',0,true),
  ('RAI-BD-010','HeartBloom Canvas Tote Bag','Jute & Bags',250,null,'photo-1590874103328-eac38a683ce7','Reusable canvas tote bag with a floral screen-printed design.',0,true),
  ('RAI-BD-011','Jute Nokshi Tote Bag','Jute & Bags',2000,null,'photo-1590874103328-eac38a683ce7','Decorative tote bag featuring traditional Nakshi-inspired details.',0,true),
  ('RAI-BD-012','Jute Tote Bag','Jute & Bags',800,null,'photo-1590874103328-eac38a683ce7','Everyday tote made with natural jute fibres.',0,true),
  ('RAI-BD-013','Hand Purse Bag','Jute & Bags',350,null,'photo-1590874103328-eac38a683ce7','Compact handcrafted purse for everyday essentials.',0,true),
  ('RAI-BD-014','Purse Bag — Multi Colour','Jute & Bags',250,null,'photo-1590874103328-eac38a683ce7','Colourful handmade purse bag.',0,true),
  ('RAI-BD-015','Jute Screen-Print Laptop Bag','Jute & Bags',850,null,'photo-1590874103328-eac38a683ce7','Jute-fabric laptop bag with a screen-printed finish.',0,true),
  ('RAI-BD-016','Shotoronji Floor Mat','Jute & Bags',2880,null,'photo-1610701596007-11502861dcfa','Traditional woven Shotoronji floor mat.',0,true),
  ('RAI-BD-017','Bamboo Thermal Flask','Home & Handicrafts',1000,null,'photo-1610701596007-11502861dcfa','Bamboo-finished thermal flask for everyday use.',0,true),
  ('RAI-BD-018','Bamboo 3-Piece Dala Set','Home & Handicrafts',1200,null,'photo-1610701596007-11502861dcfa','Three-piece traditional bamboo Dala serving set.',0,true),
  ('RAI-BD-019','Bamboo Egg Beater','Home & Handicrafts',150,null,'photo-1610701596007-11502861dcfa','Simple handmade bamboo kitchen beater.',0,true),
  ('RAI-BD-020','Bamboo Tray — Large','Home & Handicrafts',1000,null,'photo-1610701596007-11502861dcfa','Large bamboo tray for serving and home organisation.',0,true),
  ('RAI-BD-021','Bamboo Rack','Home & Handicrafts',800,null,'photo-1610701596007-11502861dcfa','Compact bamboo rack for home storage.',0,true),
  ('RAI-BD-022','Bamboo Plate Holder','Home & Handicrafts',1500,null,'photo-1610701596007-11502861dcfa','Bamboo plate holder for organised kitchen storage.',0,true),
  ('RAI-BD-023','Premium Bamboo Pen Holder','Home & Handicrafts',700,null,'photo-1610701596007-11502861dcfa','Handcrafted bamboo desk organiser for pens and stationery.',0,true),
  ('RAI-BD-024','Wooden Plate','Home & Handicrafts',800,null,'photo-1610701596007-11502861dcfa','Hand-finished wooden plate for serving or display.',0,true),
  ('RAI-BD-025','Wooden Candle Stand','Home & Handicrafts',400,null,'photo-1610701596007-11502861dcfa','Wooden candle stand for warm home décor.',0,true),
  ('RAI-BD-026','Wooden Pira (Roti Maker)','Home & Handicrafts',500,null,'photo-1610701596007-11502861dcfa','Traditional wooden pira for preparing roti.',0,true),
  ('RAI-BD-027','Handcrafted Tissue Box (HTC)','Home & Handicrafts',500,null,'photo-1590874103328-eac38a683ce7','Handcrafted tissue box cover for a neat living space.',0,true),
  ('RAI-BD-028','Macrame Keychain','Home & Handicrafts',200,null,'photo-1590874103328-eac38a683ce7','Handmade macrame keychain accessory.',0,true),
  ('RAI-BD-029','Crochet Flower Stem','Home & Handicrafts',270,null,'photo-1590874103328-eac38a683ce7','Decorative handmade crochet flower stem.',0,true),
  ('RAI-BD-030','Embroidered Jewellery Box','Home & Handicrafts',600,null,'photo-1590874103328-eac38a683ce7','Small embroidered jewellery box for keepsakes.',0,true)
on conflict (id) do update set
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  old_price = excluded.old_price,
  image = excluded.image,
  description = excluded.description,
  active = true;
-- Note: on conflict, stock is deliberately not overwritten so later verified
-- inventory updates are not reset by re-running this migration.

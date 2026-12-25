-- Sample catalogue so the shop is not empty on day one. Photos are free stock photos from Unsplash.
-- Replace products and photos with your own from the admin panel before you sell.

INSERT INTO categories (slug, name, image_url, sort_order) VALUES
  ('women', 'Women', 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb', 1),
  ('men', 'Men', 'https://images.unsplash.com/photo-1727835523545-70ee992b5763', 2),
  ('kids', 'Kids', 'https://images.unsplash.com/photo-1735416885799-62d9108b30f1', 3),
  ('jewellery-footwear', 'Jewellery and footwear', 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed', 4),
  ('home', 'Home', 'https://images.unsplash.com/photo-1579656381226-5fc0f0100c3b', 5),
  ('fragrance-care', 'Fragrance and care', 'https://images.unsplash.com/photo-1608571423539-e951b9b3871e', 6),
  ('bags-accessories', 'Bags and accessories', 'https://images.unsplash.com/photo-1639597784714-4905e95de813', 7);

INSERT INTO products (slug, name, brand, category_id, moment, description, details, mrp, price, image_url, created_at) VALUES
  ('pink-block-print-kurta-set', 'Pink block print kurta set', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'everyday', 'Straight cotton kurta with floral block prints and matching printed trousers.', 'Fabric: 100% cotton
Set: kurta and trousers
Fit: regular
Care: machine wash cold', 2499, 1499, 'https://images.unsplash.com/photo-1741847639057-b51a25d42892', now() - interval '0 hours'),
  ('bottle-green-silk-saree-with-gold-border', 'Bottle green silk saree with gold border', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'festive', 'Deep green saree with a broad woven gold-tone border and pallu.', 'Fabric: art silk
Length: 5.5 m with 0.8 m blouse piece
Blouse: unstitched
Care: dry clean only', 6999, 4699, 'https://images.unsplash.com/photo-1770838447151-05a876cdee3d', now() - interval '7 hours'),
  ('white-floral-kurta-set-with-lace-hem', 'White floral kurta set with lace hem', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'everyday', 'White cotton kurta with flower motifs, a printed placket and lace at the hem. Comes with matching trousers.', 'Fabric: 100% cotton
Set: kurta and trousers
Fit: straight
Care: machine wash cold', 2799, 1799, 'https://images.unsplash.com/photo-1745313452052-0e4e341f326c', now() - interval '14 hours'),
  ('pink-floral-co-ord-set', 'Pink floral co-ord set', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'travel', 'Relaxed tunic and wide trousers with a large white floral print. Bag is not included.', 'Fabric: viscose
Set: tunic and trousers
Fit: relaxed
Care: hand wash cold', 2999, 1899, 'https://images.unsplash.com/photo-1768033976371-0e4ef195dfa2', now() - interval '21 hours'),
  ('marigold-and-maroon-bridal-lehenga', 'Marigold and maroon bridal lehenga', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'wedding', 'Heavily embroidered marigold lehenga with paisley panels and a maroon dupatta with tassels.', 'Fabric: art silk
Set: lehenga, blouse, dupatta
Work: zari-look and stone
Care: dry clean only', 39999, 28999, 'https://images.unsplash.com/photo-1767955694884-d4bf352c23c2', now() - interval '28 hours'),
  ('maroon-chikankari-style-kurta', 'Maroon chikankari-style kurta', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'festive', 'Sheer-sleeved maroon kurta with white thread embroidery across the front.', 'Fabric: georgette with lining
Set: kurta only
Fit: regular
Care: hand wash cold', 2499, 1599, 'https://images.unsplash.com/photo-1708534246055-d7b149acb731', now() - interval '35 hours'),
  ('yellow-tiered-dress-with-embroidered-yoke', 'Yellow tiered dress with embroidered yoke', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'everyday', 'Long tiered cotton dress with a colourful embroidered yoke and tie neck.', 'Fabric: 100% cotton
Fit: relaxed
Length: ankle
Care: hand wash cold', 2499, 1499, 'https://images.unsplash.com/photo-1760287363878-1a09af715b80', now() - interval '41 hours'),
  ('marigold-silk-saree-with-red-border', 'Marigold silk saree with red border', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'wedding', 'Bright marigold saree with small woven motifs and a red and gold-tone border.', 'Fabric: art silk with zari-look weave
Length: 5.5 m with 0.8 m blouse piece
Blouse: unstitched
Care: dry clean only', 9999, 6999, 'https://images.unsplash.com/photo-1597897569252-9df44c7de0db', now() - interval '46 hours'),
  ('rani-pink-anarkali-suit', 'Rani pink Anarkali suit', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'festive', 'Flared Anarkali suit in rani pink with floral thread work, trousers and a matching dupatta.', 'Fabric: georgette with lining
Set: Anarkali, trousers, dupatta
Fit: full flare
Care: dry clean only', 4999, 3299, 'https://images.unsplash.com/photo-1776436817748-f8e10a7e75b0', now() - interval '50 hours'),
  ('green-garden-print-co-ord-set', 'Green garden print co-ord set', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'travel', 'Satin-finish tunic and wide trousers in a dark green garden print. Bag is not included.', 'Fabric: viscose satin
Set: tunic and trousers
Fit: relaxed
Care: hand wash cold', 3299, 2099, 'https://images.unsplash.com/photo-1767785829347-cc13bd969514', now() - interval '53 hours'),
  ('vermilion-silk-blend-saree', 'Vermilion silk-blend saree', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'festive', 'Light vermilion saree with a gold-tone temple border.', 'Fabric: silk blend
Length: 5.5 m with 0.8 m blouse piece
Blouse: unstitched
Care: dry clean recommended', 4999, 3199, 'https://images.unsplash.com/photo-1614940685083-c5409b57da6e', now() - interval '55 hours'),
  ('lilac-sequin-lehenga-with-ruffle-blouse', 'Lilac sequin lehenga with ruffle blouse', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'wedding', 'Lilac lehenga with sequin panels and a sheer ruffle-sleeved blouse.', 'Fabric: net and organza with lining
Set: lehenga and blouse
Care: dry clean only', 15999, 10999, 'https://images.unsplash.com/photo-1649930055986-ca57250a7fd4', now() - interval '57 hours'),
  ('red-kurta-with-floral-dupatta', 'Red kurta with floral dupatta', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'festive', 'Red cotton kurta with an embroidered front panel and a printed dupatta.', 'Fabric: cotton blend
Set: kurta and dupatta
Fit: straight
Care: machine wash cold', 2299, 1399, 'https://images.unsplash.com/photo-1759840278381-bf7d5e332050', now() - interval '58 hours'),
  ('navy-paisley-shirt-dress', 'Navy paisley shirt dress', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'everyday', 'Pleated navy dress with a band collar and a printed paisley pattern.', 'Fabric: rayon
Fit: fitted bodice, pleated skirt
Care: hand wash cold', 2799, 1699, 'https://images.unsplash.com/photo-1760287364219-160c234ded00', now() - interval '59 hours'),
  ('ikat-print-co-ord-set', 'Ikat print co-ord set', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'travel', 'Button-front tunic and trousers in a coral and turquoise ikat print.', 'Fabric: cotton viscose
Set: tunic and trousers
Fit: relaxed
Care: machine wash cold', 2999, 1799, 'https://images.unsplash.com/photo-1765529374927-052599af9c82', now() - interval '60 hours'),
  ('maroon-velvet-bridal-lehenga', 'Maroon velvet bridal lehenga', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'wedding', 'Maroon bridal lehenga with panelled embroidery and a net dupatta. Jewellery is not included.', 'Fabric: velvet with net dupatta
Set: lehenga, blouse, dupatta
Work: thread, sequin and stone
Care: dry clean only', 44999, 31999, 'https://images.unsplash.com/photo-1759906760638-eeffcb471e53', now() - interval '61 hours'),
  ('red-embroidered-short-kurta', 'Red embroidered short kurta', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'everyday', 'Short red kurta with bright leaf embroidery on wide sleeves.', 'Fabric: cotton silk
Set: kurta only
Fit: regular
Care: hand wash cold', 1599, 949, 'https://images.unsplash.com/photo-1790601118775-41de130c5f95', now() - interval '62 hours'),
  ('kanjivaram-style-silk-saree-in-red-and-orange', 'Kanjivaram-style silk saree in red and orange', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'wedding', 'Art silk saree with woven gold-tone dots and a broad contrast border. Shown with a magenta blouse.', 'Fabric: art silk with zari-look weave
Length: 5.5 m with 0.8 m blouse piece
Blouse: unstitched
Care: dry clean only', 12999, 8999, 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb', now() - interval '63 hours'),
  ('embroidered-bridal-lehenga-set', 'Embroidered bridal lehenga set', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'wedding', 'Panelled lehenga with multicolour thread and sequin work, a teal blouse and two dupattas.', 'Fabric: velvet and art silk
Set: lehenga, blouse, two dupattas
Work: thread, sequin and stone
Care: dry clean only', 34999, 24999, 'https://images.unsplash.com/photo-1746372283841-dbb3838f9935', now() - interval '64 hours'),
  ('white-gota-sharara-set-with-net-dupatta', 'White gota sharara set with net dupatta', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'festive', 'Tiered sharara suit with a short kurta in soft white, finished with a gold-edged net dupatta.', 'Fabric: georgette, net dupatta
Set: kurta, sharara, dupatta
Fit: relaxed
Care: dry clean only', 6499, 4499, 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b', now() - interval '65 hours'),
  ('marigold-lehenga-with-peach-dupatta', 'Marigold lehenga with peach dupatta', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'wedding', 'Flared georgette lehenga with a satin blouse and an embroidered peach net dupatta.', 'Fabric: georgette, satin blouse
Set: lehenga, blouse, dupatta
Fit: high waist, full flare
Care: dry clean only', 9999, 6999, 'https://images.unsplash.com/photo-1574847872646-abff244bbd87', now() - interval '66 hours'),
  ('purple-silk-saree-with-gold-border', 'Purple silk saree with gold border', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'festive', 'Deep purple saree with a wide brocade border and pallu. Pairs well with a velvet blouse.', 'Fabric: art silk
Length: 5.5 m with 0.8 m blouse piece
Blouse: unstitched
Care: dry clean only', 7999, 5499, 'https://images.unsplash.com/photo-1610030469983-98e550d6193c', now() - interval '67 hours'),
  ('navy-jamdani-style-saree', 'Navy Jamdani-style saree', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'festive', 'Lightweight navy saree with woven motifs, a silver-tone border and pink and yellow edging.', 'Fabric: cotton silk
Length: 5.5 m with 0.8 m blouse piece
Blouse: unstitched
Care: dry clean only', 6999, 4799, 'https://images.unsplash.com/photo-1610189012906-4c0aa9b9781e', now() - interval '68 hours'),
  ('teal-cotton-saree-with-yellow-pallu', 'Teal cotton saree with yellow pallu', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'everyday', 'Handloom-style cotton that softens with every wash. Easy to drape for work.', 'Fabric: 100% cotton
Length: 5.5 m with 0.8 m blouse piece
Blouse: unstitched
Care: hand wash cold, dry in shade', 2999, 1999, 'https://images.unsplash.com/photo-1693023656257-87c142566ad3', now() - interval '69 hours'),
  ('charcoal-linen-saree-with-pink-border', 'Charcoal linen saree with pink border', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'everyday', 'Sheer linen-cotton saree in charcoal with a narrow pink border.', 'Fabric: linen cotton blend
Length: 5.5 m with 0.8 m blouse piece
Blouse: unstitched
Care: hand wash cold, dry in shade', 3499, 2299, 'https://images.unsplash.com/photo-1758119461027-44f323ed6b4c', now() - interval '70 hours'),
  ('printed-satin-saree-in-indigo-and-rust', 'Printed satin saree in indigo and rust', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'festive', 'All-over printed saree with a fluid fall and a plain navy border.', 'Fabric: satin georgette
Length: 5.5 m with 0.8 m blouse piece
Blouse: unstitched
Care: dry clean recommended', 2499, 1599, 'https://images.unsplash.com/photo-1692992193981-d3d92fabd9cb', now() - interval '71 hours'),
  ('cream-paisley-saree-with-green-border', 'Cream paisley saree with green border', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'everyday', 'Cream saree with small paisley prints and a patterned green and purple border.', 'Fabric: cotton silk
Length: 5.5 m with 0.8 m blouse piece
Blouse: unstitched
Care: dry clean recommended', 2799, 1799, 'https://images.unsplash.com/photo-1739429942851-9083ee185d3d', now() - interval '72 hours'),
  ('emerald-floor-length-gown', 'Emerald floor-length gown', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'wedding', 'Layered emerald gown with an embroidered bodice and full sleeves.', 'Fabric: organza and satin
Lining: full
Work: thread and bead
Care: dry clean only', 11999, 8499, 'https://images.unsplash.com/photo-1619715613791-89d35b51ff81', now() - interval '73 hours'),
  ('crimson-anarkali-with-dupatta', 'Crimson Anarkali with dupatta', 'Mizaat', (SELECT id FROM categories WHERE slug = 'women'), 'wedding', 'Floor-length crimson Anarkali suit with gold-tone detailing at the neck and sleeves.', 'Fabric: georgette with lining
Set: Anarkali and dupatta
Fit: fitted bodice, full flare
Care: dry clean only', 8999, 5999, 'https://images.unsplash.com/photo-1668371679302-a8ec781e876e', now() - interval '74 hours'),
  ('ivory-embroidered-sherwani-with-stole', 'Ivory embroidered sherwani with stole', 'Mizaat', (SELECT id FROM categories WHERE slug = 'men'), 'wedding', 'Ivory sherwani with tonal thread work from collar to hem, with a matching stole.', 'Fabric: art silk with lining
Set: sherwani and stole
Fit: tailored
Care: dry clean only', 24999, 17999, 'https://images.unsplash.com/photo-1783188223691-8a233ee51cd8', now() - interval '1 hours'),
  ('white-wedding-sherwani-with-red-stole', 'White wedding sherwani with red stole', 'Mizaat', (SELECT id FROM categories WHERE slug = 'men'), 'wedding', 'Fully embroidered white sherwani with a red velvet stole. Turban and necklace are not included.', 'Fabric: art silk with lining
Set: sherwani and stole
Fit: tailored
Care: dry clean only', 27999, 19999, 'https://images.unsplash.com/photo-1760080838961-4208536db385', now() - interval '8 hours'),
  ('navy-achkan-with-white-trousers', 'Navy achkan with white trousers', 'Mizaat', (SELECT id FROM categories WHERE slug = 'men'), 'wedding', 'Band-collar achkan in a linen look with metal buttons and slim white trousers.', 'Fabric: linen blend
Set: achkan and trousers
Fit: tailored
Care: dry clean only', 7999, 5499, 'https://images.unsplash.com/photo-1785613590152-63d713bc94b4', now() - interval '15 hours'),
  ('pista-mirror-work-kurta', 'Pista mirror-work kurta', 'Mizaat', (SELECT id FROM categories WHERE slug = 'men'), 'festive', 'Pale green kurta with allover Lucknowi-style embroidery and small mirrors.', 'Fabric: viscose georgette
Set: kurta only
Fit: regular
Care: dry clean only', 3999, 2799, 'https://images.unsplash.com/photo-1727835523545-70ee992b5763', now() - interval '22 hours'),
  ('pink-sequin-work-kurta', 'Pink sequin-work kurta', 'Mizaat', (SELECT id FROM categories WHERE slug = 'men'), 'festive', 'Soft pink kurta with sequin work in running vines across the front.', 'Fabric: viscose georgette
Set: kurta only
Fit: regular
Care: dry clean only', 3999, 2699, 'https://images.unsplash.com/photo-1727835523550-18478cacefa2', now() - interval '29 hours'),
  ('royal-blue-pathani-suit', 'Royal blue Pathani suit', 'Mizaat', (SELECT id FROM categories WHERE slug = 'men'), 'festive', 'Collared Pathani kurta with tonal embroidery on the placket and matching salwar.', 'Fabric: cotton blend
Set: kurta and salwar
Fit: regular
Care: machine wash cold', 2999, 1999, 'https://images.unsplash.com/photo-1770359993283-a2c2f386584e', now() - interval '36 hours'),
  ('black-kurta-with-textured-waistcoat', 'Black kurta with textured waistcoat', 'Mizaat', (SELECT id FROM categories WHERE slug = 'men'), 'festive', 'All-black set with a self-textured waistcoat for evening functions.', 'Fabric: cotton blend
Set: kurta and waistcoat
Fit: slim
Care: dry clean only', 4999, 3499, 'https://images.unsplash.com/photo-1744551358303-46edae8b374b', now() - interval '42 hours'),
  ('wine-textured-kurta', 'Wine textured kurta', 'Mizaat', (SELECT id FROM categories WHERE slug = 'men'), 'everyday', 'Knee-length kurta in a woven wine texture with a plain placket.', 'Fabric: 100% cotton
Set: kurta only
Fit: regular
Care: machine wash cold', 1999, 1299, 'https://images.unsplash.com/photo-1628250521470-28c1fc54616c', now() - interval '47 hours'),
  ('lemon-cotton-kurta', 'Lemon cotton kurta', 'Mizaat', (SELECT id FROM categories WHERE slug = 'men'), 'everyday', 'Light cotton kurta with a chest pocket and pearl-finish buttons.', 'Fabric: 100% cotton
Set: kurta only
Fit: regular
Care: machine wash cold', 1499, 999, 'https://images.unsplash.com/photo-1701365676249-9d7ab5022dec', now() - interval '51 hours'),
  ('pink-polka-dot-dress', 'Pink polka dot dress', 'Mizaat', (SELECT id FROM categories WHERE slug = 'kids'), 'festive', 'Long-sleeved cotton dress with a rounded collar and gathered yoke.', 'Fabric: 100% cotton
Fastening: back button
Care: machine wash cold', 1799, 1199, 'https://images.unsplash.com/photo-1735416885799-62d9108b30f1', now() - interval '2 hours'),
  ('ivory-lace-party-dress', 'Ivory lace party dress', 'Mizaat', (SELECT id FROM categories WHERE slug = 'kids'), 'wedding', 'Sleeveless party dress with a lace overlay and a lined skirt.', 'Fabric: polyester lace, cotton lining
Fastening: back zip
Care: hand wash cold', 2499, 1699, 'https://images.unsplash.com/photo-1544586947-3e09d1a036f1', now() - interval '9 hours'),
  ('strawberry-print-cotton-dress', 'Strawberry print cotton dress', 'Mizaat', (SELECT id FROM categories WHERE slug = 'kids'), 'everyday', 'Soft jersey dress with flutter sleeves and a red scalloped edge.', 'Fabric: cotton jersey
Fastening: back snap
Care: machine wash cold', 1299, 849, 'https://images.unsplash.com/photo-1572005700111-a96a2cb503c2', now() - interval '16 hours'),
  ('floral-romper-with-lace-trim', 'Floral romper with lace trim', 'Mizaat', (SELECT id FROM categories WHERE slug = 'kids'), 'gifting', 'Blue floral romper with lace at the sleeves and hem.', 'Fabric: cotton jersey
Fastening: snap base
Care: machine wash cold', 1199, 799, 'https://images.unsplash.com/photo-1572005658511-783ef941af3b', now() - interval '23 hours'),
  ('ruffle-top-and-striped-shorts-set', 'Ruffle top and striped shorts set', 'Mizaat', (SELECT id FROM categories WHERE slug = 'kids'), 'everyday', 'Cream ruffle top with striped bloomers. Sandals and toy camera are not included.', 'Fabric: cotton muslin
Set: top and shorts
Care: machine wash cold', 1499, 999, 'https://images.unsplash.com/photo-1777397660834-67c6d0eabe15', now() - interval '30 hours'),
  ('animal-print-bodysuits-set-of-3', 'Animal print bodysuits, set of 3', 'Mizaat', (SELECT id FROM categories WHERE slug = 'kids'), 'gifting', 'Short-sleeved bodysuits in three light prints with an envelope neck.', 'Fabric: 100% cotton
Set: 3 bodysuits
Care: machine wash cold', 1299, 899, 'https://images.unsplash.com/photo-1569974641446-22542de88536', now() - interval '37 hours'),
  ('temple-necklace-and-earring-set', 'Temple necklace and earring set', 'Mizaat', (SELECT id FROM categories WHERE slug = 'jewellery-footwear'), 'wedding', 'Gold-tone temple necklace with ruby-coloured stones and matching earrings.', 'Material: brass alloy, gold-tone plating
Set: necklace and earrings
Care: keep dry, store in the box', 4999, 3299, 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed', now() - interval '3 hours'),
  ('ruby-tone-drop-earrings', 'Ruby-tone drop earrings', 'Mizaat', (SELECT id FROM categories WHERE slug = 'jewellery-footwear'), 'festive', 'Teardrop earrings with deep red stones and a crystal border.', 'Material: alloy, gold-tone plating
Length: 5 cm
Care: keep dry', 1499, 899, 'https://images.unsplash.com/photo-1671642883395-0ab89c3ac890', now() - interval '10 hours'),
  ('sapphire-tone-statement-earrings', 'Sapphire-tone statement earrings', 'Mizaat', (SELECT id FROM categories WHERE slug = 'jewellery-footwear'), 'festive', 'Oval crystal earrings with a blue centre stone.', 'Material: alloy, rhodium-tone plating
Length: 6 cm
Care: keep dry', 1699, 999, 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908', now() - interval '17 hours'),
  ('layered-pendant-necklace', 'Layered pendant necklace', 'Mizaat', (SELECT id FROM categories WHERE slug = 'jewellery-footwear'), 'everyday', 'Two chains with a blue-green crystal and a crescent pendant.', 'Material: alloy, gold-tone plating
Set: two chains
Care: keep dry', 1299, 799, 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f', now() - interval '24 hours'),
  ('halo-ring-in-two-tone-finish', 'Halo ring in two-tone finish', 'Mizaat', (SELECT id FROM categories WHERE slug = 'jewellery-footwear'), 'gifting', 'Split-band ring with a round stone in a rose gold-tone halo.', 'Material: alloy with cubic zirconia
Sizes: Indian ring sizes
Care: keep dry', 1999, 1199, 'https://images.unsplash.com/photo-1605100804763-247f67b3557e', now() - interval '31 hours'),
  ('crystal-vine-bracelet', 'Crystal vine bracelet', 'Mizaat', (SELECT id FROM categories WHERE slug = 'jewellery-footwear'), 'gifting', 'Slim bracelet with crystal-set links and a push clasp.', 'Material: alloy, gold-tone plating
Length: 18 cm
Care: keep dry', 1599, 949, 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a', now() - interval '38 hours'),
  ('teal-velvet-juttis-with-ghungroo', 'Teal velvet juttis with ghungroo', 'Mizaat', (SELECT id FROM categories WHERE slug = 'jewellery-footwear'), 'festive', 'Velvet juttis with a silver-tone ghungroo motif and a small pom-pom.', 'Upper: velvet
Sole: leather-look resin
Insole: cushioned
Care: wipe with a dry cloth', 1999, 1399, 'https://images.unsplash.com/photo-1777980808039-c8be538797f0', now() - interval '43 hours'),
  ('orange-phulkari-juttis', 'Orange phulkari juttis', 'Mizaat', (SELECT id FROM categories WHERE slug = 'jewellery-footwear'), 'festive', 'Hand-embroidered floral juttis on a bright orange base.', 'Upper: embroidered cotton
Sole: leather-look resin
Insole: cushioned
Care: wipe with a dry cloth', 1899, 1299, 'https://images.unsplash.com/photo-1777980723342-3f841e08e45d', now() - interval '48 hours'),
  ('tasselled-cushions-set-of-2', 'Tasselled cushions, set of 2', 'Mizaat', (SELECT id FROM categories WHERE slug = 'home'), 'gifting', 'One navy and one textured ivory cushion with hand-tied tassels.', 'Cover: 100% cotton
Size: 45 x 45 cm and 35 x 55 cm
Set: 2 filled cushions
Care: remove cover, hand wash', 2499, 1699, 'https://images.unsplash.com/photo-1579656381226-5fc0f0100c3b', now() - interval '4 hours'),
  ('brass-akhand-diya', 'Brass akhand diya', 'Mizaat', (SELECT id FROM categories WHERE slug = 'home'), 'gifting', 'Engraved brass diya with a deep bowl that holds oil for several hours.', 'Material: brass
Width: 9 cm
Care: clean with brass polish', 899, 599, 'https://images.unsplash.com/photo-1575989762363-c7ce0137427a', now() - interval '11 hours'),
  ('peacock-samai-lamp', 'Peacock samai lamp', 'Mizaat', (SELECT id FROM categories WHERE slug = 'home'), 'gifting', 'Traditional brass standing lamp topped with a peacock. Comes apart for cleaning.', 'Material: brass
Height: 38 cm
Care: clean with brass polish', 3499, 2499, 'https://images.unsplash.com/photo-1755798320739-ebf99af9cfe6', now() - interval '18 hours'),
  ('engraved-brass-butter-lamp', 'Engraved brass butter lamp', 'Mizaat', (SELECT id FROM categories WHERE slug = 'home'), 'gifting', 'Footed brass lamp with a hand-engraved cup.', 'Material: brass
Height: 14 cm
Care: clean with brass polish', 1799, 1199, 'https://images.unsplash.com/photo-1587561137874-245949d2a2fe', now() - interval '25 hours'),
  ('brass-filter-coffee-set-for-2', 'Brass filter coffee set for 2', 'Mizaat', (SELECT id FROM categories WHERE slug = 'home'), 'gifting', 'Two tumblers and two dabaras for South Indian filter coffee.', 'Material: brass, tin lined
Set: 2 tumblers, 2 dabaras
Volume: 150 ml each
Care: hand wash', 1999, 1399, 'https://images.unsplash.com/photo-1670339367678-2c75387b2151', now() - interval '32 hours'),
  ('stoneware-cups-set-of-5', 'Stoneware cups, set of 5', 'Mizaat', (SELECT id FROM categories WHERE slug = 'home'), 'everyday', 'Reactive-glaze cups in mixed sizes. Each piece varies slightly.', 'Material: stoneware
Set: 5 cups
Care: microwave and dishwasher safe', 2499, 1599, 'https://images.unsplash.com/photo-1610701596007-11502861dcfa', now() - interval '39 hours'),
  ('white-porcelain-mug', 'White porcelain mug', 'Mizaat', (SELECT id FROM categories WHERE slug = 'home'), 'everyday', 'Rounded everyday mug with a comfortable handle.', 'Material: porcelain
Volume: 320 ml
Care: microwave and dishwasher safe', 599, 349, 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?crop=left', now() - interval '44 hours'),
  ('insulated-steel-bottle-500-ml', 'Insulated steel bottle, 500 ml', 'Mizaat', (SELECT id FROM categories WHERE slug = 'home'), 'travel', 'Double-wall bottle with a soft matte finish and a leak-proof cap.', 'Material: stainless steel
Keeps cold: up to 24 hours
Keeps hot: up to 12 hours
Care: hand wash', 1499, 899, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8', now() - interval '49 hours'),
  ('matte-floor-lamp', 'Matte floor lamp', 'Mizaat', (SELECT id FROM categories WHERE slug = 'home'), 'everyday', 'Adjustable floor lamp with a metal shade for reading corners.', 'Material: powder-coated steel
Height: 150 cm
Bulb: E27, not included', 5999, 3999, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c', now() - interval '52 hours'),
  ('ceramic-planter-in-mint', 'Ceramic planter in mint', 'Mizaat', (SELECT id FROM categories WHERE slug = 'home'), 'gifting', 'Glazed ceramic planter for desks and window sills. Plant not included.', 'Material: ceramic
Width: 12 cm
Drainage: no hole', 699, 449, 'https://images.unsplash.com/photo-1485955900006-10f4d324d411', now() - interval '54 hours'),
  ('down-alternative-pillow', 'Down-alternative pillow', 'Mizaat', (SELECT id FROM categories WHERE slug = 'home'), 'everyday', 'Medium-soft pillow with a breathable cotton cover.', 'Cover: 100% cotton
Fill: microfibre
Size: 43 x 69 cm
Care: machine wash gentle', 1799, 1099, 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2', now() - interval '56 hours'),
  ('scented-glass-candle', 'Scented glass candle', 'Mizaat', (SELECT id FROM categories WHERE slug = 'fragrance-care'), 'gifting', 'Vanilla and amber candle in a reusable glass.', 'Wax: soy blend
Burn time: about 40 hours
Weight: 220 g', 1299, 799, 'https://images.unsplash.com/photo-1603006905003-be475563bc59', now() - interval '5 hours'),
  ('body-oil-with-dropper-100-ml', 'Body oil with dropper, 100 ml', 'Mizaat', (SELECT id FROM categories WHERE slug = 'fragrance-care'), 'everyday', 'Light body oil that absorbs quickly after a shower.', 'Volume: 100 ml
Base: sweet almond oil
Use: external use only, patch test first', 1199, 799, 'https://images.unsplash.com/photo-1608571423539-e951b9b3871e', now() - interval '12 hours'),
  ('sandalwood-bath-oil-50-ml', 'Sandalwood bath oil, 50 ml', 'Mizaat', (SELECT id FROM categories WHERE slug = 'fragrance-care'), 'gifting', 'A few drops scent a warm bath with sandalwood.', 'Volume: 50 ml
Use: external use only, patch test first', 999, 649, 'https://images.unsplash.com/photo-1671493234279-57ef0c8f34e6', now() - interval '19 hours'),
  ('aroma-oil-duo-lavender-and-rose', 'Aroma oil duo, lavender and rose', 'Mizaat', (SELECT id FROM categories WHERE slug = 'fragrance-care'), 'gifting', 'Two aroma oils for diffusers.', 'Volume: 2 x 30 ml
Use: for diffusers, do not apply undiluted to skin', 1199, 749, 'https://images.unsplash.com/photo-1671493234884-b1611bcf3e69', now() - interval '26 hours'),
  ('rosehip-face-oil-15-ml', 'Rosehip face oil, 15 ml', 'Mizaat', (SELECT id FROM categories WHERE slug = 'fragrance-care'), 'everyday', 'Lightweight face oil for evening use.', 'Volume: 15 ml
Use: external use only, patch test first', 899, 599, 'https://images.unsplash.com/photo-1605040056130-38d9faad3534', now() - interval '33 hours'),
  ('aluminium-frame-cabin-trolley', 'Aluminium-frame cabin trolley', 'Mizaat', (SELECT id FROM categories WHERE slug = 'bags-accessories'), 'travel', 'Hard-shell cabin case with two latches and four spinner wheels.', 'Size: 55 x 38 x 23 cm
Shell: polycarbonate, aluminium frame
Lock: two number locks
Warranty: 3 years', 12999, 8999, 'https://images.unsplash.com/photo-1673505705680-36437a06ee27', now() - interval '6 hours'),
  ('ivory-luggage-set-of-4', 'Ivory luggage set of 4', 'Mizaat', (SELECT id FROM categories WHERE slug = 'bags-accessories'), 'wedding', 'Large, medium and cabin trolleys with a matching vanity case.', 'Shell: ABS
Set: 3 trolleys, 1 vanity case
Lock: number lock
Warranty: 3 years', 24999, 16999, 'https://images.unsplash.com/photo-1639597784714-4905e95de813', now() - interval '13 hours'),
  ('canvas-day-backpack', 'Canvas day backpack', 'Mizaat', (SELECT id FROM categories WHERE slug = 'bags-accessories'), 'travel', 'Simple canvas backpack with a front pocket and a padded laptop sleeve.', 'Capacity: 20 litres
Fabric: cotton canvas
Fits: up to 14 inch laptop
Warranty: 1 year', 1999, 1299, 'https://images.unsplash.com/photo-1581605405669-fcdf81165afa', now() - interval '20 hours'),
  ('brown-leather-bifold-wallet', 'Brown leather bifold wallet', 'Mizaat', (SELECT id FROM categories WHERE slug = 'bags-accessories'), 'gifting', 'Full-grain leather wallet that darkens with use.', 'Material: leather
Slots: 6 cards, 2 notes
Care: wipe with a dry cloth', 1799, 1199, 'https://images.unsplash.com/photo-1627123424574-724758594e93', now() - interval '27 hours'),
  ('over-ear-wireless-headphones', 'Over-ear wireless headphones', 'Mizaat', (SELECT id FROM categories WHERE slug = 'bags-accessories'), 'travel', 'Cushioned over-ear headphones with a folding frame.', 'Battery: up to 30 hours
Charging: USB-C
Warranty: 1 year', 5999, 3499, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?crop=focalpoint&fp-x=.68&fp-y=.5', now() - interval '34 hours'),
  ('minimal-watch-with-leather-strap', 'Minimal watch with leather strap', 'Mizaat', (SELECT id FROM categories WHERE slug = 'bags-accessories'), 'gifting', 'Slim watch with a white dial and rose gold-tone case.', 'Case: 38 mm
Strap: leather
Movement: quartz
Warranty: 1 year', 3499, 2199, 'https://images.unsplash.com/photo-1524592094714-0f0654e20314', now() - interval '40 hours'),
  ('round-dial-smartwatch-in-white', 'Round-dial smartwatch in white', 'Mizaat', (SELECT id FROM categories WHERE slug = 'bags-accessories'), 'everyday', 'Fitness watch with heart-rate tracking and call alerts.', 'Display: 1.3 inch
Battery: up to 7 days
Water rating: 5 ATM
Warranty: 1 year', 5999, 3299, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30', now() - interval '45 hours');

INSERT INTO product_images (product_id, url, sort_order)
SELECT p.id, i.url, i.sort_order FROM (VALUES
  ('ivory-embroidered-sherwani-with-stole', 'https://images.unsplash.com/photo-1783188223239-d27dbdd0b95a', 0),
  ('teal-velvet-juttis-with-ghungroo', 'https://images.unsplash.com/photo-1777980808042-f0ac6e2c8a5f', 0)
) AS i(slug, url, sort_order) JOIN products p ON p.slug = i.slug;

INSERT INTO product_variants (product_id, label, stock, sort_order)
SELECT p.id, v.label, v.stock, v.sort_order FROM (VALUES
  ('pink-block-print-kurta-set', 'S', 15, 0),
  ('pink-block-print-kurta-set', 'M', 15, 1),
  ('pink-block-print-kurta-set', 'L', 15, 2),
  ('pink-block-print-kurta-set', 'XL', 15, 3),
  ('pink-block-print-kurta-set', 'XXL', 15, 4),
  ('bottle-green-silk-saree-with-gold-border', 'Standard', 40, 0),
  ('white-floral-kurta-set-with-lace-hem', 'S', 15, 0),
  ('white-floral-kurta-set-with-lace-hem', 'M', 15, 1),
  ('white-floral-kurta-set-with-lace-hem', 'L', 15, 2),
  ('white-floral-kurta-set-with-lace-hem', 'XL', 15, 3),
  ('white-floral-kurta-set-with-lace-hem', 'XXL', 15, 4),
  ('pink-floral-co-ord-set', 'S', 15, 0),
  ('pink-floral-co-ord-set', 'M', 15, 1),
  ('pink-floral-co-ord-set', 'L', 15, 2),
  ('pink-floral-co-ord-set', 'XL', 15, 3),
  ('pink-floral-co-ord-set', 'XXL', 15, 4),
  ('marigold-and-maroon-bridal-lehenga', 'S', 15, 0),
  ('marigold-and-maroon-bridal-lehenga', 'M', 15, 1),
  ('marigold-and-maroon-bridal-lehenga', 'L', 15, 2),
  ('marigold-and-maroon-bridal-lehenga', 'XL', 15, 3),
  ('marigold-and-maroon-bridal-lehenga', 'XXL', 15, 4),
  ('maroon-chikankari-style-kurta', 'S', 15, 0),
  ('maroon-chikankari-style-kurta', 'M', 15, 1),
  ('maroon-chikankari-style-kurta', 'L', 15, 2),
  ('maroon-chikankari-style-kurta', 'XL', 15, 3),
  ('maroon-chikankari-style-kurta', 'XXL', 15, 4),
  ('yellow-tiered-dress-with-embroidered-yoke', 'S', 15, 0),
  ('yellow-tiered-dress-with-embroidered-yoke', 'M', 15, 1),
  ('yellow-tiered-dress-with-embroidered-yoke', 'L', 15, 2),
  ('yellow-tiered-dress-with-embroidered-yoke', 'XL', 15, 3),
  ('yellow-tiered-dress-with-embroidered-yoke', 'XXL', 15, 4),
  ('marigold-silk-saree-with-red-border', 'Standard', 40, 0),
  ('rani-pink-anarkali-suit', 'S', 15, 0),
  ('rani-pink-anarkali-suit', 'M', 15, 1),
  ('rani-pink-anarkali-suit', 'L', 15, 2),
  ('rani-pink-anarkali-suit', 'XL', 15, 3),
  ('rani-pink-anarkali-suit', 'XXL', 15, 4),
  ('green-garden-print-co-ord-set', 'S', 15, 0),
  ('green-garden-print-co-ord-set', 'M', 15, 1),
  ('green-garden-print-co-ord-set', 'L', 15, 2),
  ('green-garden-print-co-ord-set', 'XL', 15, 3),
  ('green-garden-print-co-ord-set', 'XXL', 15, 4),
  ('vermilion-silk-blend-saree', 'Standard', 40, 0),
  ('lilac-sequin-lehenga-with-ruffle-blouse', 'S', 15, 0),
  ('lilac-sequin-lehenga-with-ruffle-blouse', 'M', 15, 1),
  ('lilac-sequin-lehenga-with-ruffle-blouse', 'L', 15, 2),
  ('lilac-sequin-lehenga-with-ruffle-blouse', 'XL', 15, 3),
  ('lilac-sequin-lehenga-with-ruffle-blouse', 'XXL', 15, 4),
  ('red-kurta-with-floral-dupatta', 'S', 15, 0),
  ('red-kurta-with-floral-dupatta', 'M', 15, 1),
  ('red-kurta-with-floral-dupatta', 'L', 15, 2),
  ('red-kurta-with-floral-dupatta', 'XL', 15, 3),
  ('red-kurta-with-floral-dupatta', 'XXL', 15, 4),
  ('navy-paisley-shirt-dress', 'S', 15, 0),
  ('navy-paisley-shirt-dress', 'M', 15, 1),
  ('navy-paisley-shirt-dress', 'L', 15, 2),
  ('navy-paisley-shirt-dress', 'XL', 15, 3),
  ('navy-paisley-shirt-dress', 'XXL', 15, 4),
  ('ikat-print-co-ord-set', 'S', 15, 0),
  ('ikat-print-co-ord-set', 'M', 15, 1),
  ('ikat-print-co-ord-set', 'L', 15, 2),
  ('ikat-print-co-ord-set', 'XL', 15, 3),
  ('ikat-print-co-ord-set', 'XXL', 15, 4),
  ('maroon-velvet-bridal-lehenga', 'S', 15, 0),
  ('maroon-velvet-bridal-lehenga', 'M', 15, 1),
  ('maroon-velvet-bridal-lehenga', 'L', 15, 2),
  ('maroon-velvet-bridal-lehenga', 'XL', 15, 3),
  ('maroon-velvet-bridal-lehenga', 'XXL', 15, 4),
  ('red-embroidered-short-kurta', 'S', 15, 0),
  ('red-embroidered-short-kurta', 'M', 15, 1),
  ('red-embroidered-short-kurta', 'L', 15, 2),
  ('red-embroidered-short-kurta', 'XL', 15, 3),
  ('red-embroidered-short-kurta', 'XXL', 15, 4),
  ('kanjivaram-style-silk-saree-in-red-and-orange', 'Standard', 40, 0),
  ('embroidered-bridal-lehenga-set', 'S', 15, 0),
  ('embroidered-bridal-lehenga-set', 'M', 15, 1),
  ('embroidered-bridal-lehenga-set', 'L', 15, 2),
  ('embroidered-bridal-lehenga-set', 'XL', 15, 3),
  ('embroidered-bridal-lehenga-set', 'XXL', 15, 4),
  ('white-gota-sharara-set-with-net-dupatta', 'S', 15, 0),
  ('white-gota-sharara-set-with-net-dupatta', 'M', 15, 1),
  ('white-gota-sharara-set-with-net-dupatta', 'L', 15, 2),
  ('white-gota-sharara-set-with-net-dupatta', 'XL', 15, 3),
  ('white-gota-sharara-set-with-net-dupatta', 'XXL', 15, 4),
  ('marigold-lehenga-with-peach-dupatta', 'S', 15, 0),
  ('marigold-lehenga-with-peach-dupatta', 'M', 15, 1),
  ('marigold-lehenga-with-peach-dupatta', 'L', 15, 2),
  ('marigold-lehenga-with-peach-dupatta', 'XL', 15, 3),
  ('marigold-lehenga-with-peach-dupatta', 'XXL', 15, 4),
  ('purple-silk-saree-with-gold-border', 'Standard', 40, 0),
  ('navy-jamdani-style-saree', 'Standard', 40, 0),
  ('teal-cotton-saree-with-yellow-pallu', 'Standard', 40, 0),
  ('charcoal-linen-saree-with-pink-border', 'Standard', 40, 0),
  ('printed-satin-saree-in-indigo-and-rust', 'Standard', 40, 0),
  ('cream-paisley-saree-with-green-border', 'Standard', 40, 0),
  ('emerald-floor-length-gown', 'S', 15, 0),
  ('emerald-floor-length-gown', 'M', 15, 1),
  ('emerald-floor-length-gown', 'L', 15, 2),
  ('emerald-floor-length-gown', 'XL', 15, 3),
  ('emerald-floor-length-gown', 'XXL', 15, 4),
  ('crimson-anarkali-with-dupatta', 'S', 15, 0),
  ('crimson-anarkali-with-dupatta', 'M', 15, 1),
  ('crimson-anarkali-with-dupatta', 'L', 15, 2),
  ('crimson-anarkali-with-dupatta', 'XL', 15, 3),
  ('crimson-anarkali-with-dupatta', 'XXL', 15, 4),
  ('ivory-embroidered-sherwani-with-stole', 'S', 15, 0),
  ('ivory-embroidered-sherwani-with-stole', 'M', 15, 1),
  ('ivory-embroidered-sherwani-with-stole', 'L', 15, 2),
  ('ivory-embroidered-sherwani-with-stole', 'XL', 15, 3),
  ('ivory-embroidered-sherwani-with-stole', 'XXL', 15, 4),
  ('white-wedding-sherwani-with-red-stole', 'S', 15, 0),
  ('white-wedding-sherwani-with-red-stole', 'M', 15, 1),
  ('white-wedding-sherwani-with-red-stole', 'L', 15, 2),
  ('white-wedding-sherwani-with-red-stole', 'XL', 15, 3),
  ('white-wedding-sherwani-with-red-stole', 'XXL', 15, 4),
  ('navy-achkan-with-white-trousers', 'S', 15, 0),
  ('navy-achkan-with-white-trousers', 'M', 15, 1),
  ('navy-achkan-with-white-trousers', 'L', 15, 2),
  ('navy-achkan-with-white-trousers', 'XL', 15, 3),
  ('navy-achkan-with-white-trousers', 'XXL', 15, 4),
  ('pista-mirror-work-kurta', 'S', 15, 0),
  ('pista-mirror-work-kurta', 'M', 15, 1),
  ('pista-mirror-work-kurta', 'L', 15, 2),
  ('pista-mirror-work-kurta', 'XL', 15, 3),
  ('pista-mirror-work-kurta', 'XXL', 15, 4),
  ('pink-sequin-work-kurta', 'S', 15, 0),
  ('pink-sequin-work-kurta', 'M', 15, 1),
  ('pink-sequin-work-kurta', 'L', 15, 2),
  ('pink-sequin-work-kurta', 'XL', 15, 3),
  ('pink-sequin-work-kurta', 'XXL', 15, 4),
  ('royal-blue-pathani-suit', 'S', 15, 0),
  ('royal-blue-pathani-suit', 'M', 15, 1),
  ('royal-blue-pathani-suit', 'L', 15, 2),
  ('royal-blue-pathani-suit', 'XL', 15, 3),
  ('royal-blue-pathani-suit', 'XXL', 15, 4),
  ('black-kurta-with-textured-waistcoat', 'S', 15, 0),
  ('black-kurta-with-textured-waistcoat', 'M', 15, 1),
  ('black-kurta-with-textured-waistcoat', 'L', 15, 2),
  ('black-kurta-with-textured-waistcoat', 'XL', 15, 3),
  ('black-kurta-with-textured-waistcoat', 'XXL', 15, 4),
  ('wine-textured-kurta', 'S', 15, 0),
  ('wine-textured-kurta', 'M', 15, 1),
  ('wine-textured-kurta', 'L', 15, 2),
  ('wine-textured-kurta', 'XL', 15, 3),
  ('wine-textured-kurta', 'XXL', 15, 4),
  ('lemon-cotton-kurta', 'S', 15, 0),
  ('lemon-cotton-kurta', 'M', 15, 1),
  ('lemon-cotton-kurta', 'L', 15, 2),
  ('lemon-cotton-kurta', 'XL', 15, 3),
  ('lemon-cotton-kurta', 'XXL', 15, 4),
  ('pink-polka-dot-dress', '2-3 yrs', 15, 0),
  ('pink-polka-dot-dress', '4-5 yrs', 15, 1),
  ('pink-polka-dot-dress', '6-7 yrs', 15, 2),
  ('ivory-lace-party-dress', '2-3 yrs', 15, 0),
  ('ivory-lace-party-dress', '4-5 yrs', 15, 1),
  ('ivory-lace-party-dress', '6-7 yrs', 15, 2),
  ('strawberry-print-cotton-dress', '2-3 yrs', 15, 0),
  ('strawberry-print-cotton-dress', '4-5 yrs', 15, 1),
  ('strawberry-print-cotton-dress', '6-7 yrs', 15, 2),
  ('floral-romper-with-lace-trim', '6-12 months', 15, 0),
  ('floral-romper-with-lace-trim', '12-18 months', 15, 1),
  ('floral-romper-with-lace-trim', '18-24 months', 15, 2),
  ('ruffle-top-and-striped-shorts-set', '6-12 months', 15, 0),
  ('ruffle-top-and-striped-shorts-set', '12-18 months', 15, 1),
  ('ruffle-top-and-striped-shorts-set', '18-24 months', 15, 2),
  ('animal-print-bodysuits-set-of-3', '6-12 months', 15, 0),
  ('animal-print-bodysuits-set-of-3', '12-18 months', 15, 1),
  ('animal-print-bodysuits-set-of-3', '18-24 months', 15, 2),
  ('temple-necklace-and-earring-set', 'Standard', 40, 0),
  ('ruby-tone-drop-earrings', 'Standard', 40, 0),
  ('sapphire-tone-statement-earrings', 'Standard', 40, 0),
  ('layered-pendant-necklace', 'Standard', 40, 0),
  ('halo-ring-in-two-tone-finish', '12', 15, 0),
  ('halo-ring-in-two-tone-finish', '14', 15, 1),
  ('halo-ring-in-two-tone-finish', '16', 15, 2),
  ('halo-ring-in-two-tone-finish', '18', 15, 3),
  ('crystal-vine-bracelet', 'Standard', 40, 0),
  ('teal-velvet-juttis-with-ghungroo', 'UK 4', 15, 0),
  ('teal-velvet-juttis-with-ghungroo', 'UK 5', 15, 1),
  ('teal-velvet-juttis-with-ghungroo', 'UK 6', 15, 2),
  ('teal-velvet-juttis-with-ghungroo', 'UK 7', 15, 3),
  ('teal-velvet-juttis-with-ghungroo', 'UK 8', 15, 4),
  ('orange-phulkari-juttis', 'UK 4', 15, 0),
  ('orange-phulkari-juttis', 'UK 5', 15, 1),
  ('orange-phulkari-juttis', 'UK 6', 15, 2),
  ('orange-phulkari-juttis', 'UK 7', 15, 3),
  ('orange-phulkari-juttis', 'UK 8', 15, 4),
  ('tasselled-cushions-set-of-2', 'Standard', 40, 0),
  ('brass-akhand-diya', 'Standard', 40, 0),
  ('peacock-samai-lamp', 'Standard', 40, 0),
  ('engraved-brass-butter-lamp', 'Standard', 40, 0),
  ('brass-filter-coffee-set-for-2', 'Standard', 40, 0),
  ('stoneware-cups-set-of-5', 'Standard', 40, 0),
  ('white-porcelain-mug', 'Standard', 40, 0),
  ('insulated-steel-bottle-500-ml', 'Standard', 40, 0),
  ('matte-floor-lamp', 'Standard', 40, 0),
  ('ceramic-planter-in-mint', 'Standard', 40, 0),
  ('down-alternative-pillow', 'Standard', 40, 0),
  ('scented-glass-candle', 'Standard', 40, 0),
  ('body-oil-with-dropper-100-ml', 'Standard', 40, 0),
  ('sandalwood-bath-oil-50-ml', 'Standard', 40, 0),
  ('aroma-oil-duo-lavender-and-rose', 'Standard', 40, 0),
  ('rosehip-face-oil-15-ml', 'Standard', 40, 0),
  ('aluminium-frame-cabin-trolley', 'Standard', 40, 0),
  ('ivory-luggage-set-of-4', 'Standard', 40, 0),
  ('canvas-day-backpack', 'Standard', 40, 0),
  ('brown-leather-bifold-wallet', 'Standard', 40, 0),
  ('over-ear-wireless-headphones', 'Standard', 40, 0),
  ('minimal-watch-with-leather-strap', 'Standard', 40, 0),
  ('round-dial-smartwatch-in-white', 'Standard', 40, 0)
) AS v(slug, label, stock, sort_order) JOIN products p ON p.slug = v.slug;

INSERT INTO coupons (code, kind, value, min_order, max_discount, show_on_site) VALUES
  ('NAMASTE10', 'PERCENT', 10, 999, 300, TRUE),
  ('SHAADI500', 'FLAT', 500, 4999, NULL, TRUE);

INSERT INTO tours (slug, title, destination, theme, start_city, days, mrp, price, child_price, image_url, summary, inclusions, exclusions) VALUES
  ('munnar-and-alleppey-houseboat', 'Munnar and Alleppey houseboat', 'Kerala', 'backwaters', 'Kochi', 5, 18999, 14999, 8999, 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944', 'Tea estates in Munnar followed by a night on a private-cabin houseboat in Alleppey.', 'Hotel stay on twin sharing
Daily breakfast
All transfers and sightseeing by private vehicle
Trip captain on call
One night on a private-cabin houseboat with all meals', 'Flights and trains
Lunch and dinner unless mentioned
Entry tickets and camera fees
Personal expenses and tips'),
  ('manali-and-solang-snow-break', 'Manali and Solang snow break', 'Himachal Pradesh', 'hills', 'Delhi', 5, 16999, 12499, 7999, 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23', 'Pine forests, snow activities at Solang and a day in the Kullu valley.', 'Hotel stay on twin sharing
Daily breakfast
All transfers and sightseeing by private vehicle
Trip captain on call
Overnight Volvo from Delhi and back', 'Flights and trains
Lunch and dinner unless mentioned
Entry tickets and camera fees
Personal expenses and tips'),
  ('jaipur-jodhpur-and-jaisalmer-forts', 'Jaipur, Jodhpur and Jaisalmer forts', 'Rajasthan', 'heritage', 'Jaipur', 6, 27999, 21999, 13999, 'https://images.unsplash.com/photo-1599661046289-e31897846e41', 'Amber, Mehrangarh and Jaisalmer forts, with one night in a desert camp.', 'Hotel stay on twin sharing
Daily breakfast
All transfers and sightseeing by private vehicle
Trip captain on call
One night in a desert camp with dinner and folk music', 'Flights and trains
Lunch and dinner unless mentioned
Entry tickets and camera fees
Personal expenses and tips'),
  ('goa-long-weekend', 'Goa long weekend', 'Goa', 'beach', 'Pune', 4, 11999, 8499, 5499, 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2', 'North and South Goa over a long weekend, with sleeper bus from Pune.', 'Hotel stay on twin sharing
Daily breakfast
All transfers and sightseeing by private vehicle
Trip captain on call
AC sleeper bus from Pune and back', 'Flights and trains
Lunch and dinner unless mentioned
Entry tickets and camera fees
Personal expenses and tips'),
  ('ladakh-by-road', 'Ladakh by road', 'Ladakh', 'hills', 'Leh', 7, 38999, 32999, 24999, 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2', 'Nubra, Pangong and the high passes, with two easy days to adjust to the altitude.', 'Hotel stay on twin sharing
Daily breakfast
All transfers and sightseeing by private vehicle
Trip captain on call
Inner line permits
Oxygen cylinder in every vehicle', 'Flights and trains
Lunch and dinner unless mentioned
Entry tickets and camera fees
Personal expenses and tips
Medical and evacuation costs'),
  ('varanasi-and-prayagraj-darshan', 'Varanasi and Prayagraj darshan', 'Uttar Pradesh', 'pilgrimage', 'Varanasi', 4, 13999, 10499, 6999, 'https://images.unsplash.com/photo-1571536802807-30451e3955d8', 'Sunrise boat ride, Ganga aarti and a day trip to the Triveni Sangam.', 'Hotel stay on twin sharing
Daily breakfast
All transfers and sightseeing by private vehicle
Trip captain on call
Shared sunrise boat ride
Help for senior citizens at temples', 'Flights and trains
Lunch and dinner unless mentioned
Entry tickets and camera fees
Personal expenses and tips'),
  ('andaman-island-hopping', 'Andaman island hopping', 'Andaman and Nicobar', 'beach', 'Port Blair', 6, 34999, 27999, 18999, 'https://images.unsplash.com/photo-1586359716568-3e1907e4cf9f', 'Port Blair, Havelock and Neil Island, with one snorkelling session.', 'Hotel stay on twin sharing
Daily breakfast
All transfers and sightseeing by private vehicle
Trip captain on call
Ferry tickets between islands
One snorkelling session at Elephant beach', 'Flights and trains
Lunch and dinner unless mentioned
Entry tickets and camera fees
Personal expenses and tips'),
  ('ranthambore-tiger-weekend', 'Ranthambore tiger weekend', 'Rajasthan', 'wildlife', 'Jaipur', 3, 19999, 15999, 10999, 'https://images.unsplash.com/photo-1561731216-c3a4d99437d5', 'Two shared safaris and a visit to Ranthambore Fort.', 'Hotel stay on twin sharing
Daily breakfast
All transfers and sightseeing by private vehicle
Trip captain on call
Two shared canter safaris
Forest entry fees for the safaris', 'Flights and trains
Lunch and dinner unless mentioned
Entry tickets and camera fees
Personal expenses and tips');

INSERT INTO tour_days (tour_id, day_no, title, description)
SELECT t.id, d.day_no, d.title, d.description FROM (VALUES
  ('munnar-and-alleppey-houseboat', 1, 'Kochi to Munnar', 'Pick-up from Kochi airport or station. Stop at Cheeyappara waterfall on the way up.'),
  ('munnar-and-alleppey-houseboat', 2, 'Tea hills', 'Eravikulam National Park, the tea museum and Mattupetty dam.'),
  ('munnar-and-alleppey-houseboat', 3, 'Spice route to Thekkady', 'Drive through cardamom country. Evening Kalaripayattu show.'),
  ('munnar-and-alleppey-houseboat', 4, 'Houseboat in Alleppey', 'Board by noon. Lunch, village walk and dinner on the water.'),
  ('munnar-and-alleppey-houseboat', 5, 'Back to Kochi', 'Breakfast on board, then Fort Kochi and drop-off.'),
  ('manali-and-solang-snow-break', 1, 'Overnight from Delhi', 'Evening Volvo pick-up from Kashmere Gate.'),
  ('manali-and-solang-snow-break', 2, 'Old Manali', 'Hadimba temple, Manu temple and cafe lanes.'),
  ('manali-and-solang-snow-break', 3, 'Solang valley', 'Snow play, zipline and ropeway. Activities are paid on the spot.'),
  ('manali-and-solang-snow-break', 4, 'Kullu and Naggar', 'Naggar castle, a shawl weaver''s workshop and riverside lunch.'),
  ('manali-and-solang-snow-break', 5, 'Return', 'Free morning. Evening Volvo to Delhi.'),
  ('jaipur-jodhpur-and-jaisalmer-forts', 1, 'Arrive in Jaipur', 'Evening at Chokhi Dhani or a walk through Bapu Bazaar.'),
  ('jaipur-jodhpur-and-jaisalmer-forts', 2, 'Jaipur', 'Amber Fort, Jantar Mantar and Hawa Mahal.'),
  ('jaipur-jodhpur-and-jaisalmer-forts', 3, 'To Jodhpur', 'Drive through Ajmer. Sunset over the blue city.'),
  ('jaipur-jodhpur-and-jaisalmer-forts', 4, 'Mehrangarh', 'Mehrangarh Fort, Jaswant Thada and the clock tower market.'),
  ('jaipur-jodhpur-and-jaisalmer-forts', 5, 'Desert camp', 'Camel ride and dinner at Sam sand dunes.'),
  ('jaipur-jodhpur-and-jaisalmer-forts', 6, 'Jaisalmer and home', 'Golden Fort and Patwon ki Haveli, then drop-off at the station.'),
  ('goa-long-weekend', 1, 'Overnight from Pune', 'Friday night pick-up from Swargate and Wakad.'),
  ('goa-long-weekend', 2, 'North Goa', 'Fort Aguada, Calangute and a sunset at Anjuna.'),
  ('goa-long-weekend', 3, 'South Goa', 'Old Goa churches, Palolem beach and a spice farm lunch.'),
  ('goa-long-weekend', 4, 'Return', 'Free morning by the sea. Evening bus to Pune.'),
  ('ladakh-by-road', 1, 'Arrive in Leh', 'Complete rest to adjust to the altitude.'),
  ('ladakh-by-road', 2, 'Leh town', 'Shanti Stupa, Leh palace and the market.'),
  ('ladakh-by-road', 3, 'Sham valley', 'Magnetic Hill, Alchi monastery and the Indus-Zanskar meeting point.'),
  ('ladakh-by-road', 4, 'Nubra valley', 'Over Khardung La to the dunes at Hunder.'),
  ('ladakh-by-road', 5, 'Pangong lake', 'Along the Shyok river to a lakeside camp.'),
  ('ladakh-by-road', 6, 'Back to Leh', 'Over Chang La, with a stop at Thiksey monastery.'),
  ('ladakh-by-road', 7, 'Fly home', 'Airport drop after breakfast.'),
  ('varanasi-and-prayagraj-darshan', 1, 'Arrive in Varanasi', 'Evening Ganga aarti at Dashashwamedh ghat.'),
  ('varanasi-and-prayagraj-darshan', 2, 'Kashi', 'Sunrise boat ride, Kashi Vishwanath darshan and Sarnath.'),
  ('varanasi-and-prayagraj-darshan', 3, 'Prayagraj', 'Day trip to the Triveni Sangam and Anand Bhavan.'),
  ('varanasi-and-prayagraj-darshan', 4, 'Return', 'Morning for silk shopping, then drop-off.'),
  ('andaman-island-hopping', 1, 'Port Blair', 'Cellular Jail and its light and sound show.'),
  ('andaman-island-hopping', 2, 'Havelock', 'Morning ferry. Sunset at Radhanagar beach.'),
  ('andaman-island-hopping', 3, 'Elephant beach', 'Snorkelling over the coral, with gear and guide.'),
  ('andaman-island-hopping', 4, 'Neil island', 'Natural bridge and Laxmanpur beach.'),
  ('andaman-island-hopping', 5, 'Back to Port Blair', 'Ferry back and free time at the market.'),
  ('andaman-island-hopping', 6, 'Fly home', 'Airport drop after breakfast.'),
  ('ranthambore-tiger-weekend', 1, 'To Ranthambore', 'Drive from Jaipur. Evening talk by a naturalist.'),
  ('ranthambore-tiger-weekend', 2, 'Safari day', 'Morning and afternoon safaris in the national park.'),
  ('ranthambore-tiger-weekend', 3, 'Fort and home', 'Ranthambore Fort and Trinetra Ganesh temple, then back to Jaipur.')
) AS d(slug, day_no, title, description) JOIN tours t ON t.slug = d.slug;

-- Departures fall on Saturdays, counted from the day this script runs.
INSERT INTO departures (tour_id, depart_on, seats_total)
SELECT t.id, date_trunc('week', now())::date + 5 + d.days_ahead, 20 FROM (VALUES
  ('munnar-and-alleppey-houseboat', 21),
  ('munnar-and-alleppey-houseboat', 49),
  ('manali-and-solang-snow-break', 14),
  ('manali-and-solang-snow-break', 42),
  ('jaipur-jodhpur-and-jaisalmer-forts', 28),
  ('jaipur-jodhpur-and-jaisalmer-forts', 56),
  ('goa-long-weekend', 7),
  ('goa-long-weekend', 35),
  ('goa-long-weekend', 63),
  ('ladakh-by-road', 154),
  ('ladakh-by-road', 182),
  ('varanasi-and-prayagraj-darshan', 21),
  ('varanasi-and-prayagraj-darshan', 42),
  ('varanasi-and-prayagraj-darshan', 70),
  ('andaman-island-hopping', 35),
  ('andaman-island-hopping', 77),
  ('ranthambore-tiger-weekend', 14),
  ('ranthambore-tiger-weekend', 49)
) AS d(slug, days_ahead) JOIN tours t ON t.slug = d.slug;

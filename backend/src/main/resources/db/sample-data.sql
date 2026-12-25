-- Sample catalogue so the shop is not empty on day one. Replace it from the admin panel.

INSERT INTO categories (slug, name, image_url, sort_order) VALUES
  ('womens-ethnic', 'Women''s ethnic', '/art/kurta-rani.svg', 1),
  ('mens-ethnic', 'Men''s ethnic', '/art/nehru-teal.svg', 2),
  ('kids', 'Kids', '/art/lehenga-coral.svg', 3),
  ('jewellery-juttis', 'Jewellery and juttis', '/art/jhumka.svg', 4),
  ('fragrance', 'Fragrance', '/art/attar.svg', 5),
  ('home-kitchen', 'Home and kitchen', '/art/mugs.svg', 6),
  ('gadgets', 'Gadgets', '/art/earbuds.svg', 7),
  ('travel-gear', 'Travel gear', '/art/trolley.svg', 8);

INSERT INTO products (slug, name, brand, category_id, moment, description, details, mrp, price, image_url, created_at) VALUES
  ('rani-pink-block-print-kurta-set', 'Rani pink block-print kurta set', 'Haatway', (SELECT id FROM categories WHERE slug = 'womens-ethnic'), 'everyday', 'A straight cotton kurta with matching pants and a light dupatta, printed with small booti motifs.', 'Fabric: 100% cotton
Set: kurta, pants and dupatta
Fit: regular, calf length
Care: hand wash cold, dry in shade', 2299, 1499, '/art/kurta-rani.svg', now() - interval '0 hours'),
  ('indigo-flared-anarkali', 'Indigo flared Anarkali', 'Haatway', (SELECT id FROM categories WHERE slug = 'womens-ethnic'), 'wedding', 'A floor-sweeping Anarkali with a gold-tone border that moves well on the dance floor.', 'Fabric: georgette with cotton lining
Set: Anarkali and dupatta
Fit: fitted bodice, full flare
Care: dry clean only', 4999, 3299, '/art/anarkali-indigo.svg', now() - interval '7 hours'),
  ('marigold-peplum-sharara-set', 'Marigold peplum sharara set', 'Haatway', (SELECT id FROM categories WHERE slug = 'womens-ethnic'), 'festive', 'A short peplum top over a wide sharara, in the yellow every haldi needs.', 'Fabric: chinon with cotton lining
Set: peplum top, sharara and dupatta
Fit: relaxed
Care: dry clean only', 4499, 2999, '/art/sharara-marigold.svg', now() - interval '14 hours'),
  ('parrot-green-co-ord-set', 'Parrot green co-ord set', 'Haatway', (SELECT id FROM categories WHERE slug = 'womens-ethnic'), 'everyday', 'A collared shirt and straight pants that work together or apart.', 'Fabric: viscose linen blend
Set: shirt and pants
Fit: relaxed
Care: machine wash gentle', 1999, 1299, '/art/coord-green.svg', now() - interval '21 hours'),
  ('plum-velvet-farshi-suit', 'Plum velvet farshi suit', 'Haatway', (SELECT id FROM categories WHERE slug = 'womens-ethnic'), 'wedding', 'A short velvet kurta with a trailing farshi salwar, made for winter weddings.', 'Fabric: velvet with satin lining
Set: kurta, farshi salwar and dupatta
Fit: regular
Care: dry clean only', 6499, 4499, '/art/farshi-plum.svg', now() - interval '0 hours'),
  ('sky-blue-cotton-kurta-pajama', 'Sky blue cotton kurta pajama', 'Haatway', (SELECT id FROM categories WHERE slug = 'mens-ethnic'), 'festive', 'A breathable long kurta with a plain placket and white pajama.', 'Fabric: 100% cotton
Set: kurta and pajama
Fit: regular
Care: machine wash cold', 1899, 1199, '/art/menkurta-sky.svg', now() - interval '7 hours'),
  ('peacock-nehru-jacket', 'Peacock Nehru jacket', 'Haatway', (SELECT id FROM categories WHERE slug = 'mens-ethnic'), 'wedding', 'A lined band-collar jacket that dresses up any plain kurta.', 'Fabric: jute cotton blend
Set: jacket only
Fit: tailored
Care: dry clean only', 2999, 1999, '/art/nehru-teal.svg', now() - interval '14 hours'),
  ('marigold-haldi-kurta', 'Marigold haldi kurta', 'Haatway', (SELECT id FROM categories WHERE slug = 'mens-ethnic'), 'festive', 'A light yellow kurta for haldi mornings and Onam lunches.', 'Fabric: 100% cotton
Set: kurta only
Fit: regular
Care: machine wash cold', 1599, 999, '/art/menkurta-marigold.svg', now() - interval '21 hours'),
  ('coral-girls-lehenga-choli', 'Coral girls lehenga choli', 'Haatway', (SELECT id FROM categories WHERE slug = 'kids'), 'festive', 'A soft-lined lehenga that lets her run, spin and sit through a long pooja.', 'Fabric: cotton silk with cotton lining
Set: lehenga, choli and dupatta
Fit: elastic waist
Care: hand wash cold', 2499, 1699, '/art/lehenga-coral.svg', now() - interval '0 hours'),
  ('boys-kurta-and-pajama-in-green', 'Boys kurta and pajama in green', 'Haatway', (SELECT id FROM categories WHERE slug = 'kids'), 'festive', 'An easy pull-on kurta with coconut-shell buttons.', 'Fabric: 100% cotton
Set: kurta and pajama
Fit: regular
Care: machine wash cold', 1499, 899, '/art/menkurta-green.svg', now() - interval '7 hours'),
  ('gold-tone-jhumka-earrings', 'Gold-tone jhumka earrings', 'Haatway', (SELECT id FROM categories WHERE slug = 'jewellery-juttis'), 'gifting', 'Light bell jhumkas with a pearl fringe.', 'Material: brass alloy, gold-tone finish
Weight: 18 g for the pair
Care: keep dry, store in the pouch', 999, 549, '/art/jhumka.svg', now() - interval '14 hours'),
  ('embroidered-juttis-in-rani-pink', 'Embroidered juttis in rani pink', 'Haatway', (SELECT id FROM categories WHERE slug = 'jewellery-juttis'), 'wedding', 'Cushioned juttis with thread work across the toe.', 'Upper: embroidered fabric
Sole: resin with padded insole
Care: wipe with a dry cloth', 1799, 1199, '/art/juttis.svg', now() - interval '21 hours'),
  ('lac-bangles-set-of-12', 'Lac bangles, set of 12', 'Haatway', (SELECT id FROM categories WHERE slug = 'jewellery-juttis'), 'festive', 'A mixed stack of marigold, pink and green bangles.', 'Material: lac on metal base
Set: 12 bangles
Care: keep away from water', 799, 449, '/art/bangles.svg', now() - interval '0 hours'),
  ('mogra-attar-roll-on-10-ml', 'Mogra attar roll-on, 10 ml', 'Haatway', (SELECT id FROM categories WHERE slug = 'fragrance'), 'gifting', 'Night-blooming jasmine in an alcohol-free oil.', 'Volume: 10 ml
Type: alcohol-free attar
Use: apply on wrists and neck', 699, 449, '/art/attar.svg', now() - interval '7 hours'),
  ('oudh-and-rose-eau-de-parfum-50-ml', 'Oudh and rose eau de parfum, 50 ml', 'Haatway', (SELECT id FROM categories WHERE slug = 'fragrance'), 'gifting', 'Rose on top, warm oudh underneath.', 'Volume: 50 ml
Type: eau de parfum
Care: keep away from heat and light', 1999, 1299, '/art/perfume.svg', now() - interval '14 hours'),
  ('brass-diya-set-of-4', 'Brass diya, set of 4', 'Haatway', (SELECT id FROM categories WHERE slug = 'home-kitchen'), 'gifting', 'Hand-finished brass diyas for the pooja shelf or the window ledge.', 'Material: brass
Set: 4 diyas
Care: clean with tamarind or brass polish', 1299, 849, '/art/diya.svg', now() - interval '21 hours'),
  ('block-print-cushion-covers-set-of-5', 'Block-print cushion covers, set of 5', 'Haatway', (SELECT id FROM categories WHERE slug = 'home-kitchen'), 'gifting', 'Indigo and white covers with a hidden zip.', 'Fabric: 100% cotton
Set: 5 covers, fillers not included
Care: machine wash cold', 1499, 899, '/art/cushion.svg', now() - interval '0 hours'),
  ('cutting-chai-mugs-set-of-2', 'Cutting chai mugs, set of 2', 'Haatway', (SELECT id FROM categories WHERE slug = 'home-kitchen'), 'gifting', 'Thick ceramic mugs that keep chai hot till the last sip.', 'Material: glazed ceramic
Volume: 280 ml each
Care: microwave and dishwasher safe', 899, 599, '/art/mugs.svg', now() - interval '7 hours'),
  ('copper-water-bottle-1-litre', 'Copper water bottle, 1 litre', 'Haatway', (SELECT id FROM categories WHERE slug = 'home-kitchen'), 'everyday', 'A leak-proof copper bottle with a hammered finish.', 'Material: copper
Volume: 1 litre
Care: rinse with lemon and salt weekly', 1299, 799, '/art/copperbottle.svg', now() - interval '14 hours'),
  ('triply-steel-kadhai-24-cm', 'Triply steel kadhai, 24 cm', 'Haatway', (SELECT id FROM categories WHERE slug = 'home-kitchen'), 'everyday', 'Heats evenly and works on gas and induction.', 'Material: triply stainless steel
Capacity: 2.5 litres
Care: dishwasher safe', 2799, 1899, '/art/kadhai.svg', now() - interval '21 hours'),
  ('true-wireless-earbuds', 'True wireless earbuds', 'Haatway', (SELECT id FROM categories WHERE slug = 'gadgets'), 'travel', 'Pocket-size buds with a charging case.', 'Battery: up to 24 hours with case
Charging: USB-C
Warranty: 1 year', 2999, 1599, '/art/earbuds.svg', now() - interval '0 hours'),
  ('fitness-smartwatch', 'Fitness smartwatch', 'Haatway', (SELECT id FROM categories WHERE slug = 'gadgets'), 'everyday', 'Tracks steps, sleep and workouts, and shows your calls.', 'Display: 1.8 inch
Battery: up to 7 days
Water rating: IP68
Warranty: 1 year', 4999, 2499, '/art/smartwatch.svg', now() - interval '7 hours'),
  ('slim-power-bank-10-000-mah', 'Slim power bank, 10,000 mAh', 'Haatway', (SELECT id FROM categories WHERE slug = 'gadgets'), 'travel', 'Charges two phones at once on long train rides.', 'Capacity: 10,000 mAh
Ports: 1 USB-C, 1 USB-A
Warranty: 6 months', 1999, 1199, '/art/powerbank.svg', now() - interval '14 hours'),
  ('bluetooth-speaker', 'Bluetooth speaker', 'Haatway', (SELECT id FROM categories WHERE slug = 'gadgets'), 'travel', 'A loud little speaker with a carry strap.', 'Battery: up to 10 hours
Water rating: IPX5
Warranty: 1 year', 2499, 1499, '/art/speaker.svg', now() - interval '21 hours'),
  ('cabin-trolley-55-cm', 'Cabin trolley, 55 cm', 'Haatway', (SELECT id FROM categories WHERE slug = 'travel-gear'), 'travel', 'A hard-shell cabin bag on four quiet wheels.', 'Size: 55 x 36 x 22 cm
Weight: 2.6 kg
Lock: number lock
Warranty: 3 years', 5999, 2799, '/art/trolley.svg', now() - interval '0 hours'),
  ('weekend-backpack-35-litre', 'Weekend backpack, 35 litre', 'Haatway', (SELECT id FROM categories WHERE slug = 'travel-gear'), 'travel', 'A laptop sleeve, a shoe pocket and a rain cover in one bag.', 'Capacity: 35 litres
Fabric: water-resistant polyester
Warranty: 1 year', 2499, 1399, '/art/backpack.svg', now() - interval '7 hours'),
  ('memory-foam-neck-pillow', 'Memory foam neck pillow', 'Haatway', (SELECT id FROM categories WHERE slug = 'travel-gear'), 'travel', 'Holds your head up on overnight buses.', 'Fill: memory foam
Cover: removable, machine washable', 1199, 699, '/art/neckpillow.svg', now() - interval '14 hours'),
  ('packing-cubes-set-of-6', 'Packing cubes, set of 6', 'Haatway', (SELECT id FROM categories WHERE slug = 'travel-gear'), 'travel', 'Keep clean, worn and wedding clothes apart.', 'Set: 6 cubes in 3 sizes
Fabric: ripstop nylon', 1499, 799, '/art/cubes.svg', now() - interval '21 hours');

INSERT INTO product_variants (product_id, label, stock, sort_order)
SELECT p.id, v.label, v.stock, v.sort_order FROM (VALUES
  ('rani-pink-block-print-kurta-set', 'S', 25, 0),
  ('rani-pink-block-print-kurta-set', 'M', 25, 1),
  ('rani-pink-block-print-kurta-set', 'L', 25, 2),
  ('rani-pink-block-print-kurta-set', 'XL', 25, 3),
  ('rani-pink-block-print-kurta-set', 'XXL', 25, 4),
  ('indigo-flared-anarkali', 'S', 25, 0),
  ('indigo-flared-anarkali', 'M', 25, 1),
  ('indigo-flared-anarkali', 'L', 25, 2),
  ('indigo-flared-anarkali', 'XL', 25, 3),
  ('indigo-flared-anarkali', 'XXL', 25, 4),
  ('marigold-peplum-sharara-set', 'S', 25, 0),
  ('marigold-peplum-sharara-set', 'M', 25, 1),
  ('marigold-peplum-sharara-set', 'L', 25, 2),
  ('marigold-peplum-sharara-set', 'XL', 25, 3),
  ('marigold-peplum-sharara-set', 'XXL', 25, 4),
  ('parrot-green-co-ord-set', 'S', 25, 0),
  ('parrot-green-co-ord-set', 'M', 25, 1),
  ('parrot-green-co-ord-set', 'L', 25, 2),
  ('parrot-green-co-ord-set', 'XL', 25, 3),
  ('parrot-green-co-ord-set', 'XXL', 25, 4),
  ('plum-velvet-farshi-suit', 'S', 25, 0),
  ('plum-velvet-farshi-suit', 'M', 25, 1),
  ('plum-velvet-farshi-suit', 'L', 25, 2),
  ('plum-velvet-farshi-suit', 'XL', 25, 3),
  ('plum-velvet-farshi-suit', 'XXL', 25, 4),
  ('sky-blue-cotton-kurta-pajama', 'S', 25, 0),
  ('sky-blue-cotton-kurta-pajama', 'M', 25, 1),
  ('sky-blue-cotton-kurta-pajama', 'L', 25, 2),
  ('sky-blue-cotton-kurta-pajama', 'XL', 25, 3),
  ('sky-blue-cotton-kurta-pajama', 'XXL', 25, 4),
  ('peacock-nehru-jacket', 'S', 25, 0),
  ('peacock-nehru-jacket', 'M', 25, 1),
  ('peacock-nehru-jacket', 'L', 25, 2),
  ('peacock-nehru-jacket', 'XL', 25, 3),
  ('peacock-nehru-jacket', 'XXL', 25, 4),
  ('marigold-haldi-kurta', 'S', 25, 0),
  ('marigold-haldi-kurta', 'M', 25, 1),
  ('marigold-haldi-kurta', 'L', 25, 2),
  ('marigold-haldi-kurta', 'XL', 25, 3),
  ('marigold-haldi-kurta', 'XXL', 25, 4),
  ('coral-girls-lehenga-choli', '2-3 yrs', 25, 0),
  ('coral-girls-lehenga-choli', '4-5 yrs', 25, 1),
  ('coral-girls-lehenga-choli', '6-7 yrs', 25, 2),
  ('coral-girls-lehenga-choli', '8-9 yrs', 25, 3),
  ('boys-kurta-and-pajama-in-green', '2-3 yrs', 25, 0),
  ('boys-kurta-and-pajama-in-green', '4-5 yrs', 25, 1),
  ('boys-kurta-and-pajama-in-green', '6-7 yrs', 25, 2),
  ('boys-kurta-and-pajama-in-green', '8-9 yrs', 25, 3),
  ('gold-tone-jhumka-earrings', 'Standard', 60, 0),
  ('embroidered-juttis-in-rani-pink', 'UK 4', 25, 0),
  ('embroidered-juttis-in-rani-pink', 'UK 5', 25, 1),
  ('embroidered-juttis-in-rani-pink', 'UK 6', 25, 2),
  ('embroidered-juttis-in-rani-pink', 'UK 7', 25, 3),
  ('embroidered-juttis-in-rani-pink', 'UK 8', 25, 4),
  ('lac-bangles-set-of-12', '2.4', 25, 0),
  ('lac-bangles-set-of-12', '2.6', 25, 1),
  ('lac-bangles-set-of-12', '2.8', 25, 2),
  ('mogra-attar-roll-on-10-ml', 'Standard', 60, 0),
  ('oudh-and-rose-eau-de-parfum-50-ml', 'Standard', 60, 0),
  ('brass-diya-set-of-4', 'Standard', 60, 0),
  ('block-print-cushion-covers-set-of-5', '16 x 16 in', 25, 0),
  ('block-print-cushion-covers-set-of-5', '18 x 18 in', 25, 1),
  ('cutting-chai-mugs-set-of-2', 'Standard', 60, 0),
  ('copper-water-bottle-1-litre', 'Standard', 60, 0),
  ('triply-steel-kadhai-24-cm', 'Standard', 60, 0),
  ('true-wireless-earbuds', 'White', 25, 0),
  ('true-wireless-earbuds', 'Black', 25, 1),
  ('fitness-smartwatch', 'Black', 25, 0),
  ('fitness-smartwatch', 'Rani pink', 25, 1),
  ('slim-power-bank-10-000-mah', 'Standard', 60, 0),
  ('bluetooth-speaker', 'Blue', 25, 0),
  ('bluetooth-speaker', 'Green', 25, 1),
  ('cabin-trolley-55-cm', 'Blue', 25, 0),
  ('cabin-trolley-55-cm', 'Marigold', 25, 1),
  ('weekend-backpack-35-litre', 'Standard', 60, 0),
  ('memory-foam-neck-pillow', 'Standard', 60, 0),
  ('packing-cubes-set-of-6', 'Standard', 60, 0)
) AS v(slug, label, stock, sort_order) JOIN products p ON p.slug = v.slug;

INSERT INTO coupons (code, kind, value, min_order, max_discount) VALUES
  ('NAMASTE10', 'PERCENT', 10, 999, 300),
  ('SHAADI500', 'FLAT', 500, 4999, NULL);

INSERT INTO tours (slug, title, destination, theme, start_city, days, mrp, price, child_price, image_url, summary, inclusions, exclusions) VALUES
  ('munnar-and-alleppey-houseboat', 'Munnar and Alleppey houseboat', 'Kerala', 'backwaters', 'Kochi', 5, 18999, 14999, 8999, '/art/kerala.svg', 'Tea hills first, then a night on a houseboat drifting past coconut groves and paddy fields.', 'Hotel stay on twin sharing
Daily breakfast
All transfers and sightseeing by private vehicle
Trip captain on call
One night on a private-cabin houseboat with all meals', 'Flights and trains
Lunch and dinner unless mentioned
Entry tickets and camera fees
Personal expenses and tips'),
  ('manali-and-solang-snow-break', 'Manali and Solang snow break', 'Himachal Pradesh', 'hills', 'Delhi', 5, 16999, 12499, 7999, '/art/manali.svg', 'Five days of pine forest, snow play and wood-fire dinners in the Kullu valley.', 'Hotel stay on twin sharing
Daily breakfast
All transfers and sightseeing by private vehicle
Trip captain on call
Overnight Volvo from Delhi and back', 'Flights and trains
Lunch and dinner unless mentioned
Entry tickets and camera fees
Personal expenses and tips'),
  ('jaipur-jodhpur-and-jaisalmer-forts', 'Jaipur, Jodhpur and Jaisalmer forts', 'Rajasthan', 'heritage', 'Jaipur', 6, 27999, 21999, 13999, '/art/rajasthan.svg', 'Three walled cities, one desert camp and more forts than you can photograph.', 'Hotel stay on twin sharing
Daily breakfast
All transfers and sightseeing by private vehicle
Trip captain on call
One night in a desert camp with dinner and folk music', 'Flights and trains
Lunch and dinner unless mentioned
Entry tickets and camera fees
Personal expenses and tips'),
  ('goa-long-weekend', 'Goa long weekend', 'Goa', 'beach', 'Pune', 4, 11999, 8499, 5499, '/art/goa.svg', 'Pune to the beach and back without using up your leave.', 'Hotel stay on twin sharing
Daily breakfast
All transfers and sightseeing by private vehicle
Trip captain on call
AC sleeper bus from Pune and back', 'Flights and trains
Lunch and dinner unless mentioned
Entry tickets and camera fees
Personal expenses and tips'),
  ('ladakh-by-road', 'Ladakh by road', 'Ladakh', 'hills', 'Leh', 7, 38999, 32999, 24999, '/art/ladakh.svg', 'High passes, blue lakes and monasteries, with two easy days to get used to the altitude.', 'Hotel stay on twin sharing
Daily breakfast
All transfers and sightseeing by private vehicle
Trip captain on call
Inner line permits
Oxygen cylinder in every vehicle', 'Flights and trains
Lunch and dinner unless mentioned
Entry tickets and camera fees
Personal expenses and tips
Medical and evacuation costs'),
  ('varanasi-and-prayagraj-darshan', 'Varanasi and Prayagraj darshan', 'Uttar Pradesh', 'pilgrimage', 'Varanasi', 4, 13999, 10499, 6999, '/art/varanasi.svg', 'Dawn on the ghats, evening aarti and a day at the Sangam.', 'Hotel stay on twin sharing
Daily breakfast
All transfers and sightseeing by private vehicle
Trip captain on call
Shared sunrise boat ride
Help for senior citizens at temples', 'Flights and trains
Lunch and dinner unless mentioned
Entry tickets and camera fees
Personal expenses and tips'),
  ('andaman-island-hopping', 'Andaman island hopping', 'Andaman and Nicobar', 'beach', 'Port Blair', 6, 34999, 27999, 18999, '/art/andaman.svg', 'White sand, clear water and a slow ferry between islands.', 'Hotel stay on twin sharing
Daily breakfast
All transfers and sightseeing by private vehicle
Trip captain on call
Ferry tickets between islands
One snorkelling session at Elephant beach', 'Flights and trains
Lunch and dinner unless mentioned
Entry tickets and camera fees
Personal expenses and tips'),
  ('ranthambore-tiger-weekend', 'Ranthambore tiger weekend', 'Rajasthan', 'wildlife', 'Jaipur', 3, 19999, 15999, 10999, '/art/ranthambore.svg', 'Two safaris, one fort and a good chance of seeing stripes.', 'Hotel stay on twin sharing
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

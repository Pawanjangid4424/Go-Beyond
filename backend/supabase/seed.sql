-- ============================================================================
-- GO BEYOND — Normalized Seed Data for Supabase PostgreSQL
-- Run AFTER supabase/schema.sql
-- ============================================================================

-- 1. SEED CITIES
insert into public.cities (name, slug, state, country, tagline, description, image_url, latitude, longitude, best_season, featured)
values
  (
    'Jaipur', 'jaipur', 'Rajasthan', 'India',
    'Pink Sandstone Stepwells, Artisanal Courtyards & Quiet Ridge Trails',
    'Look past the postcard facades of the Pink City and you will find 16th-century octagonal stepwells, block-printing ateliers tucked behind limestone gates, and dawn chai rituals inside spice courtyards.',
    '/images/city-jaipur.jpg', 26.9124, 75.7873, 'October – March', true
  ),
  (
    'Delhi', 'delhi', 'Delhi NCR', 'India',
    'Mughal Ruins in Urban Forests, Sufi Courtyards & Midnight Kebabs',
    'Delhi rewards slow wanderers. Beneath its tree-lined avenues lie 14th-century hunting lodges swallowed by forest canopy, Thursday-night Qawwali shrines, and hidden Himalayan noodle lanes.',
    '/images/city-delhi.jpg', 28.6139, 77.2090, 'October – March', true
  ),
  (
    'Udaipur', 'udaipur', 'Rajasthan', 'India',
    'Misty Aravalli Ghats, Marble Cenotaphs & Backwater Trails',
    'Beyond the palace boat docks, Udaipur unfolds through silent white-marble chhatri gardens, hillside lakes carved into the Aravalli foothills, and stone-paved ghats steeped in dawn stillness.',
    '/images/city-udaipur.jpg', 24.5854, 73.7125, 'September – March', true
  ),
  (
    'Mumbai', 'mumbai', 'Maharashtra', 'India',
    'Timber Heritage Villages, Sacred Tanks & Irani Café Time Capsules',
    'Between the kinetic towers of Mumbai survive 200-year-old Portuguese-era lanes, ancient coastal stone tanks, Koli fishing villages, and bentwood-chair Irani dining rooms.',
    '/images/city-mumbai.jpg', 19.0760, 72.8777, 'November – February', true
  )
on conflict (slug) do nothing;

-- 2. SEED CATEGORIES
insert into public.categories (name, slug, description, icon, accent_label, cover_image)
values
  ('Hidden Gems', 'hidden-gems', 'Secluded stepwells, pastel heritage enclaves, and forgotten architectural sanctuaries far from tour buses.', 'Compass', 'Unexplored', 'https://commons.wikimedia.org/wiki/Special:FilePath/PANNA_MEENA_KA_KUND-JAIPUR-RAJASTHAN-DSC001.jpg?width=1200'),
  ('Local Food Spots', 'local-food-spots', 'Century-old Irani cafés, clay-cup lassi counters, wood-fired kachoris, and tucked-away Tibetan kitchens.', 'Utensils', 'Culinary', 'https://commons.wikimedia.org/wiki/Special:FilePath/Britannia_irani_cafe.jpg?width=1200'),
  ('Cultural Locations', 'cultural-locations', 'Living block-print workshops, Qawwali courtyards, folk craft villages, and enduring neighborhood traditions.', 'Palette', 'Living Craft', 'https://commons.wikimedia.org/wiki/Special:FilePath/Anokhi,_Jaipur.jpg?width=1200'),
  ('Historical Places', 'historical-places', 'Subterranean baolis, royal marble cenotaphs, and sacred stone tanks carrying centuries of quiet memory.', 'Landmark', 'Heritage', 'https://commons.wikimedia.org/wiki/Special:FilePath/Agrasen_ki_Baoli,_Delhi.jpg?width=1200'),
  ('Scenic Locations', 'scenic-locations', 'Misty Aravalli ridges, forested urban sanctuaries, sea-facing fort ramparts, and golden-hour lookouts.', 'Mountain', 'Landscapes', 'https://commons.wikimedia.org/wiki/Special:FilePath/Badi_Lake_Udaipur.jpg?width=1200'),
  ('Offbeat Experiences', 'offbeat-experiences', 'Dawn harbor auctions, lakeside morning rituals, and slow-travel city walks curated with local storytellers.', 'Sparkles', 'Slow Travel', 'https://commons.wikimedia.org/wiki/Special:FilePath/Gangaur_Ghat_Udaipur.jpg?width=1200')
on conflict (slug) do nothing;

-- 3. SEED DESTINATIONS (Normalized via city_id & category_id)
with city_map as (select id, slug from public.cities),
     cat_map as (select id, slug from public.categories)
insert into public.destinations (
  city_id, category_id, name, slug, short_description, full_description,
  highlights, address, neighborhood, latitude, longitude,
  cover_image, gallery_images, travel_tips,
  best_time_to_visit, ideal_duration, entry_fee, opening_hours,
  is_featured, is_hidden_gem, is_unique_experience, rating, status
)
values
  -- JAIPUR
  (
    (select id from city_map where slug = 'jaipur'),
    (select id from cat_map where slug = 'hidden-gems'),
    'Panna Meena ka Kund', 'panna-meena-ka-kund',
    'A mesmerizing 16th-century symmetrical stepwell tucked quietly behind Amer Fort, glowing amber in early morning light.',
    'Built during the reign of Maharaja Jai Singh as both a rainwater reservoir and a cool neighborhood gathering space, Panna Meena ka Kund is an architectural study in Escher-like geometry. Hundreds of criss-crossing sandstone stairs descend toward emerald rainwater while octangular pavilions anchor every corner.',
    array['Symmetrical criss-crossing staircase geometry', '16th-century community water-harvesting design', 'Quiet heritage lane connecting directly to Amer old town'],
    'Amer Road, Near Bihariji Temple, Amer, Jaipur, Rajasthan 302028', 'Amer Old Town',
    26.9896, 75.8511,
    'https://commons.wikimedia.org/wiki/Special:FilePath/PANNA_MEENA_KA_KUND-JAIPUR-RAJASTHAN-DSC001.jpg?width=1200',
    array['https://commons.wikimedia.org/wiki/Special:FilePath/PANNA_MEENA_KA_KUND-JAIPUR-RAJASTHAN-DSC001.jpg?width=1200', '/images/city-jaipur.jpg'],
    array['Arrive right after sunrise for soft shadows and empty stairs.', 'Respect the rope barrier around the water level.', 'Pair with a 5-minute walk to Anokhi Museum.'],
    '6:30 AM – 8:30 AM', '45 – 60 Minutes', 'Free Entry', '6:00 AM – 6:00 PM',
    true, true, false, 4.9, 'published'
  ),
  (
    (select id from city_map where slug = 'jaipur'),
    (select id from cat_map where slug = 'cultural-locations'),
    'Anokhi Museum of Hand Printing', 'anokhi-hand-printing-museum',
    'A UNESCO-awarded restored haveli preserving centuries of natural-dye Rajasthani woodblock textile mastery.',
    'Housed inside the painstakingly restored Chanwar Palkiwalon ki Haveli in Amer, this intimate museum celebrates the endangered craft of hand-carved teak block printing with live demonstrations by master printers.',
    array['Live teak-block carving and natural-dye printing demonstrations', 'Restored 16th-century lime-plaster haveli architecture'],
    'Kheri Gate, Chanwar Palkiwalon ki Haveli, Amer, Jaipur 302028', 'Amer',
    26.9859, 75.8536,
    'https://commons.wikimedia.org/wiki/Special:FilePath/Anokhi,_Jaipur.jpg?width=1200',
    array['https://commons.wikimedia.org/wiki/Special:FilePath/Anokhi,_Jaipur.jpg?width=1200', '/images/city-jaipur.jpg'],
    array['Closed Mondays and major public holidays.', 'Walk 5 minutes uphill afterward to Panna Meena ka Kund.'],
    '10:30 AM – 1:00 PM', '1.5 Hours', '₹150 Adults', '10:30 AM – 5:00 PM (Tue–Sun)',
    false, true, false, 4.8, 'published'
  ),
  (
    (select id from city_map where slug = 'jaipur'),
    (select id from cat_map where slug = 'scenic-locations'),
    'Nahargarh Forest & Sunset Ridge Trail', 'nahargarh-ridge-trail',
    'An Aravalli forest footpath winding past watchtowers and quiet cliff ledges above the illuminated Pink City.',
    'Skip the crowded road traffic up to Nahargarh and take the historic cobbled footpath climbing from Brahmapuri through dhok and acacia scrubland to sweeping panoramas over Jal Mahal and Jaipur’s walled grid.',
    array['3.2 km heritage cobblestone ridge ascent', 'Unobstructed views of Man Sagar Lake and walled Jaipur'],
    'Nahargarh Foothill Trailhead, Brahmapuri, Jaipur, Rajasthan 302002', 'Nahargarh Hills',
    26.9373, 75.8155,
    'https://commons.wikimedia.org/wiki/Special:FilePath/Nahargarh_fort_jaipur.jpg?width=1200',
    array['https://commons.wikimedia.org/wiki/Special:FilePath/Nahargarh_fort_jaipur.jpg?width=1200', '/images/hero-beyond.jpg'],
    array['Wear gripped walking shoes.', 'Carry water and descend before complete dark.'],
    '4:30 PM – 6:45 PM', '2 – 2.5 Hours', 'Trail Free · Fort Terrace ₹50', '6:00 AM – 7:00 PM',
    true, false, true, 4.8, 'published'
  ),
  (
    (select id from city_map where slug = 'jaipur'),
    (select id from cat_map where slug = 'historical-places'),
    'Gaitore Ki Chhatriyan', 'gaitore-ki-chhatriyan',
    'Intricately carved royal marble cenotaphs resting in absolute stillness against sheer Nahargarh cliffs.',
    'Tucked inside a narrow valley behind Brahmapuri, Gaitore serves as the royal memorial garden for Jaipur’s Kachwaha rulers, framed by white Makrana marble domes and carved miniature friezes.',
    array['20-pillared Makrana marble cenotaph of Maharaja Sawai Jai Singh II', 'Dramatic backdrop of sheer Aravalli cliff walls'],
    'Krishna Nagar, Brahmapuri, Jaipur, Rajasthan 302002', 'Brahmapuri Valley',
    26.9347, 75.8396,
    'https://commons.wikimedia.org/wiki/Special:FilePath/Gatore_Ki_Chathriyan.jpg?width=1200',
    array['https://commons.wikimedia.org/wiki/Special:FilePath/Gatore_Ki_Chathriyan.jpg?width=1200', '/images/city-jaipur.jpg'],
    array['Late afternoon light hits the marble domes directly from the west.', 'Remove footwear on the elevated marble platforms.'],
    '4:00 PM – 5:30 PM', '1 Hour', '₹30 Indian · ₹100 Foreign Visitors', '9:30 AM – 5:30 PM',
    true, true, false, 4.8, 'published'
  ),

  -- DELHI
  (
    (select id from city_map where slug = 'delhi'),
    (select id from cat_map where slug = 'historical-places'),
    'Agrasen ki Baoli', 'agrasen-ki-baoli',
    'A dramatic 14th-century 108-step stone stepwell hidden down a quiet residential lane steps from Connaught Place.',
    'Turn off bustling Hailey Road and city traffic drops away into a subterranean amphitheater of weathered quartzite and red sandstone built during the Tughlaq period.',
    array['108 dramatic stone steps flanked by arched resting niches', 'Stark contrast between medieval masonry and glass skyline'],
    'Hailey Road, Near Diwanchand Imaging Centre, New Delhi 110001', 'Connaught Place / Hailey Road',
    28.6261, 77.2250,
    'https://commons.wikimedia.org/wiki/Special:FilePath/Agrasen_ki_Baoli,_Delhi.jpg?width=1200',
    array['https://commons.wikimedia.org/wiki/Special:FilePath/Agrasen_ki_Baoli,_Delhi.jpg?width=1200', 'https://commons.wikimedia.org/wiki/Special:FilePath/Agrasen_ki_Baoli_Delhi.jpg?width=1200'],
    array['Arrive right at 7 AM opening for quiet photography.', 'Pair with filter coffee at nearby Triveni Kala Sangam.'],
    '7:00 AM – 9:00 AM', '45 Minutes', 'Free Entry', '7:00 AM – 5:30 PM',
    true, false, false, 4.8, 'published'
  ),
  (
    (select id from city_map where slug = 'delhi'),
    (select id from cat_map where slug = 'hidden-gems'),
    'Bhuli Bhatiyari ka Mahal', 'bhuli-bhatiyari-ka-mahal',
    'A 14th-century Tughlaq hunting lodge reclaimed by banyan roots deep inside Delhi’s Central Ridge Forest.',
    'Hidden down an unmarked woodland lane behind Karol Bagh, this rubble-masonry pavilion built by Sultan Firoz Shah Tughlaq frames wild figs, parakeets, and centuries of quiet folklore.',
    array['Authentic 14th-century Tughlaq rubble-stone hunting lodge', 'Surrounded by untouched Central Ridge Reserve woodland'],
    'Central Ridge Reserve Forest, Off Jhandewalan Rd, New Delhi 110005', 'Central Ridge',
    28.6458, 77.1969,
    'https://commons.wikimedia.org/wiki/Special:FilePath/The_entry_of_Bhuli_Bhatyari_Mahal.jpg?width=1200',
    array['https://commons.wikimedia.org/wiki/Special:FilePath/The_entry_of_Bhuli_Bhatyari_Mahal.jpg?width=1200', '/images/city-delhi.jpg'],
    array['Visit during morning daylight hours with a companion.', 'Pair with Agrasen ki Baoli a short drive east.'],
    '8:00 AM – 11:00 AM', '45 Minutes', 'Free Entry', 'Dawn – Dusk',
    true, true, false, 4.6, 'published'
  ),
  (
    (select id from city_map where slug = 'delhi'),
    (select id from cat_map where slug = 'cultural-locations'),
    'Nizamuddin Basti Qawwali Courtyards', 'nizamuddin-basti-qawwali',
    'Labyrinthine medieval lanes alive with rose-petal shrines, Mirza Ghalib’s tomb, and soul-stirring Sufi Qawwali.',
    'Seven centuries of living poetry and devotion converge inside Hazrat Nizamuddin Basti, culminating every Thursday evening in acoustic Sufi Qawwali sessions beneath marble arches.',
    array['Live sunset Qawwali sessions every Thursday evening', 'Mirza Ghalib’s tomb and 14th-century Chaunsath Khamba nearby'],
    'Basti Hazrat Nizamuddin, Nizamuddin West, New Delhi 110013', 'Nizamuddin West',
    28.5912, 77.2419,
    'https://commons.wikimedia.org/wiki/Special:FilePath/Nizamuddin_Dargah_Complex_(Delhi,_India).jpg?width=1200',
    array['https://commons.wikimedia.org/wiki/Special:FilePath/Nizamuddin_Dargah_Complex_(Delhi,_India).jpg?width=1200', 'https://commons.wikimedia.org/wiki/Special:FilePath/Hazrat_Nizamuddin_Dargah_in_Delhi_19.jpg?width=1200'],
    array['Modest attire and head scarf advised inside the shrine.', 'Arrive by 5:30 PM on Thursdays for seating.'],
    'Thursday 5:30 PM – 8:30 PM', '2 Hours', 'Free Entry', '5:00 AM – 10:30 PM',
    true, false, true, 4.9, 'published'
  ),

  -- UDAIPUR
  (
    (select id from city_map where slug = 'udaipur'),
    (select id from cat_map where slug = 'scenic-locations'),
    'Badi Lake & Bahubali Hills Lookout', 'badi-lake-bahubali-hills',
    'A tranquil 17th-century freshwater lake ringed by quiet marble embankments and a breezy Aravalli ridge climb.',
    'Constructed in the 1660s twenty minutes west of Udaipur’s old town, Badi Lake offers mirror-still mornings and a gentle 15-minute climb up Bahubali Hill for 360-degree Aravalli vistas.',
    array['15-minute ridge trail to panoramic 360-degree lake vistas', 'Three ornate marble chhatris lining the stone dam'],
    'Badi Village, Off Tiger Hill Road, Udaipur, Rajasthan 313011', 'Badi Foothills',
    24.6184, 73.6331,
    'https://commons.wikimedia.org/wiki/Special:FilePath/Badi_Lake_Udaipur.jpg?width=1200',
    array['https://commons.wikimedia.org/wiki/Special:FilePath/Badi_Lake_Udaipur.jpg?width=1200', '/images/city-udaipur.jpg'],
    array['Sunrise brings mirror-still water.', 'Stop at Shilpgram on your way back toward Fateh Sagar.'],
    '6:00 AM – 8:00 AM', '1.5 – 2 Hours', 'Free · Hill upkeep ~₹20', 'Sunrise – 7:00 PM',
    true, true, true, 4.9, 'published'
  ),
  (
    (select id from city_map where slug = 'udaipur'),
    (select id from cat_map where slug = 'cultural-locations'),
    'Shilpgram Artisans’ Village', 'shilpgram-artisans-village',
    'An open-air rural craft complex of mud-plastered huts, terracotta kilns, and handloom weavers under Aravalli peaks.',
    'Set across 70 rolling acres near Havala village, Shilpgram preserves vernacular western Indian architecture alongside live potters, weavers, and folk performers.',
    array['26 traditional vernacular village dwellings', 'Direct workshops with rural potters and weavers'],
    'Near Havala Village, West of Fateh Sagar, Udaipur 313001', 'Havala Foothills',
    24.5994, 73.6497,
    'https://commons.wikimedia.org/wiki/Special:FilePath/Shilpgram_Udaipur_4.jpg?width=1200',
    array['https://commons.wikimedia.org/wiki/Special:FilePath/Shilpgram_Udaipur_4.jpg?width=1200', 'https://commons.wikimedia.org/wiki/Special:FilePath/Shilpgram_Udaipur_5.jpg?width=1200'],
    array['Visit late morning when resident artisans are actively working.', 'Combine with nearby Badi Lake.'],
    '11:00 AM – 4:00 PM', '2 Hours', '₹50 Indian · ₹100 Foreign Visitors', '11:00 AM – 7:00 PM',
    false, true, false, 4.7, 'published'
  ),
  (
    (select id from city_map where slug = 'udaipur'),
    (select id from cat_map where slug = 'offbeat-experiences'),
    'Gangaur Ghat & Lal Ghat Dawn Walk', 'gangaur-ghat-dawn-walk',
    'Experience Udaipur at first light along triple-arched sandstone ghats before the city’s cafes open their shutters.',
    'At 6:15 AM along Gangaur Ghat, temple bells echo off Lake Pichola’s glassy surface and saffron chai kettles whistle in the crooked whitewashed alleys leading to Daiji Bridge.',
    array['Tripolia triple-arched sandstone gate mirrored in lake water', 'Quiet pedestrian footbridge walk linking old town neighborhoods'],
    'Gangaur Ghat Marg, Old City, Udaipur, Rajasthan 313001', 'Old City Waterfront',
    24.5797, 73.6815,
    'https://commons.wikimedia.org/wiki/Special:FilePath/Gangaur_Ghat_Udaipur.jpg?width=1200',
    array['https://commons.wikimedia.org/wiki/Special:FilePath/Gangaur_Ghat_Udaipur.jpg?width=1200', '/images/city-udaipur.jpg'],
    array['Cross the footbridge to Ambrai Ghat for reverse skyline views.', 'Finish with hot poha at Jagdish Chowk.'],
    '6:00 AM – 7:45 AM', '1 – 1.5 Hours', 'Free Public Waterfront', 'Open 24 Hours',
    true, false, true, 4.9, 'published'
  ),

  -- MUMBAI
  (
    (select id from city_map where slug = 'mumbai'),
    (select id from cat_map where slug = 'hidden-gems'),
    'Khotachiwadi Heritage Village', 'khotachiwadi-heritage-village',
    'A pocket-sized 19th-century lane of pastel timber bungalows and carved balconies hidden inside Girgaon.',
    'Step off Raja Ram Mohan Roy Road into a tranquil 200-year-old East Indian gaothan of teakwood staircases, pitched Mangalore-tiled roofs, and sunlit verandas.',
    array['Surviving 19th-century Portuguese-influenced wooden bungalows', 'Car-free cobbled cul-de-sacs with community chapels'],
    'Khotachiwadi Lane, Off JSS Road, Girgaon, Mumbai 400004', 'Girgaon',
    18.9532, 72.8191,
    '/images/city-mumbai.jpg',
    array['/images/city-mumbai.jpg', 'https://commons.wikimedia.org/wiki/Special:FilePath/Khotachiwadi.jpg?width=1200'],
    array['Keep voices low and respect private residences.', 'Walk 12 minutes west afterward toward Banganga Tank.'],
    '8:00 AM – 10:30 AM', '1 Hour', 'Free Public Neighborhood', 'Daylight Hours',
    true, true, false, 4.9, 'published'
  ),
  (
    (select id from city_map where slug = 'mumbai'),
    (select id from cat_map where slug = 'historical-places'),
    'Banganga Tank (Walkeshwar)', 'banganga-tank-walkeshwar',
    'A 12th-century sacred freshwater spring tank ringed by stone steps and temples right beside the Arabian Sea.',
    'Originally built in 1127 CE by the Silhara dynasty and rebuilt in 1715, Banganga is a stepped stone tank fed by an underground freshwater spring steps from Back Bay.',
    array['Freshwater spring tank dating back to the 12th-century Silhara period', 'Peaceful morning rituals with ducks, bells, and sea breeze'],
    'Banganga Cross Lane, Walkeshwar, Malabar Hill, Mumbai 400006', 'Walkeshwar / Malabar Hill',
    18.9456, 72.7938,
    'https://commons.wikimedia.org/wiki/Special:FilePath/Banganga-Tank.jpg?width=1200',
    array['https://commons.wikimedia.org/wiki/Special:FilePath/Banganga-Tank.jpg?width=1200', 'https://commons.wikimedia.org/wiki/Special:FilePath/Banganga_Tank,_Mumbai.JPG?width=1200'],
    array['Remove shoes when entering temple courtyards.', 'Combine with Malabar Hill Elevated Forest Walkway.'],
    '7:00 AM – 9:30 AM', '1 Hour', 'Free Public Heritage Site', '5:00 AM – 9:00 PM',
    true, true, false, 4.8, 'published'
  ),
  (
    (select id from city_map where slug = 'mumbai'),
    (select id from cat_map where slug = 'local-food-spots'),
    'Ballard Estate & Heritage Irani Cafés', 'ballard-estate-irani-cafes',
    'European-style Edwardian avenues hiding 100-year-old marble-top Irani cafés, berry pulao, and warm brun maska.',
    'Designed in the 1920s by George Wittet, Ballard Estate’s hushed tree-lined avenues shelter century-old Parsi & Irani dining rooms serving saffron berry pulao and cardamom chai.',
    array['Century-old Irani & Parsi dining rooms with bentwood chairs', 'Signature saffron-topped Parsi berry pulao and caramel custard'],
    'Wakefield House, Sprott Road, Ballard Estate, Fort, Mumbai 400001', 'Ballard Estate / Fort',
    18.9333, 72.8404,
    'https://commons.wikimedia.org/wiki/Special:FilePath/Britannia_irani_cafe.jpg?width=1200',
    array['https://commons.wikimedia.org/wiki/Special:FilePath/Britannia_irani_cafe.jpg?width=1200', 'https://commons.wikimedia.org/wiki/Special:FilePath/Ballard_Estate_Bombay.jpg?width=1200'],
    array['Britannia & Co. is open for lunch Mon–Sat.', 'Order crusty brun maska dipped in sweet Irani chai.'],
    '9:00 AM Walk · 12:00 PM Lunch', '2 Hours', 'Dining ~₹500–₹900', '11:30 AM – 4:00 PM (Mon–Sat)',
    true, true, true, 4.9, 'published'
  )
on conflict (slug) do nothing;

-- 4. SEED NORMALIZED DESTINATION_NEARBY LINKS
with d as (select id, slug from public.destinations)
insert into public.destination_nearby (destination_id, nearby_destination_id, distance_description)
values
  ((select id from d where slug = 'panna-meena-ka-kund'), (select id from d where slug = 'anokhi-hand-printing-museum'), '0.5 km · 6 min walk'),
  ((select id from d where slug = 'anokhi-hand-printing-museum'), (select id from d where slug = 'panna-meena-ka-kund'), '0.5 km · 6 min walk'),
  ((select id from d where slug = 'nahargarh-ridge-trail'), (select id from d where slug = 'gaitore-ki-chhatriyan'), '2.1 km · 8 min drive'),
  ((select id from d where slug = 'gaitore-ki-chhatriyan'), (select id from d where slug = 'nahargarh-ridge-trail'), '2.1 km · 8 min drive'),
  ((select id from d where slug = 'agrasen-ki-baoli'), (select id from d where slug = 'bhuli-bhatiyari-ka-mahal'), '3.6 km · 14 min drive'),
  ((select id from d where slug = 'bhuli-bhatiyari-ka-mahal'), (select id from d where slug = 'agrasen-ki-baoli'), '3.6 km · 14 min drive'),
  ((select id from d where slug = 'badi-lake-bahubali-hills'), (select id from d where slug = 'shilpgram-artisans-village'), '4.1 km · 10 min drive'),
  ((select id from d where slug = 'shilpgram-artisans-village'), (select id from d where slug = 'badi-lake-bahubali-hills'), '4.1 km · 10 min drive'),
  ((select id from d where slug = 'khotachiwadi-heritage-village'), (select id from d where slug = 'banganga-tank-walkeshwar'), '3.2 km · 12 min drive'),
  ((select id from d where slug = 'banganga-tank-walkeshwar'), (select id from d where slug = 'khotachiwadi-heritage-village'), '3.2 km · 12 min drive')
on conflict (destination_id, nearby_destination_id) do nothing;

-- ============================================================================
-- ADMIN SETUP NOTE:
-- After creating your admin user in Supabase Authentication -> Users,
-- run the following query (replacing the email) to grant admin role:
--
--   update public.profiles
--   set role = 'admin'
--   where id = (select id from auth.users where email = 'your-admin@email.com');
-- ============================================================================

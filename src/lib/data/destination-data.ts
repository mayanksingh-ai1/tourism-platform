import type {
  DestinationInfo,
  TouristAttraction,
  SuggestedItinerary,
  SeasonalGuideItem,
} from "../types";

export const DESTINATIONS_META: Record<"VARANASI" | "MIRZAPUR", DestinationInfo> = {
  VARANASI: {
    id: "VARANASI",
    slug: "varanasi",
    name: "Varanasi (Kashi)",
    tagline: "The World's Oldest Living Spiritual Capital",
    shortDescription:
      "Bask in the divine luminescence of 84 crescent ghats, witness the evening Ganga Aarti, and traverse centuries of sacred history from Kashi Vishwanath to Sarnath.",
    detailedOverview:
      "Varanasi, also venerated as Kashi and Benares, is an unbroken living civilization spanning over three millennia along the sacred curve of River Ganga. As the earthly home of Lord Shiva and the place of Gautama Buddha's first sermon at Sarnath, Varanasi weaves together profound Hindu, Buddhist, and Jain traditions. With its labyrinthine heritage galis, world-famous silk weaving traditions, and soulful Subah-e-Benares dawn chants, Kashi offers every visitor a transformative encounter with India's spiritual heartbeat.",
    heroImage:
      "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1600&q=80",
    secondaryImage:
      "https://images.unsplash.com/photo-1571536802807-30451e3955d8?auto=format&fit=crop&w=1200&q=80",
    highlights: [
      "Shri Kashi Vishwanath Riverfront Dham Corridor",
      "World-Renowned Dashashwamedh Evening Maha Aarti",
      "Sunrise Subah-e-Benares & Traditional Rowing Boat Tours",
      "Ancient Buddhist Cradle of Sarnath & Dhamek Stupa",
      "Historic 18th-Century Ramnagar Fort & Vintage Museum",
      "Heritage Banarasi Handloom Silk Weaving Centers",
      "Authentic Street Gastronomy (Kachori Gali, Malaiyo, Tamatar Chaat)",
    ],
    bestTimeToVisit: "October to March (Pleasant winter climate & Dev Deepawali)",
    nearestHub: "Lal Bahadur Shastri International Airport (VNS) / Varanasi Cantt Junction (BSB)",
    keyAttractionsCount: 16,
    officialTourismPortal: "https://uptourism.gov.in",
    lastVerifiedDate: "2026-10-15",
  },
  MIRZAPUR: {
    id: "MIRZAPUR",
    slug: "mirzapur",
    name: "Mirzapur & Vindhyachal",
    tagline: "Land of Sacred Shaktipeeths, Sandstone Citadels & Cascading Canyons",
    shortDescription:
      "Experience the primal spiritual grace of Maa Vindhyavasini Shaktipeeth, explore the impregnable sandstone bastions of Chunar Fort, and trek through virgin waterfall canyons.",
    detailedOverview:
      "Nestled against the undulating Vindhyan range just 60 km southwest of Varanasi, Mirzapur district is one of northern India's most extraordinary hidden treasures. Anchored by the revered Maa Vindhyavasini temple—one of the sacred 51 Shaktipeeths—the region forms the holy Trikon Parikrama triangle with Ashtabhuja and Kali Khoh. Beyond its spiritual gravity, Mirzapur enchants travelers with the prehistoric cliffs of Chunar Fort overlooking the Ganga, lush seasonal waterfalls including Lakhaniya Dari, Wyndham, and Tanda, and ancient rock shelters bearing prehistoric art.",
    heroImage:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80",
    secondaryImage:
      "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1200&q=80",
    highlights: [
      "Maa Vindhyavasini Devi Shaktipeeth Dham",
      "Auspicious Trikon Parikrama (Vindhyavasini, Ashtabhuja, Kali Khoh)",
      "Formidable 16th-Century Chunar Sandstone Fort Over River Ganga",
      "Scenic Canyons & Emerald Pools of Lakhaniya Dari Waterfalls",
      "Tranquil Forest Springs of Wyndham (Windom) & Tanda Falls",
      "Historic Sita Kund Spring & Holy Parikrama Sites",
      "Centuries-Old Hand-Knotted Carpet & Chunar Brass Handicraft Traditions",
    ],
    bestTimeToVisit: "July to March (Peak waterfall glory in Monsoon/Post-Monsoon; cool winters)",
    nearestHub: "Mirzapur Railway Junction (MZP) / Varanasi Airport (65 km)",
    keyAttractionsCount: 11,
    officialTourismPortal: "https://mirzapur.nic.in",
    lastVerifiedDate: "2026-10-15",
  },
};

export const ALL_ATTRACTIONS: TouristAttraction[] = [
  // ==========================================
  // VARANASI ATTRACTIONS (16 Major Places)
  // ==========================================
  {
    id: "vns-kashi-vishwanath",
    slug: "kashi-vishwanath-temple",
    name: "Shri Kashi Vishwanath Temple & Corridor",
    destination: "VARANASI",
    category: "RELIGIOUS",
    location: "Lahori Tola, Varanasi (Connected to Manikarnika & Lalita Ghats)",
    shortDescription:
      "The supreme Jyotirlinga of Lord Shiva, connected to the sacred Ganga by the breathtaking riverfront Dham corridor.",
    detailedDescription:
      "Revered as one of the 12 supreme Jyotirlingas, Shri Kashi Vishwanath stands at the spiritual apex of Sanatan Dharma. The temple enshrines Lord Vishweshwara (Ruler of the Universe). Expanded in 2021 into an expansive 5-lakh square foot architectural marvel, pilgrims can now take a holy dip in the Ganga at Lalita Ghat and proceed directly along the sandstone corridor to perform jalabhishek on the sacred lingam.",
    historicalSignificance:
      "Venerated across Hindu epics and the Skanda Purana. Rebuilt by the visionary Queen Maharani Ahilyabai Holkar of Indore in 1780. In 1835, Maharaja Ranjit Singh of Punjab donated 1,000 kg of pure gold to plate its towering spire and domes.",
    howToReach:
      "Easily reached by e-rickshaw or walking from Godowlia crossing (500m) or via river bajra boat from any ghat directly to Lalita Ghat entrance.",
    visitingHours: "03:00 AM – 11:00 PM daily (Mangala Aarti: 3:00 AM - 4:00 AM; Shringar Aarti: 9:00 PM)",
    entryFee: "Free general darshan. Special Sugam Darshan passes: ₹300 (Subject to temple trust booking)",
    recommendedDuration: "2 - 3 Hours",
    bestTimeToVisit: "Early morning (05:00 AM – 07:00 AM) or post-afternoon bhog (04:00 PM)",
    seasonalInfo: "Heavy pilgrim rushes during Shravan month (July-August) and Mahashivratri.",
    photographyRestrictions: "Strictly prohibited inside the sanctum sanctorum and security zone; lockers provided.",
    nearbyAttractions: ["Annapurna Mandir", "Manikarnika Ghat", "Dashashwamedh Ghat", "Kashi Karvat"],
    googleMapsUrl: "https://maps.google.com/?q=Kashi+Vishwanath+Temple+Varanasi",
    coordinates: { lat: 25.3109, lng: 83.0107 },
    popularityScore: 100,
    image:
      "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80",
    tags: ["Jyotirlinga", "Shiva", "Ahilyabai Holkar", "Golden Temple", "Riverfront Corridor"],
    sourceUrl: "https://shrikashivishwanath.org",
    lastVerified: "2026-10-15",
  },
  {
    id: "vns-dashashwamedh-ghat",
    slug: "dashashwamedh-ghat",
    name: "Dashashwamedh Ghat & Evening Ganga Aarti",
    destination: "VARANASI",
    category: "GHATS",
    location: "Riverfront near Godowlia, Central Varanasi",
    shortDescription:
      "The most iconic ghat of Varanasi, world-famous for its choreographed evening Maha Aarti with multi-tiered brass lamps.",
    detailedDescription:
      "Dashashwamedh is the beating heart of Kashi's riverfront. Every evening at dusk, young Sanskrit scholars clad in saffron dhotis perform the elaborate Maha Aarti. The choreography of incense smoke, blowing conch shells, Vedic mantras, and towering flaming brass lamps reflected across hundreds of illuminated boats creates one of the most spellbinding spiritual spectacles on Earth.",
    historicalSignificance:
      "According to ancient legend, Lord Brahma performed the grand ten-horse sacrifice (Dasa-Ashwamedha) here for Lord Shiva. Reconstructed in 1748 by Peshwa Balaji Baji Rao and later enhanced with sandstone steps by Rani Ahilyabai Holkar.",
    howToReach:
      "5-minute walk down from Godowlia crossing (no vehicular traffic zone in evening). Also accessible by boat from all 84 ghats.",
    visitingHours: "Open 24 Hours. Evening Aarti begins at ~6:45 PM (Summer) and ~6:00 PM (Winter)",
    entryFee: "Free on ghat steps; reserved boat seating ranges from ₹200 to ₹800 depending on boat type",
    recommendedDuration: "2 Hours (Arrive by 05:30 PM to secure prime vantage)",
    bestTimeToVisit: "Evening (05:00 PM – 08:00 PM) for the Aarti",
    seasonalInfo: "Spectacular Dev Deepawali festival (Kartik Poornima) when millions of earthen diyas line the steps.",
    photographyRestrictions: "Photography permitted from steps and boats; avoid obstructing priests.",
    nearbyAttractions: ["Shri Kashi Vishwanath Temple", "Manmandir Observatory", "Godowlia Market"],
    googleMapsUrl: "https://maps.google.com/?q=Dashashwamedh+Ghat+Varanasi",
    coordinates: { lat: 25.3072, lng: 83.0105 },
    popularityScore: 99,
    image:
      "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=80",
    tags: ["Ganga Aarti", "Peshwa", "Brahma", "Iconic Ghat", "Vedic Chants"],
    sourceUrl: "https://uptourism.gov.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "vns-assi-ghat",
    slug: "assi-ghat",
    name: "Assi Ghat & Subah-e-Benares",
    destination: "VARANASI",
    category: "GHATS",
    location: "Southern termination of Varanasi Ghats, near Banaras Hindu University",
    shortDescription:
      "The cultural nexus of southern Kashi, home to the dawn Subah-e-Benares classical music, yoga, and vibrant cafe culture.",
    detailedDescription:
      "Situated where the sacred River Assi meets the Ganga, Assi Ghat is beloved by pilgrims, yoga practitioners, scholars, and travelers alike. At sunrise, the Subah-e-Benares cultural program awakens the riverfront with Vedic havan, soulful classical ragas (sitar, flute, vocal), and synchronized sunrise yoga against the golden rays rising over the eastern riverbank.",
    historicalSignificance:
      "Celebrated in Kurma, Padma, and Matsya Puranas. It is believed Goddess Durga rested here after vanquishing the demon brothers Shumbha and Nishumbha, dropping her divine sword (Asi). Saint-poet Goswami Tulsidas famously composed parts of the Ramcharitmanas near this ghat.",
    howToReach:
      "Well connected by auto-rickshaw, cab, or city bus via Lanka or Assi crossing; 15 mins drive from Varanasi Cantt station.",
    visitingHours: "Open 24 Hours. Subah-e-Benares starts at 05:00 AM (Summer) / 05:30 AM (Winter)",
    entryFee: "Free entry and open access to Subah-e-Benares programs",
    recommendedDuration: "2 - 3 Hours at dawn",
    bestTimeToVisit: "Dawn (05:00 AM – 08:00 AM) or late evening for riverside chai",
    seasonalInfo: "Pleasant year-round; sunrise boat rides from Assi are particularly sublime from October to March.",
    photographyRestrictions: "Photography fully permitted; respectful distance advised during morning havan.",
    nearbyAttractions: ["Tulsi Ghat", "Sankat Mochan Temple", "BHU Main Gate", "Durga Kund"],
    googleMapsUrl: "https://maps.google.com/?q=Assi+Ghat+Varanasi",
    coordinates: { lat: 25.2891, lng: 83.0068 },
    popularityScore: 97,
    image:
      "https://images.unsplash.com/photo-1571536802807-30451e3955d8?auto=format&fit=crop&w=1200&q=80",
    tags: ["Subah-e-Benares", "Sunrise Yoga", "Classical Music", "Tulsidas", "Ganga Sangam"],
    sourceUrl: "https://uptourism.gov.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "vns-manikarnika-ghat",
    slug: "manikarnika-ghat",
    name: "Manikarnika Ghat (The Mahashamshana)",
    destination: "VARANASI",
    category: "RELIGIOUS",
    location: "Riverfront between Dashashwamedh and Scindia Ghats",
    shortDescription:
      "The premier cremation ghat of Varanasi, revered as the sacred threshold where Lord Shiva whispers the Taraka Mantra for Moksha.",
    detailedDescription:
      "Manikarnika is regarded as the primary Mahashamshana (Great Cremation Ground) of Hinduism, where funeral pyres have burned continuously without extinguishing for thousands of years. Far from being macabre, devotees view it as a sacred realm of ultimate liberation (Moksha) where the cycle of rebirth ends and the soul attains eternal peace in Lord Shiva's abode.",
    historicalSignificance:
      "According to sacred tradition, Lord Shiva dug a sacred pool (Manikarnika Kund) with his trident for Goddess Parvati, where an earring (manikarnika) fell into the water. Renowned Maratha royals, Holkars, and Peshwas built monumental sandstone structures flanking the ghat.",
    howToReach:
      "Walking distance from Kashi Vishwanath Dham Corridor river gate or via bajra boat from the Ganga.",
    visitingHours: "Accessible 24 Hours daily",
    entryFee: "Free access (Beware of touts asking for wood donation money)",
    recommendedDuration: "45 Minutes - 1 Hour (Observational visit with reverence)",
    bestTimeToVisit: "Passing by boat during sunrise or dusk",
    seasonalInfo: "Operates continuously round the clock across all seasons.",
    photographyRestrictions: "Strictly prohibited to photograph or film cremation pyres out of respect for grieving families.",
    nearbyAttractions: ["Manikarnika Kund", "Scindia Ghat (Leaning Shiva Temple)", "Kashi Vishwanath Corridor"],
    googleMapsUrl: "https://maps.google.com/?q=Manikarnika+Ghat+Varanasi",
    coordinates: { lat: 25.3106, lng: 83.0142 },
    popularityScore: 92,
    image:
      "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80",
    tags: ["Moksha", "Mahashamshana", "Sacred Kund", "Eternal Fire", "Taraka Mantra"],
    sourceUrl: "https://uptourism.gov.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "vns-harishchandra-ghat",
    slug: "harishchandra-ghat",
    name: "Harishchandra Ghat",
    destination: "VARANASI",
    category: "HISTORICAL",
    location: "Riverfront, between Kedar Ghat and Hanuman Ghat",
    shortDescription:
      "Ancient cremation ghat named after legendary King Harishchandra, renowned for his unswerving dedication to truth.",
    detailedDescription:
      "Harishchandra Ghat is the second cremation ghat of Varanasi, steeped in philosophical lore. Here, the legendary King Harishchandra worked as a crematorium assistant to uphold truth and duty after losing his empire. In the late 1980s, India's first electric crematorium was introduced here alongside traditional wood pyres to protect river ecology.",
    historicalSignificance:
      "Mentioned across ancient puranic scriptures as a crucible of truth, righteousness (Satya), and detachment from worldly illusions.",
    howToReach:
      "Accessible by walking from Sonarpura crossing (10 mins) or by boat.",
    visitingHours: "Open 24 Hours",
    entryFee: "Free entry",
    recommendedDuration: "30 - 45 Minutes",
    bestTimeToVisit: "Morning or evening while cruising on the river",
    seasonalInfo: "Functional throughout the year.",
    photographyRestrictions: "Photography strictly prohibited around active funeral pyres.",
    nearbyAttractions: ["Kedar Ghat & Gauri Kedar Temple", "Shivala Ghat", "Chet Singh Fort"],
    googleMapsUrl: "https://maps.google.com/?q=Harishchandra+Ghat+Varanasi",
    coordinates: { lat: 25.2974, lng: 83.0076 },
    popularityScore: 84,
    image:
      "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80",
    tags: ["King Harishchandra", "Satya", "Electric Crematorium", "Puranic Lore"],
    sourceUrl: "https://uptourism.gov.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "vns-namo-ghat",
    slug: "namo-ghat",
    name: "Namo Ghat (Khidkiya Ghat)",
    destination: "VARANASI",
    category: "GHATS",
    location: "Northern riverfront near Rajghat and Malviya Bridge",
    shortDescription:
      "State-of-the-art modernized ghat featuring giant folded-hands 'Namaste' sculptures, open promenades, and helipad facilities.",
    detailedDescription:
      "Namo Ghat represents the striking revitalization of Varanasi's riverfront heritage. Known for its soaring bronze-finish 'Namaste' hand sculptures symbolizing respectful Indian greetings, it boasts wheelchair-accessible ramps, floating gas/CNG boat refueling stations, a sprawling food court, an open-air amphitheater, and dedicated helipad facilities.",
    historicalSignificance:
      "Historically known as Khidkiya Ghat, it served as an ancient gateway into the northern quarters of Kashi near the Rajghat archaeological plateau.",
    howToReach:
      "Direct road access with dedicated vehicle parking near Malviya Bridge; 15 mins from Varanasi Junction (BSB) station.",
    visitingHours: "Open 24 Hours (Food court and activity zone active 07:00 AM – 10:30 PM)",
    entryFee: "₹10 environmental entry fee (Please verify locally)",
    recommendedDuration: "1 - 2 Hours",
    bestTimeToVisit: "Late afternoon & sunset for breeze, illumination, and river views",
    seasonalInfo: "Excellent winter picnic and family spot; illuminated beautifully at night.",
    photographyRestrictions: "Photography permitted; drone flights require administrative clearance.",
    nearbyAttractions: ["Rajghat Plateau", "Malviya Bridge", "Kashi Railway Station", "Adi Keshav Ghat"],
    googleMapsUrl: "https://maps.google.com/?q=Namo+Ghat+Varanasi",
    coordinates: { lat: 25.3283, lng: 83.0336 },
    popularityScore: 91,
    image:
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
    tags: ["Namaste Sculpture", "Modern Ghat", "River Promenade", "CNG Boats", "Amphitheater"],
    sourceUrl: "https://uptourism.gov.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "vns-sarnath-deer-park",
    slug: "sarnath-deer-park",
    name: "Sarnath Deer Park & Archaeological Complex",
    destination: "VARANASI",
    category: "HISTORICAL",
    location: "Sarnath, 10 km northeast of Varanasi city center",
    shortDescription:
      "The sacred deer park where Gautama Buddha taught the Four Noble Truths and set in motion the Wheel of Dharma.",
    detailedDescription:
      "Sarnath (Isipatana) is one of the four principal pilgrimage destinations of world Buddhism. Following his enlightenment under the Bodhi tree in Bodh Gaya, the Buddha walked to Sarnath and delivered his first sermon—the Dhammacakkappavattana Sutta—to his five former ascetic companions. Today, peaceful manicured deer lawns surround ancient monastery foundations, Ashokan columns, and monasteries built by Buddhist nations across Asia.",
    historicalSignificance:
      "Emperor Ashoka visited Sarnath in the 3rd century BCE, erecting monumental stupas and the celebrated Ashoka Lion Capital (now preserved in Sarnath Archaeological Museum), which was adopted as India's National Emblem.",
    howToReach:
      "Easily reached by cab or auto from central Varanasi (approx. 30 minutes drive along Sarnath Road).",
    visitingHours: "Sunrise to Sunset (06:00 AM – 06:00 PM) daily",
    entryFee: "₹25 (Indian citizens), ₹300 (Foreign tourists); Children under 15 free (ASI monument)",
    recommendedDuration: "2 - 3 Hours",
    bestTimeToVisit: "Morning hours (08:00 AM – 11:00 AM) or gentle afternoon sunshine",
    seasonalInfo: "Pleasant from October to March. Buddha Purnima (May) celebrated with grand international festivities.",
    photographyRestrictions: "Non-commercial photography allowed in ruins; monument guidelines apply.",
    nearbyAttractions: ["Dhamek Stupa", "Sarnath Archaeological Museum", "Mulagandha Kuti Vihar", "Thai Temple"],
    googleMapsUrl: "https://maps.google.com/?q=Sarnath+Deer+Park+Varanasi",
    coordinates: { lat: 25.3811, lng: 83.0214 },
    popularityScore: 96,
    image:
      "https://images.unsplash.com/photo-1609137144822-953e34a66a33?auto=format&fit=crop&w=1200&q=80",
    tags: ["Buddhism", "Emperor Ashoka", "Wheel of Dharma", "First Sermon", "Deer Park"],
    sourceUrl: "https://asi.nic.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "vns-dhamek-stupa",
    slug: "dhamek-stupa",
    name: "Dhamek Stupa & Chaukhandi Stupa",
    destination: "VARANASI",
    category: "HISTORICAL",
    location: "Sarnath Archaeological Enclave, Varanasi",
    shortDescription:
      "Colossal 5th-century Gupta-era stone stupa towering 43.6 meters, adorned with intricate geometric and floral carvings.",
    detailedDescription:
      "The Dhamek Stupa stands as an awe-inspiring cylindrical monument of brick and chiseled sandstone marking the exact spot of the Buddha's first teaching. Its lower sandstone frieze features delicate 5th-century Gupta reliefs of swastikas, lotuses, birds, and intricate geometric foliage. Nearby Chaukhandi Stupa marks where the Buddha first reunited with his five disciples.",
    historicalSignificance:
      "Built during the golden age of the Gupta Dynasty in 500 CE to replace an earlier 3rd-century BCE structure commissioned by Emperor Ashoka.",
    howToReach:
      "Located within the central Sarnath Archaeological Park, adjacent to the Ashokan Pillar foundations.",
    visitingHours: "06:00 AM – 06:00 PM daily",
    entryFee: "Covered under the unified Sarnath Archaeological Park ticket (₹25 Indians / ₹300 Foreigners)",
    recommendedDuration: "1 - 1.5 Hours",
    bestTimeToVisit: "October to March; late afternoon light illuminates the stone carvings",
    seasonalInfo: "Open throughout the year in all weather conditions.",
    photographyRestrictions: "Photography permitted from perimeter paths.",
    nearbyAttractions: ["Sarnath Archaeological Museum", "Dharmarajika Stupa ruins", "Ashoka Pillar Base"],
    googleMapsUrl: "https://maps.google.com/?q=Dhamek+Stupa+Sarnath",
    coordinates: { lat: 25.3808, lng: 83.0245 },
    popularityScore: 94,
    image:
      "https://images.unsplash.com/photo-1590766940554-634a7ed41450?auto=format&fit=crop&w=1200&q=80",
    tags: ["Gupta Era", "Dhamek", "Stone Reliefs", "Sacred Stupa", "ASI Monument"],
    sourceUrl: "https://asi.nic.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "vns-ramnagar-fort",
    slug: "ramnagar-fort",
    name: "Ramnagar Fort & Royal Museum",
    destination: "VARANASI",
    category: "HISTORICAL",
    location: "Ramnagar, Eastern Bank of River Ganga (Opposite Assi Ghat)",
    shortDescription:
      "Formidable 18th-century sandstone fortress of the Kashi Naresh (King of Kashi) housing vintage carriages, astronomical clocks, and royal armories.",
    detailedDescription:
      "Perched on the high eastern bank of the Ganga, Ramnagar Fort is a majestic bastion constructed from warm Chunar sandstone. It remains the ancestral home of the Maharaja of Benares (Kashi Naresh). The museum inside (Saraswati Bhawan) displays an eclectic royal collection: gold-embroidered palanquins, vintage American cars, bejeweled ivory carvings, an ornate astronomical clock created in 1852, and rare manuscript editions of Tulsidas's Ramayana.",
    historicalSignificance:
      "Built in 1750 by Kashi Naresh Maharaja Balwant Singh. Famous worldwide for hosting the month-long traditional Ramnagar Ramlila, one of the oldest UNESCO-recognized oral theater traditions in the world.",
    howToReach:
      "Accessible via Ramnagar Bridge by car/auto (25 mins from Lanka/Assi) or across the river by motor boat during dry season.",
    visitingHours: "10:00 AM – 05:00 PM daily",
    entryFee: "₹50 (Indians), ₹300 (Foreign tourists) - Museum ticket (Please verify locally)",
    recommendedDuration: "2 Hours",
    bestTimeToVisit: "Winter months (October to March). September/October during the historic Ramlila",
    seasonalInfo: "During monsoon floods, boat crossings are paused; bridge route remains open.",
    photographyRestrictions: "Photography prohibited inside inner museum galleries; permitted in outer fort courtyards.",
    nearbyAttractions: ["Chunar Fort (30 km away)", "Vyasa Temple inside fort", "Famous Ramnagar Lassi Shop"],
    googleMapsUrl: "https://maps.google.com/?q=Ramnagar+Fort+Varanasi",
    coordinates: { lat: 25.2676, lng: 83.0255 },
    popularityScore: 89,
    image:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
    tags: ["Kashi Naresh", "Royal Armory", "Astronomical Clock", "Ramlila", "Chunar Stone"],
    sourceUrl: "https://uptourism.gov.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "vns-sankat-mochan",
    slug: "sankat-mochan-temple",
    name: "Sankat Mochan Hanuman Temple",
    destination: "VARANASI",
    category: "RELIGIOUS",
    location: "Saket Nagar, Near Assi and Banaras Hindu University",
    shortDescription:
      "Beloved shrine founded by Goswami Tulsidas, renowned for divine solace, fresh besan laddus, and the annual Sangeet Samaroh music festival.",
    detailedDescription:
      "Sankat Mochan (Reliever of Sufferings) is one of the most spiritually vibrant and cherished temples in Varanasi. Established by the revered saint-poet Goswami Tulsidas after he had a divine vision of Lord Hanuman, devotees flock here on Tuesdays and Saturdays to offer sindoor and sacred besan laddus. Every year around Hanuman Jayanti, the temple courtyards host the historic all-night Sankat Mochan Sangeet Samaroh, featuring India's greatest classical maestros.",
    historicalSignificance:
      "Founded in the early 16th century by Goswami Tulsidas, who also composed the Hanuman Chalisa and Ramcharitmanas.",
    howToReach:
      "10 minutes by auto or e-rickshaw from Assi Ghat or Lanka; 20 minutes from Godowlia.",
    visitingHours: "05:00 AM – 12:00 PM and 04:00 PM – 10:00 PM daily (Aartis at 05:00 AM & 09:00 PM)",
    entryFee: "Free entry",
    recommendedDuration: "1 - 1.5 Hours",
    bestTimeToVisit: "Early morning or evenings. Tuesdays and Saturdays draw thousands of local devotees.",
    seasonalInfo: "April brings the world-renowned Sankat Mochan Sangeet Samaroh classical music festival.",
    photographyRestrictions: "Mobile phones and cameras strictly prohibited inside temple gates; free token counters available.",
    nearbyAttractions: ["Durga Kund Mandir", "Tulsi Manas Mandir", "Assi Ghat", "BHU Campus"],
    googleMapsUrl: "https://maps.google.com/?q=Sankat+Mochan+Hanuman+Temple+Varanasi",
    coordinates: { lat: 25.2818, lng: 82.9996 },
    popularityScore: 95,
    image:
      "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80",
    tags: ["Hanuman", "Tulsidas", "Sankat Mochan Sangeet Samaroh", "Besan Laddu", "Bhakti"],
    sourceUrl: "https://uptourism.gov.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "vns-durga-kund",
    slug: "durga-kund-temple",
    name: "Shri Durga Kund Temple (Monkey Temple)",
    destination: "VARANASI",
    category: "RELIGIOUS",
    location: "Durga Kund Road, Bhelupur, Varanasi",
    shortDescription:
      "Vivid red 18th-century Nagara-style temple dedicated to Goddess Durga, built beside a sacred rectangular water kund.",
    detailedDescription:
      "Painted in striking vermilion red, the historic Durga Mandir was built by the Queen of Natore (Rani Bhabani of Bengal) in the 18th century. Featuring multi-tiered spires in the classical North Indian Nagara style, the temple houses an idol of Goddess Durga believed to have self-manifested (Swayambhu). It adjoins Durga Kund, a large stone-stepped water reservoir once directly fed by the river.",
    historicalSignificance:
      "Built in 1760 by Rani Bhabani of Natore. Mentioned in the Kashi Khanda of Skanda Purana as one of the guardian deities protecting Kashi from the south.",
    howToReach:
      "Located on the main Durga Kund arterial road, easily accessible by auto/taxi from Lanka or Godowlia (10 mins).",
    visitingHours: "05:00 AM – 11:00 PM daily",
    entryFee: "Free entry",
    recommendedDuration: "45 Minutes - 1 Hour",
    bestTimeToVisit: "Morning or evening aarti hours. Navratri (Chaitra and Sharad) witness fervent celebrations.",
    seasonalInfo: "Heavy crowds during both Navratri festivals and Shravan Tuesdays.",
    photographyRestrictions: "Photography prohibited inside inner sanctum; permitted in outer courtyard.",
    nearbyAttractions: ["Tulsi Manas Mandir (adjacent)", "Sankat Mochan Temple", "Assi Ghat"],
    googleMapsUrl: "https://maps.google.com/?q=Durga+Temple+Durga+Kund+Varanasi",
    coordinates: { lat: 25.2882, lng: 82.9993 },
    popularityScore: 90,
    image:
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
    tags: ["Shakti", "Durga", "Rani Bhabani", "Durga Kund", "Nagara Architecture"],
    sourceUrl: "https://uptourism.gov.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "vns-tulsi-manas",
    slug: "tulsi-manas-mandir",
    name: "Tulsi Manas Mandir",
    destination: "VARANASI",
    category: "RELIGIOUS",
    location: "Durgakund Road, adjacent to Durga Mandir",
    shortDescription:
      "Modern white marble temple whose walls are engraved with the complete Ramcharitmanas, featuring automated mechanical puppet dioramas.",
    detailedDescription:
      "Erected in pure white Makrana marble in 1964, Tulsi Manas Mandir stands on the consecrated ground where saint Tulsidas is believed to have penned the Awadhi epic Shri Ramcharitmanas. The entire text of the epic is intricately carved onto the marble walls. The second floor features automated mechanical puppet dioramas depicting famous scenes from the Ramayana.",
    historicalSignificance:
      "Consecrated in 1964 by the Birla family to honor the literary and spiritual heritage of Goswami Tulsidas's Awadhi composition that made the Ramayana accessible to all people.",
    howToReach:
      "Directly opposite Durga Kund Temple; 10 mins by auto from Assi Ghat.",
    visitingHours: "05:30 AM – 12:00 PM and 03:30 PM – 09:00 PM daily",
    entryFee: "Free entry to main temple; nominal ₹10 entry to second-floor puppet museum (Please verify locally)",
    recommendedDuration: "1 Hour",
    bestTimeToVisit: "Morning or late afternoon; tranquil gardens surrounding temple provide quiet respite",
    seasonalInfo: "Ram Navami and Diwali celebrated with special illuminations.",
    photographyRestrictions: "Photography allowed in gardens and courtyard; prohibited inside central prayer hall.",
    nearbyAttractions: ["Durga Kund Mandir", "Sankat Mochan Temple", "Tridev Mandir"],
    googleMapsUrl: "https://maps.google.com/?q=Tulsi+Manas+Mandir+Varanasi",
    coordinates: { lat: 25.2889, lng: 82.9982 },
    popularityScore: 88,
    image:
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
    tags: ["Tulsidas", "Ramcharitmanas", "White Marble", "Mechanical Puppets", "Ramayana"],
    sourceUrl: "https://uptourism.gov.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "vns-kal-bhairav",
    slug: "kal-bhairav-temple",
    name: "Shri Kal Bhairav Temple (Kotwal of Kashi)",
    destination: "VARANASI",
    category: "RELIGIOUS",
    location: "Visheshwarganj, North-Central Varanasi",
    shortDescription:
      "The fierce guardian deity and celestial police officer (Kotwal) of Kashi, whose divine blessing is mandatory for all pilgrims.",
    detailedDescription:
      "Lord Kal Bhairav is revered as the fierce manifestation of Lord Shiva and the guardian police chief (Kotwal) of Varanasi. According to deep-rooted local belief, nobody can reside or stay peacefully in Kashi without seeking Kal Bhairav's permission and blessing. Pilgrims tie sacred black protective threads (Ganda) blessed at this shrine around their wrists.",
    historicalSignificance:
      "One of the oldest surviving Shiva-Bhairav shrines in Kashi. Built in its present form by King Bhadrasen and later expanded during Maratha patronage in the 17th century.",
    howToReach:
      "Located in the bustling Visheshwarganj area; best reached by walking 5 minutes from Maidagin crossing.",
    visitingHours: "05:00 AM – 01:30 PM and 04:30 PM – 10:30 PM daily",
    entryFee: "Free entry",
    recommendedDuration: "45 Minutes - 1 Hour",
    bestTimeToVisit: "Early morning to avoid long alleyway queues. Sundays and Tuesdays see heightened devotee footfalls.",
    seasonalInfo: "Bhairav Ashtami (winter) celebrated with grand night-long aartis.",
    photographyRestrictions: "Photography prohibited inside the sanctum.",
    nearbyAttractions: ["Mrityunjay Mahadev Temple", "Dandapani Temple", "Kashi Vishwanath Corridor (1 km)"],
    googleMapsUrl: "https://maps.google.com/?q=Kaal+Bhairav+Temple+Varanasi",
    coordinates: { lat: 25.3168, lng: 83.0135 },
    popularityScore: 93,
    image:
      "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80",
    tags: ["Kotwal of Kashi", "Bhairav", "Black Thread", "Protection", "Ancient Kashi"],
    sourceUrl: "https://uptourism.gov.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "vns-bhu-bharat-kala-bhavan",
    slug: "bhu-bharat-kala-bhavan",
    name: "Banaras Hindu University & Bharat Kala Bhavan",
    destination: "VARANASI",
    category: "CULTURAL",
    location: "Semi-circular BHU Main Campus, Lanka, Southern Varanasi",
    shortDescription:
      "Asia's largest residential university campus spanning 1,300 tree-shaded acres, home to the New Vishwanath Temple (VT) and Bharat Kala Bhavan museum.",
    detailedDescription:
      "Founded in 1916 by visionary nationalist Mahamana Pandit Madan Mohan Malaviya, BHU is an oasis of calm, tree-shaded avenues and grand Indo-Saracenic buildings. In the center rises the towering 77-meter marble spire of the New Vishwanath Temple (Birla Temple). The prestigious Bharat Kala Bhavan university museum houses over 100,000 priceless artifacts including Mughal miniature paintings, Gandhara Buddhist sculptures, ancient terracotta, and antique Banarasi textiles.",
    historicalSignificance:
      "Established during India's independence movement to blend ancient Indian wisdom with modern scientific education. The museum was curated with guidance from Rabindranath Tagore and Rai Krishnadasa.",
    howToReach:
      "Direct auto/cab access to BHU Main Gate (Lanka Gate); internal university campus is walkable or traversed by electric rickshaws.",
    visitingHours:
      "Campus open all day. Bharat Kala Bhavan: 10:30 AM – 04:30 PM (Closed Sundays, university holidays, and Saturdays during summer)",
    entryFee: "Campus & New Vishwanath Temple: Free. Bharat Kala Bhavan: ₹20 (Indians), ₹300 (Foreigners) (Please verify locally)",
    recommendedDuration: "2 - 3 Hours",
    bestTimeToVisit: "Morning or mid-day (October to March). Early evening at the New VT temple for campus cold coffee.",
    seasonalInfo: "Spring (February-March) when campus semal and gulmohar trees are in vibrant bloom.",
    photographyRestrictions: "Photography prohibited inside Bharat Kala Bhavan galleries; permitted in campus grounds and temple courtyard.",
    nearbyAttractions: ["New Vishwanath Temple (Birla Mandir)", "Assi Ghat (2 km away)", "Sir Sunderlal Hospital Heritage Wing"],
    googleMapsUrl: "https://maps.google.com/?q=Bharat+Kala+Bhavan+BHU+Varanasi",
    coordinates: { lat: 25.2677, lng: 82.9913 },
    popularityScore: 87,
    image:
      "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80",
    tags: ["BHU", "Madan Mohan Malaviya", "Miniature Paintings", "Birla Temple", "Indo-Saracenic"],
    sourceUrl: "https://bhu.ac.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "vns-silk-markets",
    slug: "banarasi-silk-markets",
    name: "Banarasi Silk Weaving Quarters & Markets (Chowk & Thatheri Bazar)",
    destination: "VARANASI",
    category: "CULTURAL",
    location: "Chowk, Thatheri Bazar, Madanpura and Peeli Kothi, Varanasi",
    shortDescription:
      "Centuries-old handloom weaver settlements producing world-famous GI-tagged pure silk sarees woven with real gold and silver zari.",
    detailedDescription:
      "The handloom silk weaving legacy of Varanasi is an intangible cultural marvel. In the narrow alleys of Madanpura, Peeli Kothi, and Chowk, master weavers (Ansaris) operate jacquard and pit looms passing shuttles of mulberry silk and electroplated gold zari. A visit to these quarters lets travelers witness the painstaking months of craftsmanship behind authentic Katan, Tanchoi, and Jangla sarees before purchasing directly from weaver cooperatives.",
    historicalSignificance:
      "Mentioned in Buddhist texts and the Rigveda. Flourished under Mughal royal patronage when Persian floral motifs (butidar, paisley, shikargah) blended with sacred Hindu kalash and bel designs.",
    howToReach:
      "Centrally located near Godowlia and Chowk; best explored on foot or cycle-rickshaw due to narrow heritage alleys.",
    visitingHours: "10:30 AM – 08:30 PM (Most weaver quarters and shops closed on Sundays)",
    entryFee: "Free access to markets and weaver cooperatives",
    recommendedDuration: "2 - 3 Hours",
    bestTimeToVisit: "Afternoon hours (02:00 PM – 06:00 PM)",
    seasonalInfo: "Peak wedding shopping seasons in winter (October through February).",
    photographyRestrictions: "Weavers generally welcome respectful photography of looms; ask permission before filming.",
    nearbyAttractions: ["Kashi Vishwanath Corridor", "Thatheri Bazar Brass Market", "Kachori Gali"],
    googleMapsUrl: "https://maps.google.com/?q=Chowk+Varanasi",
    coordinates: { lat: 25.3121, lng: 83.0118 },
    popularityScore: 91,
    image:
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=80",
    tags: ["GI Tagged", "Handloom Silk", "Zari Embroidery", "Katan Saree", "Weaver Cooperative"],
    sourceUrl: "https://uptourism.gov.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "vns-food-attractions",
    slug: "banarasi-food-attractions",
    name: "Banarasi Culinary Trail (Kachori Gali, Deena Chaat & Winter Malaiyo)",
    destination: "VARANASI",
    category: "CULTURAL",
    location: "Kachori Gali (near Vishwanath Temple), Dashashwamedh, Godowlia, and Thatheri Bazar",
    shortDescription:
      "Legendary culinary institutions serving crisp hing kachoris, zesty Tamatar Chaat, clay-pot rabdi lassi, and the ethereal winter froth sweet Malaiyo.",
    detailedDescription:
      "Varanasi's street food is an art form rooted in pure ghee, freshly ground roasted spices, and zero-onion-garlic sattvic mastery. The dawn culinary ritual begins in Kachori Gali with crisp urad dal kachoris served with spicy aloo-chana curry and sweet jalebis. Evenings come alive around Godowlia with piping hot Banarasi Tamatar Chaat (mashed spiced tomatoes simmered in sugar syrup) at Kashi Chat Bhandar and Deena Chaat. In winter, Thatheri Bazar serves the legendary Malaiyo—a delicate milk froth infused with saffron, pistachios, and dew drops.",
    historicalSignificance:
      "Centuries-old family halwai traditions passed down over 4 to 6 generations. Praised by travelers from Mark Twain to modern food scholars as the purest reflection of sacred Indian culinary culture.",
    howToReach:
      "Walkable from Godowlia crossing and the inner alleys of Kashi Vishwanath temple.",
    visitingHours:
      "Kachori & Jalebi: 06:00 AM – 10:30 AM; Evening Chaat & Lassi: 04:00 PM – 10:30 PM daily",
    entryFee: "Food items typically range from ₹40 to ₹120 per portion",
    recommendedDuration: "1.5 - 2 Hours",
    bestTimeToVisit: "Morning (07:00 AM – 09:30 AM) for Kachoris; Evening (05:30 PM – 09:00 PM) for Chaat and Lassi",
    seasonalInfo: "Malaiyo sweet is available exclusively in winter months (late November to February).",
    photographyRestrictions: "Photography fully welcomed by shop owners.",
    nearbyAttractions: ["Kashi Vishwanath Temple", "Dashashwamedh Ghat", "Chowk Bazar"],
    googleMapsUrl: "https://maps.google.com/?q=Kashi+Chat+Bhandar+Godowlia+Varanasi",
    coordinates: { lat: 25.3093, lng: 83.0078 },
    popularityScore: 94,
    image:
      "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=1200&q=80",
    tags: ["Malaiyo", "Tamatar Chaat", "Kachori Gali", "Sattvic", "Claypot Lassi"],
    sourceUrl: "https://uptourism.gov.in",
    lastVerified: "2026-10-15",
  },

  // ==========================================
  // MIRZAPUR ATTRACTIONS (11 Major Places)
  // ==========================================
  {
    id: "mzp-vindhyavasini-temple",
    slug: "maa-vindhyavasini-temple",
    name: "Maa Vindhyavasini Devi Temple",
    destination: "MIRZAPUR",
    category: "RELIGIOUS",
    location: "Vindhyachal Dham, 8 km from Mirzapur city on bank of River Ganga",
    shortDescription:
      "Paramount Shaktipeeth where Goddess Mahalakshmi is worshipped as Kajala Devi; anchor of the sacred Trikon Parikrama.",
    detailedDescription:
      "Maa Vindhyavasini Temple is one of the most revered centers of Shakti worship in India. Situated directly on the sacred banks of the Ganga where it kisses the Vindhyan hills, the temple enshrines Goddess Durga as Kajala Devi. Uniquely, unlike other Shaktipeeths where body parts of Sati fell, this is believed to be the permanent earthly residence where the Goddess manifested to protect the universe.",
    historicalSignificance:
      "Extensively celebrated in the Durga Saptashati and Markandeya Purana. King Vikramaditya and countless historic rulers made royal pilgrimages here. The newly developed Vindhya Corridor has dramatically enhanced pilgrim darshan facilities.",
    howToReach:
      "8 km from Mirzapur Railway Station (MZP); 65 km from Varanasi via NH-19 and Mirzapur Road. Shared autos and private cabs operate frequently from Varanasi.",
    visitingHours: "04:00 AM – 11:30 PM daily (Closes briefly for afternoon bhog 12:00 PM – 01:30 PM)",
    entryFee: "Free general darshan. VIP/Sugam passes available through temple trust administration (Please verify locally)",
    recommendedDuration: "2 - 3 Hours",
    bestTimeToVisit: "Morning (06:00 AM – 09:00 AM) or early evening",
    seasonalInfo: "Peak festivities during Chaitra (March/April) and Ashwin (October) Navratri Melas with millions of pilgrims.",
    photographyRestrictions: "Photography strictly prohibited inside inner sanctum.",
    nearbyAttractions: ["Ashtabhuja Temple", "Kali Khoh", "Sita Kund", "Pakka Ghat"],
    googleMapsUrl: "https://maps.google.com/?q=Maa+Vindhyavasini+Temple+Vindhyachal",
    coordinates: { lat: 25.1633, lng: 82.5028 },
    popularityScore: 98,
    image:
      "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80",
    tags: ["Shaktipeeth", "Vindhya Corridor", "Trikon Parikrama", "Kajala Devi", "Navratri Mela"],
    sourceUrl: "https://mirzapur.nic.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "mzp-ashtabhuja-temple",
    slug: "ashtabhuja-temple",
    name: "Maa Ashtabhuja Temple & Mountain Ropeway",
    destination: "MIRZAPUR",
    category: "RELIGIOUS",
    location: "Vindhya Hilltop, 3 km from Vindhyavasini Temple",
    shortDescription:
      "Hilltop shrine dedicated to the eight-armed sister of Lord Krishna (Mahasaraswati), connected by modern passenger ropeway.",
    detailedDescription:
      "Perched gracefully atop a scenic Vindhyan hillock, Ashtabhuja Temple is dedicated to Goddess Mahasaraswati. The deity is worshipped as the divine daughter of Yashoda who slipped from the clutches of demon King Kansa and took refuge on this hilltop. A modern cable ropeway glides up the hillside, offering breathtaking panoramic vistas of the Ganga plain and dense Vindhyan scrub forests.",
    historicalSignificance:
      "Second vital station of the sacred Trikon Parikrama (triangle circumambulation) representing the Saraswati energy of wisdom.",
    howToReach:
      "3 km from Vindhyachal town. Reach the hill base by auto or private cab, then ascend via steps or modern ropeway.",
    visitingHours: "05:00 AM – 09:00 PM daily",
    entryFee: "Temple entry free. Ropeway two-way ticket approx. ₹60 - ₹80 per person (Please verify locally)",
    recommendedDuration: "1 - 1.5 Hours",
    bestTimeToVisit: "Morning hours or late afternoon to enjoy sunset over the Vindhyan range",
    seasonalInfo: "Particularly scenic during monsoon and winter months when surrounding greenery is lush.",
    photographyRestrictions: "Photography allowed around hilltop promenade and ropeway; prohibited in sanctum.",
    nearbyAttractions: ["Kali Khoh", "Sita Kund", "Maa Vindhyavasini Temple", "Bhairav Kund"],
    googleMapsUrl: "https://maps.google.com/?q=Ashtabhuja+Temple+Vindhyachal",
    coordinates: { lat: 25.1504, lng: 82.5152 },
    popularityScore: 92,
    image:
      "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80",
    tags: ["Trikon Parikrama", "Ropeway", "Mahasaraswati", "Hilltop Shrine", "Vindhya Vista"],
    sourceUrl: "https://mirzapur.nic.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "mzp-kali-khoh",
    slug: "kali-khoh",
    name: "Maa Kali Khoh Cave Shrine",
    destination: "MIRZAPUR",
    category: "RELIGIOUS",
    location: "Base of Vindhya Hill, 2 km from Ashtabhuja Temple",
    shortDescription:
      "Mystical ancient cave temple dedicated to Goddess Mahakali nestled in a natural rock ravine.",
    detailedDescription:
      "Nestled inside a secluded rocky ravine at the base of the hill, Kali Khoh (literally 'Cave of Kali') is the third pillar of the Trikon Parikrama, dedicated to Goddess Mahakali. The sanctum is housed within an authentic natural cave where oil lamps cast flickering shadows over ancient sculpted rock walls. The atmosphere is deeply meditative and revered by tantric seekers and pilgrims alike.",
    historicalSignificance:
      "Completes the triad of Mahalakshmi (Vindhyavasini), Mahasaraswati (Ashtabhuja), and Mahakali (Kali Khoh) representing the cosmic energies of creation, preservation, and dissolution.",
    howToReach:
      "Located on the road connecting Vindhyachal town with Ashtabhuja hill; accessible by auto, taxi, or walking trail.",
    visitingHours: "05:00 AM – 08:30 PM daily",
    entryFee: "Free entry",
    recommendedDuration: "45 Minutes",
    bestTimeToVisit: "Daytime (07:00 AM – 05:00 PM)",
    seasonalInfo: "Monsoon streams flow alongside the rock ravine, creating a cool microclimate.",
    photographyRestrictions: "Photography prohibited inside the natural cave sanctum.",
    nearbyAttractions: ["Ashtabhuja Temple", "Maa Vindhyavasini Temple", "Gerua Talab"],
    googleMapsUrl: "https://maps.google.com/?q=Kali+Khoh+Temple+Vindhyachal",
    coordinates: { lat: 25.1542, lng: 82.5115 },
    popularityScore: 89,
    image:
      "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=1200&q=80",
    tags: ["Cave Temple", "Mahakali", "Trikon Parikrama", "Rock Ravine", "Tantric Heritage"],
    sourceUrl: "https://mirzapur.nic.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "mzp-sita-kund",
    slug: "sita-kund",
    name: "Sita Kund & Perennial Springs",
    destination: "MIRZAPUR",
    category: "NATURE",
    location: "Vindhya foothills, near Ashtabhuja Temple trail, Vindhyachal",
    shortDescription:
      "Sacred crystal-clear natural hillside pool associated with Goddess Sita's exile in the Vindhyan forests.",
    detailedDescription:
      "Sita Kund is an ancient natural freshwater spring nestled amidst rocky boulders and green shrubbery. According to local lore, when Goddess Sita felt thirsty while passing through the Vindhyan wilderness with Lord Rama and Lakshmana, Lakshmana pierced the rock with an arrow, creating a perennial natural sweet spring that flows unceasingly through the stone.",
    historicalSignificance:
      "Sacred stop along the historic Ramayana pilgrimage circuit through Uttar Pradesh and the Vindhyas.",
    howToReach:
      "Accessible by vehicle up to the parking zone, followed by an easy 5-minute walk down stone steps.",
    visitingHours: "06:00 AM – 06:00 PM daily",
    entryFee: "Free entry",
    recommendedDuration: "45 Minutes",
    bestTimeToVisit: "Morning hours (07:00 AM – 11:00 AM) or gentle late afternoon",
    seasonalInfo: "Spring flow is freshest and fullest during and after the monsoon (July to January).",
    photographyRestrictions: "Photography permitted.",
    nearbyAttractions: ["Ashtabhuja Temple", "Kali Khoh", "Maa Vindhyavasini Temple"],
    googleMapsUrl: "https://maps.google.com/?q=Sita+Kund+Vindhyachal+Mirzapur",
    coordinates: { lat: 25.1485, lng: 82.5188 },
    popularityScore: 82,
    image:
      "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1200&q=80",
    tags: ["Ramayana", "Perennial Spring", "Freshwater Pool", "Vindhya Hills", "Pilgrimage"],
    sourceUrl: "https://mirzapur.nic.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "mzp-chunar-fort",
    slug: "chunar-fort",
    name: "Historic Chunar Sandstone Fort",
    destination: "MIRZAPUR",
    category: "HISTORICAL",
    location: "Chunar, Mirzapur District (35 km from Varanasi along River Ganga)",
    shortDescription:
      "Legendary riverfront sandstone citadel perched high on a rocky bluff, home to Vikramaditya's throne, Sher Shah Suri's barracks, and Warren Hastings's pavilion.",
    detailedDescription:
      "Rising commandingly from a promontory above a dramatic horseshoe bend in River Ganga, Chunar Fort is one of the most impregnable and historically layered fortresses in northern India. Built of famous golden Chunar sandstone, its battlements preserve the throne room of King Vikramaditya, an ancient solar sundial, the historic Sonwa Mandap pavilion, secret subterranean escape tunnels, and the cliff-hanging British Governor-General's residency where Warren Hastings took shelter during the 1781 Benares rebellion.",
    historicalSignificance:
      "Strategically held by Babur, Sher Shah Suri, Emperor Akbar, the Nawabs of Awadh, and the British East India Company. Renowned also for being the prime source of sandstone used in Ashokan pillars and the Kashi Vishwanath Corridor.",
    howToReach:
      "35 km from Varanasi (approx. 1 hour drive via Varanasi-Chunar Road); 40 km from Mirzapur city. Regular passenger trains and buses connect to Chunar Junction.",
    visitingHours: "08:00 AM – 05:00 PM daily",
    entryFee: "₹20 (Indian citizens), ₹200 (Foreign tourists) (Please verify locally)",
    recommendedDuration: "2 - 3 Hours",
    bestTimeToVisit: "October to March for cool pleasant exploration of the open-air battlements",
    seasonalInfo: "Dramatic monsoon views of the swollen Ganga river winding beneath the fort cliffs.",
    photographyRestrictions: "Photography permitted in open ramparts; restrictions apply near specialized security zones.",
    nearbyAttractions: ["Chunar Terracotta Pottery Village", "Dargah of Shah Qasim Sulaiman", "Ganga Riverside Ghats"],
    googleMapsUrl: "https://maps.google.com/?q=Chunar+Fort+Mirzapur",
    coordinates: { lat: 25.1238, lng: 82.8753 },
    popularityScore: 96,
    image:
      "https://images.unsplash.com/photo-1590766940554-634a7ed41450?auto=format&fit=crop&w=1200&q=80",
    tags: ["Sher Shah Suri", "Warren Hastings", "Chunar Sandstone", "Ganga Viewpoint", "Vikramaditya"],
    sourceUrl: "https://uptourism.gov.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "mzp-wyndham-falls",
    slug: "wyndham-falls",
    name: "Wyndham Falls (Windom Falls)",
    destination: "MIRZAPUR",
    category: "NATURE",
    location: "Vindhyan plateau, 14 km south of Mirzapur city",
    shortDescription:
      "Cascading stepped waterfall dropping across rocky stone ledges into serene forest pools, named after British collector Windom.",
    detailedDescription:
      "Named after former British district collector Windom who developed it as a scenic retreat, Wyndham Falls is one of Mirzapur's most accessible and picturesque natural cascades. The stream tumbles over wide natural sandstone shelves surrounded by dense kaimur scrub forest, creating safe shallow wading pools and shaded family picnic areas under towering mahua and neem trees.",
    historicalSignificance:
      "Developed in the early 20th century as a hill sanatorium and forest retreat for officials stationed along the East Indian Railway line.",
    howToReach:
      "14 km from Mirzapur city center along the Mirzapur-Ghorawal road (approx. 25 mins by private cab or auto).",
    visitingHours: "08:00 AM – 05:30 PM daily (Entry restricted after dark)",
    entryFee: "₹30 per person; ₹50 parking fee for vehicles (Please verify locally)",
    recommendedDuration: "2 - 3 Hours",
    bestTimeToVisit: "August to December (Post-monsoon water flow is clean, clear and plentiful)",
    seasonalInfo: "Heavy flow during peak monsoon (July-August); crystal clear pools through winter.",
    photographyRestrictions: "Photography allowed. Follow designated trails; do not climb wet slippery boulders.",
    nearbyAttractions: ["Tanda Falls (4 km away)", "Sirsi Dam (25 km away)", "Mirzapur Clock Tower"],
    googleMapsUrl: "https://maps.google.com/?q=Windom+Falls+Mirzapur",
    coordinates: { lat: 25.0422, lng: 82.5694 },
    popularityScore: 93,
    image:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
    tags: ["Waterfalls", "Forest Picnic", "Nature Trail", "Vindhya Hills", "Family Retreat"],
    sourceUrl: "https://mirzapur.nic.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "mzp-tanda-falls",
    slug: "tanda-falls",
    name: "Tanda Falls & Tanda Dam Reserve",
    destination: "MIRZAPUR",
    category: "NATURE",
    location: "14 km south of Mirzapur, near Wyndham Falls",
    shortDescription:
      "Tranquil natural cascade and adjacent irrigation reservoir renowned for winter migratory birds and serene sunsets.",
    detailedDescription:
      "Located just a short distance from Wyndham Falls, Tanda Falls is formed by natural mountain streams cascading over stepped rock formations. Adjacent to the falls lies the vast Tanda Dam reservoir, built across the rocky plateau. During winter months, the calm water body attracts migratory birds including pintails, teals, and bar-headed geese, making it a peaceful sanctuary for birdwatchers and nature photographers.",
    historicalSignificance:
      "The masonry dam was engineered during the British colonial period to supply irrigation water to arid plateau villages.",
    howToReach:
      "Easily combined in the same excursion as Wyndham Falls (14 km from Mirzapur city).",
    visitingHours: "08:00 AM – 05:30 PM daily",
    entryFee: "₹20 per person (Please verify locally)",
    recommendedDuration: "1.5 - 2 Hours",
    bestTimeToVisit: "August to February (Lush water flow in autumn; migratory birds in winter)",
    seasonalInfo: "Flow diminishes in dry summer months (April to June).",
    photographyRestrictions: "Photography permitted throughout the open eco-park area.",
    nearbyAttractions: ["Wyndham Falls", "Khajuri Dam", "Vindhyachal Dham"],
    googleMapsUrl: "https://maps.google.com/?q=Tanda+Falls+Mirzapur",
    coordinates: { lat: 25.0381, lng: 82.5812 },
    popularityScore: 88,
    image:
      "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=1200&q=80",
    tags: ["Birdwatching", "Water Reservoir", "Eco Park", "Sunset Point", "Monsoon Falls"],
    sourceUrl: "https://mirzapur.nic.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "mzp-lakhaniya-dari",
    slug: "lakhaniya-dari",
    name: "Lakhaniya Dari Canyon & Waterfalls",
    destination: "MIRZAPUR",
    category: "ADVENTURE",
    location: "Ahraura, Mirzapur District (45 km from Varanasi / 40 km from Mirzapur city)",
    shortDescription:
      "Spectacular dramatic canyon trek leading through towering sandstone cliffs, prehistoric rock art, and cascading emerald waterfalls.",
    detailedDescription:
      "Lakhaniya Dari is without doubt the crown jewel of Mirzapur's wild natural beauty. Situated near Ahraura, the adventure begins with a scenic 1.5 km boulder trek through a dramatic canyon flanked by towering sandstone gorges. At the head of the canyon, mountain streams plummet over 100 feet into crystal-clear emerald rock pools. Ancient rock shelters along the gorge preserve prehistoric cave paintings dating back over 3,000 years.",
    historicalSignificance:
      "Archaeological surveys have documented Mesolithic and Neolithic petroglyphs and prehistoric hunting scenes painted in hematite pigment along the canyon overhangs.",
    howToReach:
      "45 km from Varanasi along Varanasi-Shaktinagar Road (approx. 1 hour 15 mins drive); 40 km from Mirzapur. Safe paved parking available at Ahraura base.",
    visitingHours: "07:00 AM – 04:30 PM (Entry strictly closed after 04:30 PM for forest safety)",
    entryFee: "₹50 environmental management fee (Please verify locally)",
    recommendedDuration: "3 - 5 Hours (Half-day trekking adventure)",
    bestTimeToVisit: "August to December (Magnificent post-monsoon water volume and safe trekking)",
    seasonalInfo:
      "During torrential monsoon downpours, flash floods can occur; heed forest department warnings and avoid venturing deep into water.",
    photographyRestrictions: "Photography permitted. Sturdy trekking footwear strongly advised for wet riverbed boulders.",
    nearbyAttractions: ["Ahraura Dam", "Chunar Fort (25 km away)", "Siddhnath Ki Dari"],
    googleMapsUrl: "https://maps.google.com/?q=Lakhaniya+Dari+Waterfalls+Ahraura+Mirzapur",
    coordinates: { lat: 25.0118, lng: 82.9724 },
    popularityScore: 97,
    image:
      "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1200&q=80",
    tags: ["Canyon Trek", "Rock Art", "Wild Waterfall", "Adventure", "Emerald Pool"],
    sourceUrl: "https://mirzapur.nic.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "mzp-jirgo-falls",
    slug: "jirgo-falls",
    name: "Jirgo Dam Reservoir & Falls",
    destination: "MIRZAPUR",
    category: "NATURE",
    location: "Near Chunar, Mirzapur District (14 km south of Chunar)",
    shortDescription:
      "Expansive earthen dam reservoir surrounded by rocky hill ranges, creating scenic monsoon overflow cascades.",
    detailedDescription:
      "Jirgo Dam is a scenic multi-purpose water reservoir built across the Jirgo River amidst the southern Vindhyan escarpments. During the rainy season, surplus water cascades over the masonry spillways, forming dramatic artificial falls that attract day-trippers and campers seeking pristine open water, solitude, and scenic views of the distant hills.",
    historicalSignificance:
      "Engineered in the 1950s under Uttar Pradesh's first Five-Year Plan to transform the agricultural economy of the Chunar and Mirzapur plains.",
    howToReach:
      "14 km south of Chunar town via Chunar-Marihan Road; easily accessible by car or motorcycle.",
    visitingHours: "07:00 AM – 05:30 PM daily",
    entryFee: "Free access (Please verify locally)",
    recommendedDuration: "1.5 - 2 Hours",
    bestTimeToVisit: "July to November during reservoir overflow and cool autumn weather",
    seasonalInfo: "Spillway cascades active predominantly during monsoon months.",
    photographyRestrictions: "Photography allowed around reservoir embankment.",
    nearbyAttractions: ["Chunar Fort", "Lakhaniya Dari", "Ahraura Reservoir"],
    googleMapsUrl: "https://maps.google.com/?q=Jirgo+Dam+Mirzapur",
    coordinates: { lat: 25.0456, lng: 82.8872 },
    popularityScore: 81,
    image:
      "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80",
    tags: ["Dam Reservoir", "Scenic Hills", "Monsoon Spillway", "Chunar Countryside"],
    sourceUrl: "https://mirzapur.nic.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "mzp-sirsi-falls",
    slug: "sirsi-falls",
    name: "Sirsi Dam & Waterfalls",
    destination: "MIRZAPUR",
    category: "NATURE",
    location: "45 km south of Mirzapur city on the Mirzapur-Rewa Road",
    shortDescription:
      "Majestic stepped waterfall plunging into deep stone gorges, flanked by Sirsi Dam reservoir.",
    detailedDescription:
      "Sirsi Dam & Falls is one of the most picturesque hydrological landmarks of the Vindhyan plateau. Situated approximately 45 km south of Mirzapur, the river plunges over rocky ledges into a deep ravine, creating misty spray and thunderous acoustics during the post-monsoon season. Surrounded by deciduous forest, it is a favored weekend camping and excursion destination.",
    historicalSignificance:
      "Built in 1958 across the Sirsi River, serving as a critical irrigation and flood mitigation anchor for eastern Uttar Pradesh.",
    howToReach:
      "45 km from Mirzapur city along the well-paved SH-5; best visited by private cab or SUV.",
    visitingHours: "08:00 AM – 05:00 PM daily",
    entryFee: "Free entry (Please verify locally)",
    recommendedDuration: "2 - 3 Hours",
    bestTimeToVisit: "August to January (Post-monsoon water flow)",
    seasonalInfo: "Heavy water discharge during August-September; tranquil camping scenery in winter.",
    photographyRestrictions: "Photography permitted; exercise caution along rocky canyon edges.",
    nearbyAttractions: ["Wyndham Falls", "Tanda Falls", "Meja Dam"],
    googleMapsUrl: "https://maps.google.com/?q=Sirsi+Dam+Mirzapur",
    coordinates: { lat: 24.8988, lng: 82.4988 },
    popularityScore: 86,
    image:
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
    tags: ["Sirsi Dam", "Canyon Waterfall", "Plateau Nature", "Vindhyan Forest"],
    sourceUrl: "https://mirzapur.nic.in",
    lastVerified: "2026-10-15",
  },
  {
    id: "mzp-pakka-ghat",
    slug: "pakka-ghat",
    name: "Pakka Ghat & Mirzapur Riverfront",
    destination: "MIRZAPUR",
    category: "GHATS",
    location: "River Ganga bank, Central Mirzapur city",
    shortDescription:
      "Carved Chunar sandstone riverfront steps featuring ornate colonial and Maratha stone canopies (chhatris).",
    detailedDescription:
      "Pakka Ghat is Mirzapur's most historic and architectural riverfront landmark. Built entirely of fine-grained local Chunar sandstone, the ghat features intricately carved arches, royal memorial chhatris (pavilions), and steps dipping gently into the Ganga. In the evening, local devotees perform tranquil aartis far away from the commercial hustle of big tourist centers.",
    historicalSignificance:
      "Constructed during the 19th century by prosperous brass merchants and Maratha benefactors who made Mirzapur one of north India's premier inland river ports.",
    howToReach:
      "Located in the heart of Mirzapur city; 3 km from Mirzapur Railway Station (MZP).",
    visitingHours: "Open 24 Hours",
    entryFee: "Free entry",
    recommendedDuration: "1 Hour",
    bestTimeToVisit: "Sunrise or sunset for calm riverside contemplation",
    seasonalInfo: "Accessible throughout the year.",
    photographyRestrictions: "Photography fully permitted.",
    nearbyAttractions: ["Ghanta Ghar (Clock Tower)", "Mirzapur Brass Market", "Tarakeshwar Mahadev"],
    googleMapsUrl: "https://maps.google.com/?q=Pakka+Ghat+Mirzapur",
    coordinates: { lat: 25.1558, lng: 82.5714 },
    popularityScore: 83,
    image:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
    tags: ["Riverfront Ghat", "Chhatris", "Chunar Stone", "Inland Port", "Tranquil Ganga"],
    sourceUrl: "https://mirzapur.nic.in",
    lastVerified: "2026-10-15",
  },
];

// ==========================================
// SUGGESTED TRAVEL ITINERARIES (6 Plans)
// ==========================================
export const SUGGESTED_ITINERARIES: SuggestedItinerary[] = [
  {
    id: "vns-one-day",
    slug: "varanasi-one-day-sacred-essence",
    destination: "VARANASI",
    durationDays: 1,
    title: "Varanasi One Day: Sacred Essence & Living Ghats",
    tagline: "Experience the eternal spiritual core of Kashi from dawn boat chants to the evening Maha Aarti",
    overview:
      "A thoughtfully curated 1-day itinerary designed for pilgrims and travelers with limited time. This route covers the dawn Subah-e-Benares boat procession, Shri Kashi Vishwanath Dham, peaceful Sarnath, and prime seating for Dashashwamedh evening Ganga Aarti.",
    estimatedBudget: "₹1,800 – ₹3,500 per person (Independent tariffs, no packages)",
    bestFor: "First-time visitors, weekend pilgrims, and cultural heritage seekers",
    travelTips: [
      "Wear slip-on footwear for easy removal at temple gates.",
      "Book dawn boat rides in advance to guarantee an unhurried sunrise experience.",
      "Reach Dashashwamedh Ghat by 05:30 PM to secure prime viewing.",
    ],
    days: [
      {
        dayNumber: 1,
        title: "Eternal Kashi: From Sunrise River Bells to Evening Fire Aarti",
        theme: "Spiritual Awakening, Sacred Dham & Buddhist Cradle",
        stops: [
          {
            timeSlot: "05:30 AM – 07:30 AM",
            attractionId: "vns-assi-ghat",
            attractionName: "Assi Ghat & Sunrise Rowing Boat",
            activity: "Witness Subah-e-Benares Vedic chants, board a traditional wooden boat gliding past 84 ghats to Manikarnika.",
            estimatedDuration: "2 Hours",
          },
          {
            timeSlot: "08:00 AM – 09:30 AM",
            attractionId: "vns-food-attractions",
            attractionName: "Kachori Gali Morning Breakfast",
            activity: "Relish hot Banarasi hing kachori, spiced potato curry, and fresh jalebis in the ancient alleys.",
            estimatedDuration: "1.5 Hours",
          },
          {
            timeSlot: "10:00 AM – 01:00 PM",
            attractionId: "vns-kashi-vishwanath",
            attractionName: "Shri Kashi Vishwanath Dham & Annapurna Mandir",
            activity: "Darshan of the supreme Jyotirlinga, walkthrough of the grand riverfront corridor, and Annapurna Temple.",
            estimatedDuration: "3 Hours",
          },
          {
            timeSlot: "02:30 PM – 05:00 PM",
            attractionId: "vns-sarnath-deer-park",
            attractionName: "Sarnath Deer Park & Dhamek Stupa",
            activity: "Short 25-minute drive to Sarnath; walk around ancient Dhamek Stupa and Ashoka Lion Capital museum.",
            estimatedDuration: "2.5 Hours",
          },
          {
            timeSlot: "06:00 PM – 08:00 PM",
            attractionId: "vns-dashashwamedh-ghat",
            attractionName: "Dashashwamedh Grand Evening Ganga Aarti",
            activity: "Witness the magnificent evening Maha Aarti with multi-tiered brass lamps from steps or river bajra boat.",
            estimatedDuration: "2 Hours",
          },
        ],
      },
    ],
  },
  {
    id: "vns-two-days",
    slug: "varanasi-two-days-heritage-and-culture",
    destination: "VARANASI",
    durationDays: 2,
    title: "Varanasi Two Days: Heritage, Weavers & Royal Citadels",
    tagline: "Uncover hidden Shiva shrines, royal riverside forts, silk weaving quarters, and Banarasi chaat",
    overview:
      "A comprehensive 2-day exploration balancing sacred riverfront rituals with centuries-old artisanal silk weaving, royal museums at Ramnagar, and legendary street gastronomy.",
    estimatedBudget: "₹3,500 – ₹7,000 per person",
    bestFor: "Families, cultural enthusiasts, and photography lovers",
    travelTips: [
      "Dedicate Day 2 afternoon to authentic weaver cooperatives in Chowk to purchase genuine GI-tagged silk.",
      "Try claypot Malaiyo if visiting between November and February.",
    ],
    days: [
      {
        dayNumber: 1,
        title: "Day 1: The Sacred River & Spiritual Axis",
        theme: "Ghats, Temples & Evening Fire Ritual",
        stops: [
          {
            timeSlot: "05:30 AM – 08:00 AM",
            attractionId: "vns-assi-ghat",
            attractionName: "Assi Ghat to Manikarnika Dawn Boat Tour",
            activity: "Sunrise rowing boat with Sanskrit scholar guide explaining ghat mythologies.",
            estimatedDuration: "2.5 Hours",
          },
          {
            timeSlot: "09:00 AM – 12:30 PM",
            attractionId: "vns-kashi-vishwanath",
            attractionName: "Shri Kashi Vishwanath & Kal Bhairav Temple",
            activity: "Holy darshan at Kashi Vishwanath followed by Kal Bhairav (Kotwal of Kashi) blessing.",
            estimatedDuration: "3.5 Hours",
          },
          {
            timeSlot: "02:30 PM – 05:00 PM",
            attractionId: "vns-sarnath-deer-park",
            attractionName: "Sarnath Stupas & Archaeological Museum",
            activity: "Explore Dhamek Stupa and Emperor Ashoka Lion Capital.",
            estimatedDuration: "2.5 Hours",
          },
          {
            timeSlot: "06:00 PM – 08:30 PM",
            attractionId: "vns-dashashwamedh-ghat",
            attractionName: "Dashashwamedh Ganga Aarti & Godowlia Street Food",
            activity: "Evening aarti followed by Tamatar Chaat and creamy Rabdi Lassi.",
            estimatedDuration: "2.5 Hours",
          },
        ],
      },
      {
        dayNumber: 2,
        title: "Day 2: Royal Palaces, Hanuman Shrine & Silk Heritage",
        theme: "Palaces, University Museums & Artisanal Weavers",
        stops: [
          {
            timeSlot: "07:30 AM – 09:30 AM",
            attractionId: "vns-sankat-mochan",
            attractionName: "Sankat Mochan Temple & Durga Kund",
            activity: "Early morning prayers at Tulsidas's Hanuman shrine and adjacent 18th-century Durga Mandir.",
            estimatedDuration: "2 Hours",
          },
          {
            timeSlot: "10:00 AM – 12:30 PM",
            attractionId: "vns-bhu-bharat-kala-bhavan",
            attractionName: "BHU Campus & Bharat Kala Bhavan Museum",
            activity: "Visit the New Vishwanath Temple (Birla Temple) and exquisite Mughal/Buddhist museum galleries.",
            estimatedDuration: "2.5 Hours",
          },
          {
            timeSlot: "01:30 PM – 04:00 PM",
            attractionId: "vns-ramnagar-fort",
            attractionName: "Ramnagar Fort & Royal Vintage Car Museum",
            activity: "Cross the Ganga to explore the Kashi Naresh 18th-century sandstone fortress and astronomical clocks.",
            estimatedDuration: "2.5 Hours",
          },
          {
            timeSlot: "04:30 PM – 07:30 PM",
            attractionId: "vns-silk-markets",
            attractionName: "Banarasi Silk Weaving Trail & Namo Ghat",
            activity: "Witness pit-loom handloom weaving in Chowk, ending with sunset promenade at modernized Namo Ghat.",
            estimatedDuration: "3 Hours",
          },
        ],
      },
    ],
  },
  {
    id: "vns-three-days",
    slug: "varanasi-three-days-complete-immersion",
    destination: "VARANASI",
    durationDays: 3,
    title: "Varanasi Three Days: Complete Immersion & Sacred Mysteries",
    tagline: "An unhurried pilgrimage through all 84 ghats, philosophical schools, hidden shrines and culinary mastery",
    overview:
      "The definitive Varanasi journey for conscious travelers. Spanning 3 days at a relaxed pace, this itinerary balances morning river contemplation with deep cultural insights, craft interactions, and peaceful historical corners.",
    estimatedBudget: "₹5,000 – ₹10,500 per person",
    bestFor: "Spiritual seekers, foreign travelers, researchers, and photography expeditions",
    travelTips: [
      "Dedicate Day 3 morning to exploring hidden galis and old akhara traditional wrestler gyms on the riverfront.",
      "Take an evening bajra cruise to view the entire illuminated crescent of 84 ghats at once.",
    ],
    days: [
      {
        dayNumber: 1,
        title: "Day 1: Sacred Axis of Lord Shiva & Living Ghats",
        theme: "Kashi Vishwanath, River Crossing & Dashashwamedh Aarti",
        stops: [
          {
            timeSlot: "05:30 AM – 08:30 AM",
            attractionId: "vns-assi-ghat",
            attractionName: "Assi Ghat Dawn Boat & Subah-e-Benares",
            activity: "Morning prayers, classical music, and boat tour to Dashashwamedh.",
            estimatedDuration: "3 Hours",
          },
          {
            timeSlot: "09:30 AM – 01:00 PM",
            attractionId: "vns-kashi-vishwanath",
            attractionName: "Shri Kashi Vishwanath Temple & Corridor Walk",
            activity: "Sanctum darshan and stroll along the new sandstone corridor to Lalita Ghat.",
            estimatedDuration: "3.5 Hours",
          },
          {
            timeSlot: "04:00 PM – 08:00 PM",
            attractionId: "vns-dashashwamedh-ghat",
            attractionName: "Sunset Bajra Cruise & Evening Maha Aarti",
            activity: "Water-level front-row bajra boat seating for the world-famous Dashashwamedh Aarti.",
            estimatedDuration: "4 Hours",
          },
        ],
      },
      {
        dayNumber: 2,
        title: "Day 2: The Buddhist Legacy & Royal Fortifications",
        theme: "Sarnath Stupas, Sarnath Museum & Ramnagar Fortress",
        stops: [
          {
            timeSlot: "08:30 AM – 01:00 PM",
            attractionId: "vns-sarnath-deer-park",
            attractionName: "Sarnath Deer Park, Dhamek Stupa & ASI Museum",
            activity: "Explore the cradle of Buddhism and see the original Ashokan Lion Capital.",
            estimatedDuration: "4.5 Hours",
          },
          {
            timeSlot: "02:30 PM – 05:30 PM",
            attractionId: "vns-ramnagar-fort",
            attractionName: "Ramnagar Fort Across The Ganga",
            activity: "Sandstone river fortress, royal weaponry, and legendary Ramnagar lassi tasting.",
            estimatedDuration: "3 Hours",
          },
          {
            timeSlot: "06:30 PM – 08:30 PM",
            attractionId: "vns-namo-ghat",
            attractionName: "Namo Ghat Night Promenade",
            activity: "Relax beside the giant illuminated 'Namaste' sculptures and evening breeze.",
            estimatedDuration: "2 Hours",
          },
        ],
      },
      {
        dayNumber: 3,
        title: "Day 3: Sacred Guardians, Handloom Weavers & Food Trail",
        theme: "Kal Bhairav, Silk Workshops & Banarasi Street Delicacies",
        stops: [
          {
            timeSlot: "07:00 AM – 10:00 AM",
            attractionId: "vns-kal-bhairav",
            attractionName: "Kal Bhairav, Mrityunjay Mahadev & Gali Exploration",
            activity: "Seek blessings of the Kotwal of Kashi and discover hidden Shiva wells.",
            estimatedDuration: "3 Hours",
          },
          {
            timeSlot: "11:00 AM – 02:00 PM",
            attractionId: "vns-bhu-bharat-kala-bhavan",
            attractionName: "BHU Bharat Kala Bhavan & Tulsi Manas Mandir",
            activity: "Explore miniature paintings, textile history, and the marble Ramayana temple.",
            estimatedDuration: "3 Hours",
          },
          {
            timeSlot: "03:30 PM – 07:30 PM",
            attractionId: "vns-silk-markets",
            attractionName: "Silk Weaving Cooperative Walk & Culinary Grand Tour",
            activity: "Master weaver demonstrations followed by Tamatar Chaat, Palak Patta Chaat, and Malaiyo.",
            estimatedDuration: "4 Hours",
          },
        ],
      },
    ],
  },
  {
    id: "mzp-one-day",
    slug: "mirzapur-one-day-shaktipeeth-and-fort",
    destination: "MIRZAPUR",
    durationDays: 1,
    title: "Mirzapur One Day: Shaktipeeth & Chunar Fortress",
    tagline: "Holy Trikon Parikrama pilgrimage at Vindhyachal paired with the sandstone battlements of Chunar Fort",
    overview:
      "A rich, fast-paced single-day day trip from Varanasi or Mirzapur covering the three sacred points of the Trikon Parikrama (Vindhyavasini, Ashtabhuja, Kali Khoh) followed by an afternoon exploring 16th-century Chunar Fort.",
    estimatedBudget: "₹2,200 – ₹4,200 per person (Private AC Cab recommended)",
    bestFor: "Devotees, history buffs, and day-trippers from Varanasi (60 km away)",
    travelTips: [
      "Start early from Varanasi by 06:30 AM to complete Vindhyachal darshan before afternoon temple closure.",
      "Take the passenger ropeway at Ashtabhuja hill for spectacular Vindhyan views.",
    ],
    days: [
      {
        dayNumber: 1,
        title: "Divine Shakti & Impregnable Citadels",
        theme: "Trikon Parikrama & Riverfront Fort Exploration",
        stops: [
          {
            timeSlot: "08:00 AM – 10:30 AM",
            attractionId: "mzp-vindhyavasini-temple",
            attractionName: "Maa Vindhyavasini Devi Temple",
            activity: "Darshan at the sacred Shaktipeeth and walk through the newly built Vindhya Corridor.",
            estimatedDuration: "2.5 Hours",
          },
          {
            timeSlot: "11:00 AM – 01:30 PM",
            attractionId: "mzp-ashtabhuja-temple",
            attractionName: "Ashtabhuja Temple & Kali Khoh",
            activity: "Ropeway ride to Ashtabhuja hill followed by natural rock cave darshan at Kali Khoh.",
            estimatedDuration: "2.5 Hours",
          },
          {
            timeSlot: "03:00 PM – 05:30 PM",
            attractionId: "mzp-chunar-fort",
            attractionName: "Historic Chunar Sandstone Fort",
            activity: "30-minute drive to Chunar; explore the Vikramaditya throne, sundial, and Ganga cliff viewpoint.",
            estimatedDuration: "2.5 Hours",
          },
        ],
      },
    ],
  },
  {
    id: "mzp-two-days",
    slug: "mirzapur-two-days-shaktipeeth-and-waterfalls",
    destination: "MIRZAPUR",
    durationDays: 2,
    title: "Mirzapur Two Days: Shaktipeeth & Canyon Waterfalls",
    tagline: "Combine profound pilgrimage with wild canyon treks at Lakhaniya Dari and serene forest springs",
    overview:
      "The ultimate Vindhya expedition: Day 1 immerses you in the sacred energy of Vindhyachal and the grand architecture of Chunar Fort. Day 2 is dedicated to hiking through the breathtaking canyons and pristine waterfalls of Lakhaniya Dari and Wyndham Falls.",
    estimatedBudget: "₹4,500 – ₹8,500 per person",
    bestFor: "Adventure travelers, families, nature photographers, and trekking enthusiasts",
    travelTips: [
      "Carry good trekking sandals or shoes with grip for walking over wet river rocks at Lakhaniya Dari.",
      "Pack light changes of clothes and towels if you plan to swim in shallow waterfall pools.",
    ],
    days: [
      {
        dayNumber: 1,
        title: "Day 1: Sacred Trikon Pilgrimage & Chunar Heritage",
        theme: "Vindhyachal Shaktipeeth & Royal Citadel on the Ganga",
        stops: [
          {
            timeSlot: "08:00 AM – 10:30 AM",
            attractionId: "mzp-vindhyavasini-temple",
            attractionName: "Maa Vindhyavasini Temple & Corridor",
            activity: "Morning prayers at the premier Shaktipeeth of eastern Uttar Pradesh.",
            estimatedDuration: "2.5 Hours",
          },
          {
            timeSlot: "11:00 AM – 01:30 PM",
            attractionId: "mzp-ashtabhuja-temple",
            attractionName: "Ashtabhuja Ropeway, Kali Khoh & Sita Kund",
            activity: "Complete the Trikon Parikrama and taste sacred spring water at Sita Kund.",
            estimatedDuration: "2.5 Hours",
          },
          {
            timeSlot: "03:00 PM – 06:00 PM",
            attractionId: "mzp-chunar-fort",
            attractionName: "Chunar Fort Sunset & Pottery Village",
            activity: "Explore ancient ramparts above River Ganga and see local red-clay pottery artisans.",
            estimatedDuration: "3 Hours",
          },
        ],
      },
      {
        dayNumber: 2,
        title: "Day 2: Canyon Trekking & Cascading Waterfalls",
        theme: "Lakhaniya Dari Canyon & Wyndham Forest Springs",
        stops: [
          {
            timeSlot: "08:30 AM – 01:00 PM",
            attractionId: "mzp-lakhaniya-dari",
            attractionName: "Lakhaniya Dari Canyon & Waterfall Trek",
            activity: "Hike along rocky canyon gorge, see ancient prehistoric cave art, and swim in clear emerald pools.",
            estimatedDuration: "4.5 Hours",
          },
          {
            timeSlot: "02:30 PM – 05:30 PM",
            attractionId: "mzp-wyndham-falls",
            attractionName: "Wyndham Falls & Tanda Dam Reserve",
            activity: "Relax beside stepped forest falls and enjoy birdwatching over Tanda Dam lake.",
            estimatedDuration: "3 Hours",
          },
        ],
      },
    ],
  },
  {
    id: "vns-mzp-three-days",
    slug: "varanasi-mirzapur-three-days-complete-circuit",
    destination: "BOTH",
    durationDays: 3,
    title: "Varanasi + Mirzapur Three Days: Grand Sacred & Nature Circuit",
    tagline: "The definitive 3-day regional circuit uniting eternal Kashi ghats with the mystical waterfalls of Mirzapur",
    overview:
      "A master itinerary seamlessly connecting the spiritual majesty of Varanasi with the raw natural beauty and sacred shrines of Mirzapur. Two days in Kashi followed by a full-day adventure into the Vindhyan waterfalls and Chunar citadel.",
    estimatedBudget: "₹6,500 – ₹13,000 per person (Transparent independent pricing)",
    bestFor: "Travelers seeking the complete balance of culture, deep spirituality, history, and pristine nature",
    travelTips: [
      "Our platform enables booking Varanasi and Mirzapur hotel stays separately or together.",
      "Zero forced packages: book your room and opt for the private day cab only if needed.",
    ],
    days: [
      {
        dayNumber: 1,
        title: "Day 1: Spiritual Heart of Varanasi",
        theme: "Ghats, Kashi Vishwanath & Evening Aarti",
        stops: [
          {
            timeSlot: "05:30 AM – 08:30 AM",
            attractionId: "vns-assi-ghat",
            attractionName: "Assi Ghat Dawn Boat & Subah-e-Benares",
            activity: "Sunrise rowing boat with Sanskrit scholar guide.",
            estimatedDuration: "3 Hours",
          },
          {
            timeSlot: "09:30 AM – 01:00 PM",
            attractionId: "vns-kashi-vishwanath",
            attractionName: "Shri Kashi Vishwanath Dham & Corridor",
            activity: "Corridor walk, Annapurna darshan, and Kachori Gali lunch.",
            estimatedDuration: "3.5 Hours",
          },
          {
            timeSlot: "05:30 PM – 08:00 PM",
            attractionId: "vns-dashashwamedh-ghat",
            attractionName: "Dashashwamedh Grand Evening Ganga Aarti",
            activity: "Maha Aarti viewing from water-level bajra boat.",
            estimatedDuration: "2.5 Hours",
          },
        ],
      },
      {
        dayNumber: 2,
        title: "Day 2: Buddhist Peace & Banarasi Handlooms",
        theme: "Sarnath Stupas, Sarnath Museum & Silk Weaving",
        stops: [
          {
            timeSlot: "08:30 AM – 01:00 PM",
            attractionId: "vns-sarnath-deer-park",
            attractionName: "Sarnath Deer Park, Dhamek Stupa & Museum",
            activity: "Discover Buddhist heritage and the Ashoka Lion Capital.",
            estimatedDuration: "4.5 Hours",
          },
          {
            timeSlot: "02:30 PM – 05:30 PM",
            attractionId: "vns-silk-markets",
            attractionName: "Banarasi Silk Weaving Quarters & Food Trail",
            activity: "Watch authentic jacquard loom weaving in Chowk followed by Tamatar Chaat.",
            estimatedDuration: "3 Hours",
          },
          {
            timeSlot: "06:30 PM – 08:30 PM",
            attractionId: "vns-namo-ghat",
            attractionName: "Namo Ghat Riverside Promenade",
            activity: "Evening stroll beside the illuminated Namaste sculptures.",
            estimatedDuration: "2 Hours",
          },
        ],
      },
      {
        dayNumber: 3,
        title: "Day 3: Mirzapur Expedition — Shaktipeeth, Canyons & Chunar Fort",
        theme: "Vindhyachal, Lakhaniya Dari Falls & Chunar Citadel",
        stops: [
          {
            timeSlot: "07:00 AM – 10:30 AM",
            attractionId: "mzp-vindhyavasini-temple",
            attractionName: "Drive to Mirzapur & Maa Vindhyavasini Temple",
            activity: "Scenic 1-hour drive from Varanasi; darshan at the holy Shaktipeeth and ropeway at Ashtabhuja.",
            estimatedDuration: "3.5 Hours",
          },
          {
            timeSlot: "11:30 AM – 02:30 PM",
            attractionId: "mzp-lakhaniya-dari",
            attractionName: "Lakhaniya Dari Canyon & Waterfall Hike",
            activity: "Hike through natural sandstone gorge and witness the cascading waterfall.",
            estimatedDuration: "3 Hours",
          },
          {
            timeSlot: "03:30 PM – 05:30 PM",
            attractionId: "mzp-chunar-fort",
            attractionName: "Chunar Fort Ramparts & Return to Varanasi",
            activity: "Explore the ancient fort overlooking River Ganga before relaxing drive back to Varanasi.",
            estimatedDuration: "2 Hours",
          },
        ],
      },
    ],
  },
];

// ==========================================
// SEASONAL TRAVEL GUIDES
// ==========================================
export const SEASONAL_GUIDE_DATA: Record<"VARANASI" | "MIRZAPUR", SeasonalGuideItem[]> = {
  VARANASI: [
    {
      seasonName: "Winter (Peak Season)",
      months: "October – March",
      climateOverview: "Pleasant, cool, and crisp weather with temperatures between 10°C and 25°C. Morning mist shrouds the Ganga in ethereal beauty.",
      templePilgrimageRating: "PEAK",
      waterfallCondition: "SCENIC_CALM",
      recommendedExperiences: [
        "Sunrise rowing boat rides wrapped in cozy shawls with steaming claypot chai.",
        "Dev Deepawali (Kartik Poornima in Nov) when 10 lakh earthen diyas illuminate all 84 ghats.",
        "Tasting seasonal saffron froth sweet Malaiyo in Thatheri Bazar.",
        "Walking heritage galis without the summer heat.",
      ],
      safetyAdvisory: "Early morning boat rides during December/January can experience dense fog; ensure boats are equipped with lights.",
    },
    {
      seasonName: "Summer (Off-Peak / Spiritual)",
      months: "April – June",
      climateOverview: "Hot and dry with daytime temperatures exceeding 40°C. Evenings cool down pleasantly by the river.",
      templePilgrimageRating: "GOOD",
      waterfallCondition: "LOW_FLOW",
      recommendedExperiences: [
        "Quiet, unhurried temple darshan with shorter queues at Kashi Vishwanath.",
        "Late evening Ganga Aarti breeze and moonlight boat cruises.",
        "Chilled claypot Rabdi Lassi and Thandai on Godowlia crossing.",
      ],
      safetyAdvisory: "Stay hydrated; plan outdoor temple visits between 05:00 AM – 09:00 AM and after 05:30 PM.",
    },
    {
      seasonName: "Monsoon (Holy Shravan)",
      months: "July – September",
      climateOverview: "Humid with regular rainfall. River Ganga swells majestically, submerging lower ghat steps.",
      templePilgrimageRating: "PEAK",
      waterfallCondition: "FULL_GLORY",
      recommendedExperiences: [
        "Witnessing the immense reverence of millions of Kanwariya devotees during holy Shravan month.",
        "Spectacular views of swollen, roaring Ganga from rooftop cafes and upper ghat palaces.",
        "Day trips to lush overflowing Mirzapur waterfalls (Lakhaniya Dari & Wyndham).",
      ],
      safetyAdvisory: "Ganga boat rides may be paused by local police administration when water rises above danger levels.",
    },
  ],
  MIRZAPUR: [
    {
      seasonName: "Monsoon & Post-Monsoon (Peak Waterfall Glory)",
      months: "July – November",
      climateOverview: "Lush, rainy, and dramatically green. The rocky Vindhyan plateau transforms into a verdant paradise of roaring torrents and emerald pools.",
      templePilgrimageRating: "PEAK",
      waterfallCondition: "FULL_GLORY",
      recommendedExperiences: [
        "Trekking to Lakhaniya Dari and seeing waterfalls at their absolute maximum roar and splendor.",
        "Picnics beside Wyndham and Tanda Falls amidst cool misty spray.",
        "Sharad Navratri Mela at Vindhyachal Dham in September/October.",
        "Panoramic green views of the Ganga valley from Chunar Fort cliffs.",
      ],
      safetyAdvisory: "Rocks become extremely slippery. Avoid swimming under waterfall torrents during heavy rain downpours due to flash flood risks.",
    },
    {
      seasonName: "Winter (Peak Pilgrimage & Excursion)",
      months: "December – February",
      climateOverview: "Cool, pleasant, and sunny days (12°C – 24°C). Ideal for historical walking tours and outdoor picnics.",
      templePilgrimageRating: "PEAK",
      waterfallCondition: "SCENIC_CALM",
      recommendedExperiences: [
        "Full-day exploration of Chunar Fort without exhaustion.",
        "Birdwatching at Tanda Dam reservoir with migratory Siberian birds.",
        "Comfortable Trikon Parikrama walking between Vindhyavasini, Ashtabhuja, and Kali Khoh.",
        "Tasting fresh sugarcane juice and jaggery in rural Mirzapur villages.",
      ],
      safetyAdvisory: "Carry a light jacket or sweater for early morning hill winds.",
    },
    {
      seasonName: "Summer (Dry Plateau)",
      months: "March – June",
      climateOverview: "Hot plateau sun with daytime temperatures around 40°C. Waterfalls reduce to gentle trickles or dry up.",
      templePilgrimageRating: "GOOD",
      waterfallCondition: "LOW_FLOW",
      recommendedExperiences: [
        "Chaitra Navratri Mela (March/April) at Maa Vindhyavasini Temple.",
        "Evening breeze at Pakka Ghat and historical sunset strolls.",
      ],
      safetyAdvisory: "Waterfalls are largely dry; plan visits centered on temples and morning fort tours rather than waterfall treks.",
    },
  ],
};

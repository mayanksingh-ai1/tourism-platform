import type {
  DestinationInfo,
  TouristAttraction,
  HotelData,
  ModularService,
} from "../types";
import {
  DESTINATIONS_META,
  ALL_ATTRACTIONS,
  SUGGESTED_ITINERARIES,
  SEASONAL_GUIDE_DATA,
} from "./destination-data";
import {
  HOTELS_DATA,
  getAllHotels,
  getHotelBySlug,
  getHotelsByDestination,
  getNearbyAttractionsForHotel,
} from "./hotel-data";

export {
  DESTINATIONS_META,
  ALL_ATTRACTIONS,
  SUGGESTED_ITINERARIES,
  SEASONAL_GUIDE_DATA,
  HOTELS_DATA,
  getAllHotels,
  getHotelBySlug,
  getHotelsByDestination,
  getNearbyAttractionsForHotel,
};

export const DESTINATIONS: DestinationInfo[] = [
  DESTINATIONS_META.VARANASI,
  DESTINATIONS_META.MIRZAPUR,
];

export const ATTRACTIONS: TouristAttraction[] = ALL_ATTRACTIONS;

export const HOTELS: HotelData[] = HOTELS_DATA;

export const STANDALONE_SERVICES: ModularService[] = [
  {
    id: "svc-dawn-boat-ride",
    category: "BOAT_RIDE",
    name: "Dawn Subah-e-Benares Rowing Boat Tour",
    slug: "dawn-subah-e-benares-rowing-boat-tour",
    destination: "VARANASI",
    tagline: "Glide past 84 ghats from Assi to Manikarnika at sunrise with devotional chants",
    price: 650,
    pricingUnit: "per person (shared) or ₹2,400 private boat (up to 4)",
    duration: "2 Hours (05:30 AM – 07:30 AM)",
    highlights: [
      "Traditional wooden hand-rowed boat with life jackets",
      "Witness Subah-e-Benares music and yoga from water",
      "Float marigold diya lamps on sacred Ganga",
      "Pass iconic Chet Singh Fort & Manikarnika Ghat",
    ],
    description:
      "No trip to Kashi is complete without this spiritual journey. Watch the first rays of the sun bathe the sandstone palaces in gold while temple bells and Vedic chants resonate across the river.",
    image:
      "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=800&q=80",
    isPopular: true,
  },
  {
    id: "svc-aarti-bajra-cruise",
    category: "BOAT_RIDE",
    name: "Evening Grand Ganga Aarti Bajra Cruise",
    slug: "evening-grand-ganga-aarti-bajra-cruise",
    destination: "VARANASI",
    tagline: "Exclusive water-level vantage point for the magnificent Dashashwamedh Aarti",
    price: 850,
    pricingUnit: "per person (includes reserved seat & tea)",
    duration: "2.5 Hours (05:30 PM – 08:00 PM)",
    highlights: [
      "Avoid crushing ghat crowds with guaranteed seat on wide bajra",
      "Direct front-facing view of the 7 priests performing Maha Aarti",
      "Complimentary hot masala chai & Banarasi snacks",
      "Pre-aarti cruise past Harishchandra & Dashashwamedh",
    ],
    description:
      "The world-renowned Ganga Aarti is best appreciated from the calm waters of the river. Enjoy cushioned deck seating, undisturbed sightlines, and photographic vantage points.",
    image:
      "https://images.unsplash.com/photo-1571536802807-30451e3955d8?auto=format&fit=crop&w=800&q=80",
    isPopular: true,
  },
  {
    id: "svc-certified-tour-guide",
    category: "TOUR_GUIDE",
    name: "Certified Heritage & Sanskrit Scholar Tour Guide",
    slug: "certified-heritage-tour-guide-varanasi",
    destination: "VARANASI",
    tagline: "Unravel 3,000 years of mythology, silk weaving, and temple architecture",
    price: 1500,
    pricingUnit: "per half-day (up to 5 persons in group)",
    duration: "4 Hours (Morning or Afternoon)",
    highlights: [
      "Govt-licensed tourist guide fluent in English & Hindi",
      "Secret alleys of old Kashi, hidden Shiva temples & akharas",
      "Authentic silk weavers colony demonstration (no tourist trap shops)",
      "Sugam darshan assistance and cultural protocol orientation",
    ],
    description:
      "Kashi is an intricate labyrinth where history hides behind every courtyard. Our university-certified heritage guides share authentic stories, architecture, and spiritual wisdom without rushed commercial pitches.",
    image:
      "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80",
    isPopular: true,
  },
  {
    id: "svc-mirzapur-day-cab",
    category: "TRANSPORTATION",
    name: "Varanasi to Mirzapur Waterfalls & Chunar Fort AC Cab",
    slug: "varanasi-to-mirzapur-waterfalls-chunar-fort-cab",
    destination: "BOTH",
    tagline: "Comfortable private day excursion with experienced local hill driver",
    price: 3800,
    pricingUnit: "per private car (Sedan/SUV, up to 4 passengers)",
    duration: "Full Day (8 to 10 Hours)",
    highlights: [
      "Doorstep hotel pick-up in Varanasi and drop-off",
      "Clean AC vehicle with fuel, tolls, and parking included",
      "Covers Chunar Fort, Lakhaniya Dari Falls & Vindhyachal Temple",
      "Safe, courteous driver knowledgeable about hill conditions",
    ],
    description:
      "Seamless round-trip private transport connecting the spiritual heart of Kashi with the rugged cliffs and mystical waterfalls of Mirzapur. Travel at your own pace with unlimited scenic photo stops.",
    image:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
    isPopular: true,
  },
  {
    id: "svc-sattvic-banarasi-thali",
    category: "FOOD",
    name: "Royal Sattvic Banarasi Thali & Street Chaat Trail",
    slug: "royal-sattvic-banarasi-thali-street-food-trail",
    destination: "VARANASI",
    tagline: "Authentic onion-garlic free heritage feast + famous Tamatar Chaat & Malaiyo",
    price: 750,
    pricingUnit: "per person",
    duration: "2 Hours",
    highlights: [
      "Traditional kansa (bronze) platter with 12 Banarasi delicacies",
      "Famous Kashi Tamatar Chaat & Palak Patta Chaat tasting",
      "Winter seasonal Malaiyo or creamy clay-pot Rabdi Lassi",
      "Hygienically verified, centuries-old family sweetmaker spots",
    ],
    description:
      "Banarasi gastronomy is a culinary art of pure flavours, ghee, and roasted spices. Enjoy an authentic sattvic meal followed by curated tastings at legendary sweet and chaat shops.",
    image:
      "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "svc-vindhya-puja-assistance",
    category: "SIGHTSEEING",
    name: "Maa Vindhyavasini Trikon Parikrama & VIP Puja Kit",
    slug: "maa-vindhyavasini-trikon-parikrama-puja-assistance",
    destination: "MIRZAPUR",
    tagline: "Complete holy pilgrimage covering Vindhyavasini, Ashtabhuja & Kali Khoh",
    price: 1200,
    pricingUnit: "per family / group (up to 6 persons)",
    duration: "4 - 5 Hours",
    highlights: [
      "Certified local priest accompaniment for Trikon Parikrama",
      "Prepared silver-foil coconut, chunri, flower garland & prasad basket",
      "Ropeway assistance for Ashtabhuja mountain shrine",
      "Avoid touts and long unguided queues",
    ],
    description:
      "Perform the auspicious Trikon Parikrama triangle pilgrimage with devotion and peace of mind. Our local coordinator ensures respectful, unhurried darshan at all three sacred hill shrines.",
    image:
      "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80",
  },
];

export const TESTIMONIALS = [
  {
    id: "test-1",
    author: "Dr. Arvind & Sunita Sharma",
    location: "New Delhi, India",
    stayedAt: "BrijRama Palace & Ganga Boat Tour",
    rating: 5,
    date: "October 2026",
    quote:
      "The independent pricing model is revolutionary! We booked our riverside stay and added only the sunrise boat ride and private guide without being forced into an expensive package. The WhatsApp booking process took 5 minutes, and admin verified our payment voucher promptly.",
  },
  {
    id: "test-2",
    author: "Elena Rostova & Marc Dubois",
    location: "Lyon, France",
    stayedAt: "Ganga Kashi Haveli + Mirzapur Waterfall Excursion",
    rating: 5,
    date: "September 2026",
    quote:
      "Mirzapur's Lakhaniya Dari was the absolute highlight of our trip to Uttar Pradesh! The driver was punctual and courteous. Booking through WhatsApp gave us continuous real-time support for boat timings and temple visits.",
  },
  {
    id: "test-3",
    author: "Rameshwar Patel & Family",
    location: "Ahmedabad, Gujarat",
    stayedAt: "Chunar Sandstone Resort & Maa Vindhyavasini Darshan",
    rating: 5,
    date: "August 2026",
    quote:
      "We were 7 family members traveling together. Having transparent room rates and selecting puja assistance separately saved us thousands compared to travel agents. Truly trustworthy platform for Kashi and Vindhyachal.",
  },
];

export const FAQS = [
  {
    id: "faq-1",
    question: "How does the WhatsApp booking process work?",
    answer:
      "You select your preferred hotel room and any optional modular services (boat ride, guide, cab, or food). Our system calculates the exact transparent total and prepares a structured WhatsApp message. When you click 'Enquire via WhatsApp', our reservation team immediately receives your details, locks room inventory temporarily, and sends official bank transfer or UPI QR payment details. Once verified, you receive your official confirmed voucher with a tracking code.",
  },
  {
    id: "faq-2",
    question: "Are optional services compulsory with hotel room bookings?",
    answer:
      "No! Never. Every service (Ganga boat ride, heritage guide, AC cab, and sattvic dining) has independent transparent pricing. You can book a room only, or add only the specific experiences you desire. There are zero mandatory packages.",
  },
  {
    id: "faq-3",
    question: "How do you prevent double bookings?",
    answer:
      "Our backend maintains date-wise physical room inventory tables. When a booking enquiry is verified and marked confirmed by the admin, inventory for those specific dates is decremented. If all rooms of a category are occupied for a date range, the system automatically prevents overlapping enquiries.",
  },
  {
    id: "faq-4",
    question: "What is the best time to visit Mirzapur and its waterfalls?",
    answer:
      "Mirzapur waterfalls (Lakhaniya Dari, Windom Falls, Sirsi) are in full glory from July to November during and after the monsoon season. For temple pilgrimage at Maa Vindhyavasini and visiting Chunar Fort, October to March provides cool, pleasant weather.",
  },
  {
    id: "faq-5",
    question: "What are the timings for the Dashashwamedh Ganga Aarti?",
    answer:
      "The evening Maha Aarti begins around 06:45 PM in the summer and 06:00 PM in the winter. We recommend boarding our evening bajra cruise at least 45 minutes prior (by 05:30 PM) to secure prime water-level viewing.",
  },
  {
    id: "faq-6",
    question: "Can I cancel or modify my booking after confirmation?",
    answer:
      "Yes, cancellations requested 48 hours prior to check-in are eligible for a full refund (minus nominal payment gateway / banking fees). You can track and initiate cancellation directly using your Booking ID or by messaging our WhatsApp concierge.",
  },
];

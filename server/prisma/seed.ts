import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // ─── Admin User ────────────────────────────────────────────────────────────
  const hashedPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@clickai.com' },
    update: {},
    create: {
      email: 'admin@clickai.com',
      password: hashedPassword,
      name: 'Admin',
      role: 'ADMIN',
    },
  })
  console.log('✅ Admin user:', admin.email)

  // ─── Agents ────────────────────────────────────────────────────────────────
  const agentData = [
    {
      name: 'Sarah Al Maktoum',
      email: 'sarah@clickai-realestate.com',
      phone: '+971 50 123 4567',
      bio: "With over 12 years of experience in Dubai's luxury real estate market, Sarah specialises in premium waterfront properties and off-plan investments across Palm Jumeirah, Jumeirah Bay Island, and Dubai Marina. Her deep market knowledge and extensive developer relationships consistently deliver exceptional results for high-net-worth clients.",
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80',
      specialization: 'Luxury Residential',
      featured: true,
      linkedin: 'https://linkedin.com',
      instagram: 'https://instagram.com',
    },
    {
      name: 'Ahmed Hassan',
      email: 'ahmed@clickai-realestate.com',
      phone: '+971 55 987 6543',
      bio: "Ahmed brings a wealth of expertise in residential and rental properties across Dubai's most sought-after communities. A 10-year veteran of the market, he excels at matching families with their ideal homes in areas like Dubai Hills, Arabian Ranches, and Downtown Dubai. His bilingual English-Arabic service ensures seamless transactions for all clients.",
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
      specialization: 'Residential Sales & Rentals',
      featured: true,
      linkedin: 'https://linkedin.com',
      instagram: 'https://instagram.com',
    },
    {
      name: 'Fatima Zahra',
      email: 'fatima@clickai-realestate.com',
      phone: '+971 52 345 6789',
      bio: "Fatima is a rising star in Dubai's real estate scene, known for her meticulous attention to detail and exceptional negotiation skills. Specialising in family homes and integrated communities, she has helped over 200 families find their perfect homes since joining ClickAI. Her client-first approach and market insights make every transaction seamless.",
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80',
      specialization: 'Family Homes & Communities',
      featured: true,
      linkedin: 'https://linkedin.com',
      instagram: 'https://instagram.com',
    },
    {
      name: 'James Mitchell',
      email: 'james@clickai-realestate.com',
      phone: '+971 54 567 8901',
      bio: "James is a commercial property specialist with over 15 years of experience across the Middle East. From DIFC Grade A offices to retail outlets in prime malls, James has facilitated transactions worth over AED 2 billion. His strategic approach to commercial real estate and deep understanding of UAE business regulations make him the go-to expert for corporates and investors.",
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80',
      specialization: 'Commercial Real Estate',
      featured: true,
      linkedin: 'https://linkedin.com',
      instagram: 'https://instagram.com',
    },
  ]

  const agents = await Promise.all(
    agentData.map(data =>
      prisma.agent.upsert({ where: { email: data.email }, update: data, create: data })
    )
  )
  console.log(`✅ Agents: ${agents.length}`)

  // ─── Properties ────────────────────────────────────────────────────────────
  const properties = [
    // ── BUY ──
    {
      title: 'Oceanfront Penthouse — Palm Jumeirah',
      slug: 'oceanfront-penthouse-palm-jumeirah',
      description: 'Experience the absolute pinnacle of luxury living in this stunning 4-bedroom full-floor penthouse. Wraparound terraces and floor-to-ceiling windows frame breathtaking 270° ocean and Dubai skyline views. Finished to the highest standard with bespoke Italian marble, a private pool, and a dedicated home automation system.',
      type: 'BUY' as const, status: 'ACTIVE' as const,
      price: 18500000, area: 5200, bedrooms: 4, bathrooms: 5, parking: 3,
      address: 'Crescent Tower, Palm Jumeirah', city: 'Dubai', state: 'Dubai', country: 'UAE',
      lat: 25.1124, lng: 55.1390,
      features: ['Private Rooftop Pool', 'Smart Home Automation', 'Wine Cellar', 'Private Elevator', 'Wrap-around Terrace', 'Staff Quarters'],
      amenities: ['Gym & Spa', 'Concierge 24/7', 'Beach Access', 'Valet Parking', 'Sauna'],
      yearBuilt: 2023, furnished: true, petFriendly: true, featured: true,
      agentId: agents[0].id,
      images: [
        { url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&q=80', alt: 'Luxury penthouse exterior', isPrimary: true, order: 0 },
        { url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80', alt: 'Penthouse living room', isPrimary: false, order: 1 },
        { url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80', alt: 'Luxury kitchen', isPrimary: false, order: 2 },
        { url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80', alt: 'Master bedroom', isPrimary: false, order: 3 },
      ],
    },
    {
      title: 'Contemporary Villa — Emirates Hills',
      slug: 'contemporary-villa-emirates-hills',
      description: "A masterpiece of contemporary architecture set on an expansive 18,000 sqft plot in the exclusive Sector E of Emirates Hills, Dubai's most prestigious gated golf community. Featuring a resort-style infinity pool, home cinema, and panoramic golf course views, this is truly a statement of ultimate luxury.",
      type: 'BUY' as const, status: 'ACTIVE' as const,
      price: 32000000, area: 12500, bedrooms: 6, bathrooms: 8, parking: 5,
      address: 'Sector E, Emirates Hills', city: 'Dubai', state: 'Dubai', country: 'UAE',
      lat: 25.0686, lng: 55.1589,
      features: ['Infinity Pool', 'Home Cinema', 'Golf Course View', 'Smart Home System', 'Majlis', 'Driver\'s Room'],
      amenities: ['Private Garden', '24/7 Security', 'Tennis Court', 'Golf Club Access'],
      yearBuilt: 2022, furnished: true, petFriendly: true, featured: true,
      agentId: agents[1].id,
      images: [
        { url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80', alt: 'Villa exterior', isPrimary: true, order: 0 },
        { url: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1200&q=80', alt: 'Infinity pool', isPrimary: false, order: 1 },
        { url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=1200&q=80', alt: 'Villa interior', isPrimary: false, order: 2 },
      ],
    },
    {
      title: 'Signature Mansion — Palm Frond N',
      slug: 'signature-mansion-palm-frond-n',
      description: 'An extraordinary 7-bedroom signature villa on a prime Palm Jumeirah frond with direct private beach access. Spanning 20,000 sqft across four levels, this residence is a true icon of ultra-luxury living. Features include a resort pool, home theatre, wine room, gym, and a private jetty for water sport enthusiasts.',
      type: 'BUY' as const, status: 'ACTIVE' as const,
      price: 65000000, area: 20000, bedrooms: 7, bathrooms: 9, parking: 6,
      address: 'Frond N, Palm Jumeirah', city: 'Dubai', state: 'Dubai', country: 'UAE',
      lat: 25.1198, lng: 55.1346,
      features: ['Private Beach', 'Resort Pool & Jacuzzi', 'Home Theatre', 'Wine Cellar', 'Private Jetty', 'Gym & Spa'],
      amenities: ['Private Beach', 'Marina Access', 'Boardwalk', 'Water Sports', 'Staff Quarters'],
      yearBuilt: 2024, furnished: true, petFriendly: true, featured: true,
      agentId: agents[0].id,
      images: [
        { url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=80', alt: 'Mansion exterior', isPrimary: true, order: 0 },
        { url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1200&q=80', alt: 'Pool and garden', isPrimary: false, order: 1 },
        { url: 'https://images.unsplash.com/photo-1616137422495-1e9e46e2aa77?w=1200&q=80', alt: 'Beach view', isPrimary: false, order: 2 },
      ],
    },
    {
      title: '3-Bedroom Apartment — Downtown Dubai',
      slug: '3-bedroom-apartment-downtown-dubai',
      description: "Impeccably designed 3-bedroom apartment in the iconic Burj Vista tower, offering unobstructed views of the Burj Khalifa and Dubai Fountain. High ceilings, premium finishes, and an expansive balcony make this a rare offering in Downtown Dubai's most sought-after address.",
      type: 'BUY' as const, status: 'ACTIVE' as const,
      price: 5800000, area: 2200, bedrooms: 3, bathrooms: 4, parking: 2,
      address: 'Burj Vista, Downtown Dubai', city: 'Dubai', state: 'Dubai', country: 'UAE',
      lat: 25.1972, lng: 55.2744,
      features: ['Burj Khalifa View', 'Fountain View', 'Large Balcony', 'Walk-in Wardrobe', 'Maid\'s Room'],
      amenities: ['Infinity Pool', 'World-class Gym', 'Children\'s Play Area', 'Residents Lounge'],
      yearBuilt: 2021, furnished: false, petFriendly: false, featured: true,
      agentId: agents[0].id,
      images: [
        { url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=80', alt: 'Apartment interior', isPrimary: true, order: 0 },
        { url: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1200&q=80', alt: 'Kitchen', isPrimary: false, order: 1 },
        { url: 'https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=1200&q=80', alt: 'Living area', isPrimary: false, order: 2 },
      ],
    },
    {
      title: 'Luxury Townhouse — Dubai Hills Estate',
      slug: 'luxury-townhouse-dubai-hills',
      description: 'Beautiful 4-bedroom end-unit townhouse in the family-friendly Dubai Hills Park community, overlooking a lush green park. This modern home features a private garden, rooftop terrace with skyline views, and open-plan living spaces flooded with natural light.',
      type: 'BUY' as const, status: 'ACTIVE' as const,
      price: 4200000, area: 3800, bedrooms: 4, bathrooms: 5, parking: 2,
      address: 'Park Heights, Dubai Hills Estate', city: 'Dubai', state: 'Dubai', country: 'UAE',
      lat: 25.1090, lng: 55.2461,
      features: ['Private Garden', 'Rooftop Terrace', 'Park Facing', 'Open-plan Living', 'Maid\'s Room'],
      amenities: ['Community Pool', 'Park & Walking Trails', 'Golf Course Nearby', 'Mall of Emirates 10 min'],
      yearBuilt: 2023, furnished: false, petFriendly: true, featured: false,
      agentId: agents[2].id,
      images: [
        { url: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=1200&q=80', alt: 'Townhouse exterior', isPrimary: true, order: 0 },
        { url: 'https://images.unsplash.com/photo-1567767292278-a4f21aa2d36e?w=1200&q=80', alt: 'Living room', isPrimary: false, order: 1 },
      ],
    },
    {
      title: 'Studio Apartment — Business Bay',
      slug: 'studio-apartment-business-bay',
      description: "A smart, fully fitted studio apartment in the heart of Business Bay, perfect for young professionals and investors. Offers stunning canal and Burj Khalifa views from the 28th floor. High rental yield potential in one of Dubai's fastest-growing districts.",
      type: 'BUY' as const, status: 'ACTIVE' as const,
      price: 950000, area: 520, bedrooms: 0, bathrooms: 1, parking: 1,
      address: 'Damac Majestine, Business Bay', city: 'Dubai', state: 'Dubai', country: 'UAE',
      lat: 25.1851, lng: 55.2803,
      features: ['Canal View', 'Burj Khalifa View', 'High Floor', 'Fully Fitted Kitchen'],
      amenities: ['Rooftop Pool', 'Gym', 'Retail Outlets', 'Metro Access'],
      yearBuilt: 2022, furnished: true, petFriendly: false, featured: false,
      agentId: agents[1].id,
      images: [
        { url: 'https://images.unsplash.com/photo-1630699144867-37acec97df5a?w=1200&q=80', alt: 'Studio apartment', isPrimary: true, order: 0 },
      ],
    },
    // ── RENT ──
    {
      title: 'Furnished 2-Bedroom — Downtown Dubai',
      slug: 'furnished-2bed-downtown-dubai',
      description: "Sophisticated 2-bedroom apartment in Boulevard Point — the crown jewel of Downtown Dubai — with uninterrupted Burj Khalifa and fountain views. Fully furnished to a luxurious standard with designer furniture, art pieces, and smart home features. Ideal for executives and short-term residents.",
      type: 'RENT' as const, status: 'ACTIVE' as const,
      price: 185000, area: 1800, bedrooms: 2, bathrooms: 3, parking: 1,
      address: 'Boulevard Point, Downtown Dubai', city: 'Dubai', state: 'Dubai', country: 'UAE',
      lat: 25.1934, lng: 55.2783,
      features: ['Burj Khalifa View', 'Fountain View', 'Balcony', 'Laundry Room', 'Designer Furnished'],
      amenities: ['Infinity Pool', 'State-of-the-art Gym', 'Residents Lounge', 'Valet Parking'],
      yearBuilt: 2021, furnished: true, petFriendly: false, featured: true,
      agentId: agents[0].id,
      images: [
        { url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80', alt: 'Living room with view', isPrimary: true, order: 0 },
        { url: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=1200&q=80', alt: 'Master bedroom', isPrimary: false, order: 1 },
      ],
    },
    {
      title: 'Serviced 1-Bedroom — Dubai Marina',
      slug: 'serviced-1bed-dubai-marina',
      description: 'Fully serviced 1-bedroom apartment in the iconic Address Marina hotel residences with stunning marina and Arabian Gulf views. Includes daily housekeeping, in-room dining, access to rooftop pool, and all hotel amenities. Ideal for short-to-medium stays in the vibrant Marina district.',
      type: 'RENT' as const, status: 'ACTIVE' as const,
      price: 140000, area: 950, bedrooms: 1, bathrooms: 2, parking: 1,
      address: 'Address Marina, Dubai Marina', city: 'Dubai', state: 'Dubai', country: 'UAE',
      lat: 25.0780, lng: 55.1403,
      features: ['Marina View', 'Fully Serviced', 'Designer Furnished', 'Balcony'],
      amenities: ['Daily Housekeeping', 'Room Service', 'Rooftop Pool', 'Spa & Gym', 'Concierge'],
      yearBuilt: 2022, furnished: true, petFriendly: false, featured: true,
      agentId: agents[1].id,
      images: [
        { url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80', alt: 'Marina apartment', isPrimary: true, order: 0 },
        { url: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=1200&q=80', alt: 'Marina views', isPrimary: false, order: 1 },
      ],
    },
    {
      title: '4-Bedroom Family Villa — Arabian Ranches',
      slug: '4bed-family-villa-arabian-ranches',
      description: "Stunning 4-bedroom detached villa in the award-winning Arabian Ranches 2 community, backing onto a tranquil lake. Perfect for families, this single-row villa offers privacy, a private pool, and direct park access. The spacious layout, maid's room, and landscaped garden make it the ideal family retreat.",
      type: 'RENT' as const, status: 'ACTIVE' as const,
      price: 280000, area: 5200, bedrooms: 4, bathrooms: 5, parking: 2,
      address: 'Rosa, Arabian Ranches 2', city: 'Dubai', state: 'Dubai', country: 'UAE',
      lat: 25.0528, lng: 55.2712,
      features: ['Private Pool', 'Landscaped Garden', 'Lake View', 'Maid\'s Room', 'Study Room'],
      amenities: ['Community Pool', 'Equestrian Club', 'Golf Club', 'Community Centre', 'School Nearby'],
      yearBuilt: 2020, furnished: false, petFriendly: true, featured: true,
      agentId: agents[2].id,
      images: [
        { url: 'https://images.unsplash.com/photo-1605276373954-0c4a0dac5b12?w=1200&q=80', alt: 'Villa with pool', isPrimary: true, order: 0 },
        { url: 'https://images.unsplash.com/photo-1600121848594-d8644e57abab?w=1200&q=80', alt: 'Garden', isPrimary: false, order: 1 },
      ],
    },
    {
      title: 'Studio in JBR — Walk to the Beach',
      slug: 'studio-jbr-walk-to-beach',
      description: "Bright and modern studio apartment in Jumeirah Beach Residence, just a 2-minute walk to the public beach. Fully furnished with a well-equipped kitchen and a balcony with partial sea views. Perfect for singles or couples looking for the best of the Dubai Marina lifestyle.",
      type: 'RENT' as const, status: 'ACTIVE' as const,
      price: 75000, area: 520, bedrooms: 0, bathrooms: 1, parking: 1,
      address: 'Shams, Jumeirah Beach Residence', city: 'Dubai', state: 'Dubai', country: 'UAE',
      lat: 25.0768, lng: 55.1311,
      features: ['Sea View', 'Furnished', 'Balcony', 'Beach Walk Access'],
      amenities: ['Shared Pool', 'Gym', 'The Walk JBR', 'Beach Access'],
      yearBuilt: 2019, furnished: true, petFriendly: false, featured: false,
      agentId: agents[1].id,
      images: [
        { url: 'https://images.unsplash.com/photo-1556020685-ae41abfc9365?w=1200&q=80', alt: 'Studio interior', isPrimary: true, order: 0 },
      ],
    },
    {
      title: '3-Bedroom Apartment — Al Barsha',
      slug: '3bed-apartment-al-barsha',
      description: "Spacious and practical 3-bedroom apartment in Al Barsha — one of Dubai's most popular residential areas — just minutes from Mall of the Emirates. Well-maintained building with a community pool and 24-hour security. Ideal for families seeking value in a central location.",
      type: 'RENT' as const, status: 'ACTIVE' as const,
      price: 115000, area: 2100, bedrooms: 3, bathrooms: 4, parking: 2,
      address: 'Al Barsha 1, near Mall of the Emirates', city: 'Dubai', state: 'Dubai', country: 'UAE',
      lat: 25.1086, lng: 55.2044,
      features: ['Balcony', 'Storage Room', 'Maid\'s Room', 'Central A/C'],
      amenities: ['Community Pool', '24hr Security', 'Children\'s Play Area', 'MOE 5 min Drive'],
      yearBuilt: 2018, furnished: false, petFriendly: true, featured: false,
      agentId: agents[2].id,
      images: [
        { url: 'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=1200&q=80', alt: 'Apartment living room', isPrimary: true, order: 0 },
      ],
    },
    // ── COMMERCIAL ──
    {
      title: 'Grade A Office — DIFC Gate Village',
      slug: 'grade-a-office-difc-gate-village',
      description: "Premium Grade A commercial office space in the prestigious Dubai International Financial Centre — the region's leading financial hub. The fitted office spans 4,500 sqft across a full floor with spectacular Burj Khalifa views, meeting rooms, reception, and server room. Ideal for financial services, law firms, and multinational corporations.",
      type: 'COMMERCIAL' as const, status: 'ACTIVE' as const,
      price: 3800000, area: 4500, bedrooms: 0, bathrooms: 4, parking: 6,
      address: 'Gate Village Building 5, DIFC', city: 'Dubai', state: 'Dubai', country: 'UAE',
      lat: 25.2131, lng: 55.2796,
      features: ['Fitted & Furnished', '4 Meeting Rooms', 'Reception Area', 'Server Room', 'Pantry'],
      amenities: ['24/7 Building Access', 'High Speed Internet', 'DIFC Conference Centre', 'Restaurants & Cafes', 'Metro Access'],
      yearBuilt: 2019, furnished: true, petFriendly: false, featured: true,
      agentId: agents[3].id,
      images: [
        { url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80', alt: 'Modern office interior', isPrimary: true, order: 0 },
        { url: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=1200&q=80', alt: 'Conference room', isPrimary: false, order: 1 },
        { url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80', alt: 'DIFC building', isPrimary: false, order: 2 },
      ],
    },
    {
      title: 'Retail Space — Mall of the Emirates',
      slug: 'retail-space-mall-of-emirates',
      description: "A rare opportunity to secure a prime retail unit in one of the world's top-performing shopping destinations — Mall of the Emirates. This 2,800 sqft unit benefits from exceptional foot traffic of over 40 million annual visitors, a prime ground-floor location near the main atrium, and full fit-out works complete.",
      type: 'COMMERCIAL' as const, status: 'ACTIVE' as const,
      price: 2200000, area: 2800, bedrooms: 0, bathrooms: 2, parking: 4,
      address: 'Mall of the Emirates, Sheikh Zayed Road', city: 'Dubai', state: 'Dubai', country: 'UAE',
      lat: 25.1180, lng: 55.2002,
      features: ['Ground Floor', 'Fitted Retail', 'Mall Facing', 'Storage Room'],
      amenities: ['40M Annual Visitors', 'Ski Dubai Proximity', 'Valet Parking', 'Mall Security'],
      yearBuilt: 2005, furnished: true, petFriendly: false, featured: false,
      agentId: agents[3].id,
      images: [
        { url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&q=80', alt: 'Retail space', isPrimary: true, order: 0 },
      ],
    },
    {
      title: 'Warehouse & Office — Al Quoz Industrial',
      slug: 'warehouse-office-al-quoz',
      description: "A versatile industrial unit in Al Quoz comprising 8,000 sqft of clear-span warehouse space plus a 1,200 sqft mezzanine office. Features include a 6-metre clear ceiling height, three loading bays, and three-phase power supply. Strategically located with easy access to Sheikh Zayed Road and Al Khail Road.",
      type: 'COMMERCIAL' as const, status: 'ACTIVE' as const,
      price: 750000, area: 9200, bedrooms: 0, bathrooms: 3, parking: 8,
      address: 'Al Quoz Industrial Area 3', city: 'Dubai', state: 'Dubai', country: 'UAE',
      lat: 25.1467, lng: 55.2234,
      features: ['6m Clear Height', '3 Loading Bays', '3-Phase Power', 'Mezzanine Office', 'Roller Shutters'],
      amenities: ['24hr Security', 'SZR Access', 'Al Khail Road Access', 'Ample Parking'],
      yearBuilt: 2016, furnished: false, petFriendly: false, featured: false,
      agentId: agents[3].id,
      images: [
        { url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200&q=80', alt: 'Warehouse exterior', isPrimary: true, order: 0 },
      ],
    },
    {
      title: 'Business Centre Unit — Dubai Silicon Oasis',
      slug: 'business-centre-dubai-silicon-oasis',
      description: "Modern, plug-and-play business centre unit in Dubai Silicon Oasis — the UAE's dedicated technology hub with a 0% corporate tax free zone designation. This fully furnished 1,200 sqft office is ready to occupy and includes access to shared meeting rooms, a business lounge, and high-speed fibre internet.",
      type: 'COMMERCIAL' as const, status: 'ACTIVE' as const,
      price: 650000, area: 1200, bedrooms: 0, bathrooms: 1, parking: 3,
      address: 'DSOA HQ Building, Dubai Silicon Oasis', city: 'Dubai', state: 'Dubai', country: 'UAE',
      lat: 25.1188, lng: 55.3773,
      features: ['Free Zone', 'Fully Furnished', 'High-Speed Fibre', 'Plug & Play'],
      amenities: ['Shared Meeting Rooms', 'Business Lounge', 'Café', 'Clinic', 'Free Parking'],
      yearBuilt: 2020, furnished: true, petFriendly: false, featured: false,
      agentId: agents[3].id,
      images: [
        { url: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200&q=80', alt: 'Office interior', isPrimary: true, order: 0 },
      ],
    },
  ]

  let propCount = 0
  for (const { images, ...propData } of properties) {
    const existing = await prisma.property.findUnique({ where: { slug: propData.slug } })
    if (!existing) {
      await prisma.property.create({ data: { ...propData, images: { create: images } } })
      propCount++
    } else {
      await prisma.property.update({
        where: { slug: propData.slug },
        data: { ...propData, images: { deleteMany: {}, create: images } },
      })
      propCount++
    }
  }
  console.log(`✅ Properties: ${propCount}`)

  // ─── Blog Posts ─────────────────────────────────────────────────────────────
  const posts = [
    {
      title: 'Dubai Real Estate Market Report — Q1 2026',
      slug: 'dubai-real-estate-market-report-q1-2026',
      excerpt: "An in-depth look at Dubai's property market performance in Q1 2026, including price trends, transaction volumes, and investment hotspots.",
      content: `<h2>Dubai's Property Market Hits New Heights in Q1 2026</h2><p>The Dubai real estate market delivered an exceptional performance in the first quarter of 2026, with total transaction values reaching AED 98.7 billion — a 31% year-on-year increase. This remarkable growth is underpinned by strong demand from both domestic buyers and a record influx of international investors.</p><h2>Key Highlights</h2><ul><li>Residential sales volumes rose 27% compared to Q1 2025</li><li>Luxury segment (AED 10M+) saw 42% volume growth</li><li>Off-plan sales accounted for 58% of all transactions</li><li>Average apartment prices increased 18% year-on-year</li><li>Villa prices jumped 24% driven by limited supply</li></ul><h2>Top Performing Areas</h2><p>Palm Jumeirah continued to command the highest price-per-sqft for villas, while Downtown Dubai and Dubai Hills Estate led apartment sales. Emerging areas like Dubai South and Meydan showed notable investor interest.</p><h2>Outlook for Q2 2026</h2><p>Market fundamentals remain robust. With Expo City legacy projects continuing to attract global businesses and the UAE's golden visa programme drawing high-net-worth residents, demand shows no signs of cooling. Our team projects a further 12–15% appreciation in prime residential values through mid-2026.</p>`,
      coverImage: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&q=80',
      category: 'Market Insights',
      tags: ['Dubai', 'Market Report', 'Investment', 'Q1 2026'],
      published: true,
      publishedAt: new Date('2026-04-01'),
      authorId: admin.id,
    },
    {
      title: 'Top 5 Family Communities in Dubai for 2026',
      slug: 'top-5-family-communities-dubai-2026',
      excerpt: 'Choosing where to raise your family in Dubai? We rank the five best communities for lifestyle, schools, and amenities.',
      content: `<h2>Finding the Perfect Family Community in Dubai</h2><p>Dubai offers an exceptional quality of life for families, with world-class schools, safe neighbourhoods, and outstanding amenities. But choosing the right community is crucial. Here are our top five picks for families in 2026.</p><h2>1. Dubai Hills Estate</h2><p>The perfect blend of urban convenience and suburban tranquillity. Dubai Hills Estate features an 18-hole championship golf course, extensive parks and cycling trails, a community mall, and proximity to some of Dubai's top international schools.</p><h2>2. Arabian Ranches</h2><p>A classic choice for families, Arabian Ranches offers spacious villas with private gardens, a vibrant community centre, equestrian club, and consistently high rental yields for investors.</p><h2>3. Jumeirah</h2><p>Jumeirah offers a beachside lifestyle with excellent villa options, proximity to the beach, and a wide selection of cafes, restaurants, and international schools on its doorstep.</p><h2>4. Mirdif</h2><p>Offering exceptional value, Mirdif is a favourite for families seeking spacious villas at competitive prices. City Centre Mirdif provides extensive retail and entertainment options nearby.</p><h2>5. The Springs / The Meadows</h2><p>A mature, established community in a beautifully landscaped setting with lakes and parks, townhouses and villas. Highly community-oriented with excellent schools and retail nearby.</p>`,
      coverImage: 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=1200&q=80',
      category: 'Lifestyle',
      tags: ['Family Living', 'Communities', 'Guide', 'Dubai'],
      published: true,
      publishedAt: new Date('2026-03-20'),
      authorId: admin.id,
    },
    {
      title: "Investing in UAE Commercial Property: A Complete Guide",
      slug: 'investing-uae-commercial-property-guide',
      excerpt: 'Everything investors need to know about commercial real estate in the UAE — from free zones to lease structures and yield expectations.',
      content: `<h2>Why UAE Commercial Real Estate?</h2><p>Commercial real estate in the UAE consistently delivers superior yields compared to residential property, with prime office space in DIFC and Downtown Dubai offering 7–9% gross yields. The UAE's tax-free environment, world-class infrastructure, and position as a global business hub make it one of the most attractive commercial property markets in the world.</p><h2>Types of Commercial Property</h2><ul><li><strong>Grade A Offices</strong> — Premium buildings in DIFC, Downtown, and Business Bay targeting multinational corporations</li><li><strong>Retail Units</strong> — Mall and street-level retail, from luxury boutiques to F&B outlets</li><li><strong>Industrial/Logistics</strong> — Warehouses and logistics hubs in Al Quoz, Jebel Ali, and Dubai South</li><li><strong>Free Zone Offices</strong> — Dedicated zones like DIFC, DAFZA, and DSO with specific regulatory benefits</li></ul><h2>Key Considerations</h2><p>Understanding the difference between mainland and free zone ownership is critical. Free zone companies benefit from 100% foreign ownership and tax exemptions but are limited in direct trading with the UAE market. Mainland commercial properties allow broader business activities.</p><h2>Typical Lease Terms</h2><p>Commercial leases in Dubai typically run for 1–5 years with annual rent cheques being the norm. Unlike residential leases, commercial rents are negotiated directly and may include rent-free periods for fit-out.</p>`,
      coverImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80',
      category: 'Investment',
      tags: ['Commercial', 'Investment', 'Guide', 'Free Zone'],
      published: true,
      publishedAt: new Date('2026-03-10'),
      authorId: admin.id,
    },
    {
      title: "Dubai Golden Visa: How Property Ownership Qualifies You",
      slug: 'dubai-golden-visa-property-ownership-guide',
      excerpt: "The UAE Golden Visa offers long-term residency to property investors. Here's exactly how it works and what you need to qualify.",
      content: `<h2>What is the UAE Golden Visa?</h2><p>The UAE Golden Visa is a long-term residency programme that allows foreign nationals to live, work, and study in the UAE without a national sponsor. Introduced in 2019 and expanded in 2022, it's been a game-changer for Dubai's property market, encouraging long-term investment and community building.</p><h2>Property Investment Criteria</h2><p>To qualify for a Golden Visa through property investment, you must own one or more properties in the UAE with a total value of AED 2 million or more. Crucially, this can include off-plan properties purchased directly from developers — a significant change from the original programme requirements.</p><h2>Key Benefits</h2><ul><li>10-year renewable residency visa</li><li>Sponsor family members including spouse and children</li><li>100% business ownership in the UAE mainland</li><li>No requirement for a UAE sponsor</li><li>Can stay outside UAE for extended periods without visa cancellation</li></ul><h2>How to Apply</h2><p>Applications are processed through the Federal Authority for Identity and Citizenship (ICA) or the General Directorate of Residency and Foreigners Affairs (GDRFA). Our team works with approved legal partners to guide investors through the entire process.</p>`,
      coverImage: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?w=1200&q=80',
      category: 'Investment',
      tags: ['Golden Visa', 'Residency', 'Investment', 'UAE'],
      published: true,
      publishedAt: new Date('2026-02-28'),
      authorId: admin.id,
    },
    {
      title: 'Understanding Off-Plan Property in Dubai',
      slug: 'understanding-off-plan-property-dubai',
      excerpt: "Off-plan properties offer compelling payment plans and below-market prices. But what are the risks and how do you buy safely?",
      content: `<h2>What is Off-Plan Property?</h2><p>Off-plan property refers to real estate purchased directly from a developer before construction is complete — or sometimes even before it begins. Buyers secure units at today's prices and benefit from developer payment plans spread over the construction period, often with 0% interest.</p><h2>Why Off-Plan is Popular in Dubai</h2><p>Dubai's off-plan market is one of the most active in the world. In 2025, off-plan sales accounted for over 55% of all residential transactions. The appeal is clear: lower entry prices, flexible payment plans (typically 40/60 or 50/50 — a percentage during construction, the rest on handover), and the potential for significant capital appreciation by completion.</p><h2>Top Developers in Dubai</h2><ul><li><strong>Emaar Properties</strong> — Downtown Dubai, Dubai Hills, Dubai Creek Harbour</li><li><strong>DAMAC Properties</strong> — DAMAC Hills, Lagoons, and branded residences</li><li><strong>Nakheel</strong> — Palm Jumeirah, Jumeirah Islands</li><li><strong>Meraas</strong> — City Walk, Bluewaters Island, La Mer</li></ul><h2>Protecting Your Investment</h2><p>All developers in Dubai are regulated by RERA (Real Estate Regulatory Authority) and must hold buyer funds in escrow accounts that are only released as construction milestones are reached. Always verify a developer's RERA registration before purchasing.</p>`,
      coverImage: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&q=80',
      category: 'Buying Guide',
      tags: ['Off-Plan', 'Buying Guide', 'Dubai', 'RERA'],
      published: true,
      publishedAt: new Date('2026-02-10'),
      authorId: admin.id,
    },
    {
      title: "Renting in Dubai: The Complete Expatriate Guide",
      slug: 'renting-dubai-expatriate-guide',
      excerpt: "Everything you need to know about renting a home in Dubai — from understanding Ejari to negotiating your lease and knowing your rights.",
      content: `<h2>The Rental Market in Dubai</h2><p>Dubai's rental market is one of the most dynamic in the world, offering everything from studio apartments and serviced residences to palatial villas and townhouses. With no rent control, prices are driven purely by market forces — so understanding the market before you sign is essential.</p><h2>Ejari — What Is It?</h2><p>Ejari (meaning "my rent" in Arabic) is a mandatory government registration system for all tenancy contracts in Dubai. Every lease must be registered with Ejari before you can obtain DEWA (water & electricity) connection, apply for a residency visa tied to your address, or enrol children in government schools. Registration costs approximately AED 200 and is usually handled by the landlord or agent.</p><h2>Typical Lease Terms</h2><ul><li>Most leases run for 12 months</li><li>Rent is typically paid by 1–4 post-dated cheques (fewer cheques = more negotiating power for a lower rent)</li><li>Security deposit: 5% of annual rent (unfurnished) or 10% (furnished)</li><li>Agency commission: 5% of annual rent, payable to the agent</li></ul><h2>Know Your Rights</h2><p>The Real Estate Regulatory Authority (RERA) Rental Index is the official guide for permissible rent increases. A landlord can only increase rent if the current rent is below the RERA index for similar properties, and must give 90 days notice. Disputes are handled by the Dubai Rental Dispute Centre (RDC).</p>`,
      coverImage: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80',
      category: 'Rental Guide',
      tags: ['Renting', 'Ejari', 'Expat Guide', 'Dubai'],
      published: true,
      publishedAt: new Date('2026-01-25'),
      authorId: admin.id,
    },
  ]

  let postCount = 0
  for (const post of posts) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: post,
      create: post,
    })
    postCount++
  }
  console.log(`✅ Blog posts: ${postCount}`)

  // ─── Sample Inquiries ────────────────────────────────────────────────────────
  const inquiries = [
    { name: 'Michael Chen', email: 'michael.chen@example.com', phone: '+44 7911 234567', message: "I'm interested in the Palm Jumeirah penthouse. Can we arrange a viewing this weekend? I'm visiting Dubai from London until the 15th.", status: 'NEW' as const },
    { name: 'Priya Sharma', email: 'priya.sharma@example.com', phone: '+91 98765 43210', message: "Looking for a 3-4 bedroom villa for my family (2 kids). Budget around AED 250,000/year for rent. Preferably Arabian Ranches or Dubai Hills. Please advise on availability.", status: 'READ' as const },
    { name: 'David Okonkwo', email: 'd.okonkwo@techcorp.com', phone: '+971 50 777 8888', message: 'We are looking for Grade A office space for 40 staff in DIFC or Downtown area. Approximately 5,000-6,000 sqft. Can you assist with options?', status: 'REPLIED' as const },
    { name: 'Elena Volkova', email: 'elena.v@example.com', message: "I saw the Downtown 2-bedroom listing and I'm very interested. Is the price negotiable for a 2-year lease? I'm relocating for work.", status: 'NEW' as const },
    { name: 'James Park', email: 'jpark@investments.com', phone: '+1 212 555 0189', message: "Looking to invest AED 5-10M in Dubai residential properties. Primarily interested in off-plan and resale in premium locations. Can we schedule a call with one of your investment advisors?", status: 'NEW' as const },
  ]

  let inquiryCount = 0
  for (const inq of inquiries) {
    const exists = await prisma.contact.findFirst({ where: { email: inq.email } })
    if (!exists) {
      await prisma.contact.create({ data: inq })
      inquiryCount++
    }
  }
  console.log(`✅ Inquiries: ${inquiryCount}`)

  // ─── Site Settings ──────────────────────────────────────────────────────────
  const settings = [
    { key: 'company_name', value: 'ClickAI Real Estate' },
    { key: 'company_tagline', value: 'Luxury Living, Redefined' },
    { key: 'company_phone', value: '+971 4 123 4567' },
    { key: 'company_email', value: 'info@clickai-realestate.com' },
    { key: 'company_address', value: 'Level 25, Burj Daman, DIFC, Dubai, UAE' },
    { key: 'hero_title', value: 'Find Your Dream Property in Dubai' },
    { key: 'hero_subtitle', value: 'Discover exceptional homes, premium offices, and exclusive investments curated by our expert team.' },
    { key: 'social_instagram', value: 'https://instagram.com/clickairealestate' },
    { key: 'social_linkedin', value: 'https://linkedin.com/company/clickairealestate' },
    { key: 'social_facebook', value: 'https://facebook.com/clickairealestate' },
    { key: 'social_twitter', value: 'https://twitter.com/clickairealestate' },
  ]

  for (const s of settings) {
    await prisma.siteSettings.upsert({ where: { key: s.key }, update: { value: s.value }, create: s })
  }
  console.log(`✅ Settings: ${settings.length}`)

  console.log('\n🎉 Seeding complete!')
  console.log('─────────────────────────────')
  console.log('Admin login: admin@clickai.com / admin123')
  console.log('─────────────────────────────')
}

main()
  .catch((e) => { console.error('❌ Seed failed:', e); process.exit(1) })
  .finally(() => prisma.$disconnect())

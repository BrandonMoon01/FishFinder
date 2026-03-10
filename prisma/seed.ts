import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const species = [
  { commonName: "Largemouth Bass", scientificName: "Micropterus salmoides", description: "Most popular freshwater game fish in North America. Known for explosive topwater strikes.", avgWeight: 4.0, avgLength: 16.0 },
  { commonName: "Smallmouth Bass", scientificName: "Micropterus dolomieu", description: "Aggressive fighter found in clear, cool waters. Pound for pound one of the hardest fighting freshwater fish.", avgWeight: 2.5, avgLength: 14.0 },
  { commonName: "Spotted Bass", scientificName: "Micropterus punctulatus", description: "Similar to largemouth but prefers deeper, current-oriented habitats.", avgWeight: 2.0, avgLength: 13.0 },
  { commonName: "Striped Bass", scientificName: "Morone saxatilis", description: "Powerful migratory fish found in both salt and freshwater. Prized for size and fight.", avgWeight: 15.0, avgLength: 30.0 },
  { commonName: "Rainbow Trout", scientificName: "Oncorhynchus mykiss", description: "Colorful cold-water species popular with fly fishers. Native to Pacific coast streams.", avgWeight: 3.0, avgLength: 16.0 },
  { commonName: "Brown Trout", scientificName: "Salmo trutta", description: "Wary and selective feeder. Native to Europe, widely introduced in North America.", avgWeight: 3.5, avgLength: 17.0 },
  { commonName: "Brook Trout", scientificName: "Salvelinus fontinalis", description: "Beautiful native char of eastern mountain streams. Requires very cold, clean water.", avgWeight: 1.5, avgLength: 10.0 },
  { commonName: "Lake Trout", scientificName: "Salvelinus namaycush", description: "Deep-dwelling char of northern lakes. Can grow to enormous sizes.", avgWeight: 10.0, avgLength: 28.0 },
  { commonName: "Bluegill", scientificName: "Lepomis macrochirus", description: "Most common panfish. Excellent for beginners and delicious table fare.", avgWeight: 0.5, avgLength: 8.0 },
  { commonName: "Redear Sunfish", scientificName: "Lepomis microlophus", description: "Also called shellcracker. Feeds primarily on snails and mussels.", avgWeight: 0.75, avgLength: 9.0 },
  { commonName: "Pumpkinseed", scientificName: "Lepomis gibbosus", description: "Brilliantly colored sunfish with distinctive orange spot on ear flap.", avgWeight: 0.4, avgLength: 7.0 },
  { commonName: "Crappie (Black)", scientificName: "Pomoxis nigromaculatus", description: "Schooling panfish that provides excellent spring fishing. Great table fare.", avgWeight: 1.0, avgLength: 10.0 },
  { commonName: "Crappie (White)", scientificName: "Pomoxis annularis", description: "Slightly lighter colored than black crappie. Prefers more turbid water.", avgWeight: 0.8, avgLength: 9.5 },
  { commonName: "Channel Catfish", scientificName: "Ictalurus punctatus", description: "Most widely fished catfish species. Found in rivers, lakes, and reservoirs.", avgWeight: 5.0, avgLength: 20.0 },
  { commonName: "Blue Catfish", scientificName: "Ictalurus furcatus", description: "Largest catfish species in North America. Can exceed 100 pounds.", avgWeight: 20.0, avgLength: 30.0 },
  { commonName: "Flathead Catfish", scientificName: "Pylodictis olivaris", description: "Solitary predator that prefers live bait. Second largest North American catfish.", avgWeight: 15.0, avgLength: 28.0 },
  { commonName: "Walleye", scientificName: "Sander vitreus", description: "Premier freshwater gamefish of northern waters. Excellent night vision for low-light feeding.", avgWeight: 4.0, avgLength: 20.0 },
  { commonName: "Sauger", scientificName: "Sander canadensis", description: "Smaller cousin of walleye. Prefers deeper, more turbid river conditions.", avgWeight: 1.5, avgLength: 14.0 },
  { commonName: "Northern Pike", scientificName: "Esox lucius", description: "Apex predator of northern lakes. Known for aggressive strikes and toothy jaws.", avgWeight: 8.0, avgLength: 28.0 },
  { commonName: "Muskellunge", scientificName: "Esox masquinongy", description: "The 'fish of 10,000 casts.' Largest member of the pike family.", avgWeight: 15.0, avgLength: 36.0 },
  { commonName: "Chain Pickerel", scientificName: "Esox niger", description: "Smaller pike relative with distinctive chain-link pattern. Aggressive striker.", avgWeight: 2.0, avgLength: 18.0 },
  { commonName: "Yellow Perch", scientificName: "Perca flavescens", description: "Schooling panfish of northern waters. One of the best-tasting freshwater fish.", avgWeight: 0.5, avgLength: 9.0 },
  { commonName: "White Bass", scientificName: "Morone chrysops", description: "Schooling fish that provides fast action during spring spawning runs.", avgWeight: 1.5, avgLength: 12.0 },
  { commonName: "Carp (Common)", scientificName: "Cyprinus carpio", description: "Large, powerful fish found worldwide. Increasingly popular with sport anglers.", avgWeight: 12.0, avgLength: 24.0 },
  { commonName: "Freshwater Drum", scientificName: "Aplodinotus grunniens", description: "Only North American freshwater member of the drum family. Makes croaking sounds.", avgWeight: 4.0, avgLength: 18.0 },
  { commonName: "Redfish (Red Drum)", scientificName: "Sciaenops ocellatus", description: "Iconic inshore saltwater gamefish of the Gulf and Atlantic coasts.", avgWeight: 10.0, avgLength: 28.0 },
  { commonName: "Speckled Trout", scientificName: "Cynoscion nebulosus", description: "Popular inshore saltwater species. Also called spotted seatrout.", avgWeight: 3.0, avgLength: 18.0 },
  { commonName: "Flounder (Southern)", scientificName: "Paralichthys lethostigma", description: "Flat-bodied bottom dweller found in coastal waters and estuaries.", avgWeight: 3.0, avgLength: 18.0 },
  { commonName: "Snook", scientificName: "Centropomus undecimalis", description: "Prized inshore gamefish of tropical Atlantic waters. Strong fighter.", avgWeight: 8.0, avgLength: 28.0 },
  { commonName: "Tarpon", scientificName: "Megalops atlanticus", description: "The 'silver king' of saltwater fishing. Known for spectacular aerial acrobatics.", avgWeight: 80.0, avgLength: 60.0 },
  { commonName: "Snapper (Red)", scientificName: "Lutjanus campechanus", description: "Premier Gulf reef fish. Highly prized for both sport and table.", avgWeight: 8.0, avgLength: 24.0 },
  { commonName: "Grouper (Red)", scientificName: "Epinephelus morio", description: "Popular reef-dwelling species. Strong bottom fighters.", avgWeight: 10.0, avgLength: 24.0 },
  { commonName: "Mahi-Mahi", scientificName: "Coryphaena hippurus", description: "Brilliantly colored pelagic fish. Also called dolphinfish.", avgWeight: 15.0, avgLength: 36.0 },
  { commonName: "King Mackerel", scientificName: "Scomberomorus cavalla", description: "Fast-swimming predator found along Atlantic and Gulf coasts.", avgWeight: 12.0, avgLength: 36.0 },
  { commonName: "Spanish Mackerel", scientificName: "Scomberomorus maculatus", description: "Smaller mackerel species popular with light-tackle anglers.", avgWeight: 3.0, avgLength: 20.0 },
  { commonName: "Sheepshead", scientificName: "Archosargus probatocephalus", description: "Distinctive black-and-white striped fish with human-like teeth.", avgWeight: 4.0, avgLength: 16.0 },
  { commonName: "Black Drum", scientificName: "Pogonias cromis", description: "Large inshore species related to red drum. Bottom feeder.", avgWeight: 15.0, avgLength: 28.0 },
  { commonName: "Pompano (Florida)", scientificName: "Trachinotus carolinus", description: "Considered one of the finest eating fish. Popular surf fishing target.", avgWeight: 2.5, avgLength: 16.0 },
  { commonName: "Cobia", scientificName: "Rachycentron canadum", description: "Powerful pelagic fish often found near structure and rays.", avgWeight: 25.0, avgLength: 40.0 },
  { commonName: "Wahoo", scientificName: "Acanthocybium solandri", description: "One of the fastest fish in the ocean. Prized gamefish.", avgWeight: 30.0, avgLength: 50.0 },
  { commonName: "Tuna (Yellowfin)", scientificName: "Thunnus albacares", description: "Powerful pelagic predator. One of the most sought-after offshore species.", avgWeight: 40.0, avgLength: 48.0 },
  { commonName: "Sailfish", scientificName: "Istiophorus platypterus", description: "Fastest fish in the ocean. Identified by enormous dorsal fin.", avgWeight: 50.0, avgLength: 72.0 },
  { commonName: "Peacock Bass", scientificName: "Cichla ocellaris", description: "Tropical cichlid introduced in South Florida. Explosive strike.", avgWeight: 5.0, avgLength: 18.0 },
  { commonName: "Bowfin", scientificName: "Amia calva", description: "Ancient 'living fossil' fish. Extremely tough fighter.", avgWeight: 5.0, avgLength: 22.0 },
  { commonName: "Gar (Longnose)", scientificName: "Lepisosteus osseus", description: "Prehistoric-looking fish with long snout and thick scales.", avgWeight: 6.0, avgLength: 36.0 },
  { commonName: "White Perch", scientificName: "Morone americana", description: "Schooling fish found in brackish and freshwater of the East Coast.", avgWeight: 1.0, avgLength: 10.0 },
  { commonName: "Kokanee Salmon", scientificName: "Oncorhynchus nerka", description: "Landlocked sockeye salmon found in lakes throughout the West.", avgWeight: 2.0, avgLength: 14.0 },
  { commonName: "Chinook Salmon", scientificName: "Oncorhynchus tshawytscha", description: "The king of salmon. Largest Pacific salmon species.", avgWeight: 20.0, avgLength: 36.0 },
  { commonName: "Steelhead", scientificName: "Oncorhynchus mykiss", description: "Sea-run rainbow trout. Prized for long, powerful runs.", avgWeight: 8.0, avgLength: 28.0 },
  { commonName: "Muskie (Tiger)", scientificName: "Esox masquinongy x lucius", description: "Hybrid between muskellunge and northern pike. Sterile but aggressive.", avgWeight: 10.0, avgLength: 32.0 },
];

const spots = [
  { name: "Lake Fork", type: "lake", latitude: 32.8857, longitude: -95.5594, description: "Premier trophy bass lake in East Texas. Known for producing giant largemouth bass.", state: "Texas", county: "Wood" },
  { name: "Potomac River", type: "river", latitude: 38.9072, longitude: -77.0369, description: "Historic river with excellent smallmouth bass fishing near Washington D.C.", state: "Virginia", county: "Fairfax" },
  { name: "Lake Okeechobee", type: "lake", latitude: 26.9467, longitude: -80.8297, description: "Florida's inland sea. World-class largemouth bass fishing.", state: "Florida", county: "Palm Beach" },
  { name: "Chesapeake Bay", type: "coastal", latitude: 37.0, longitude: -76.0, description: "Largest estuary in the US. Legendary striped bass fishery.", state: "Maryland", county: "Anne Arundel" },
  { name: "Millpond Park", type: "pond", latitude: 40.7282, longitude: -73.7949, description: "Small community pond stocked with bluegill, bass, and catfish.", state: "New York", county: "Nassau" },
  { name: "Kenai River", type: "river", latitude: 60.5544, longitude: -149.8047, description: "World-famous king salmon river on the Kenai Peninsula.", state: "Alaska", county: "Kenai Peninsula" },
  { name: "Port Aransas Jetties", type: "coastal", latitude: 27.8276, longitude: -97.0611, description: "Popular inshore fishing destination on the Texas Gulf Coast.", state: "Texas", county: "Nueces" },
  { name: "Dale Hollow Lake", type: "lake", latitude: 36.6037, longitude: -85.4264, description: "Clear mountain lake on the TN/KY border. World record smallmouth bass.", state: "Tennessee", county: "Clay" },
  { name: "Farm Pond", type: "pond", latitude: 35.2271, longitude: -80.8431, description: "Typical rural farm pond stocked with bass, bluegill, and catfish.", state: "North Carolina", county: "Mecklenburg" },
  { name: "Mississippi River (Pool 4)", type: "river", latitude: 44.0805, longitude: -91.6550, description: "Excellent walleye and sauger fishing in the backwaters near Lake City, MN.", state: "Minnesota", county: "Wabasha" },
];

const spotSpeciesMapping: Record<string, string[]> = {
  "Lake Fork": ["Largemouth Bass", "Channel Catfish", "Crappie (White)", "Bluegill", "Carp (Common)"],
  "Potomac River": ["Smallmouth Bass", "Largemouth Bass", "Channel Catfish", "Blue Catfish", "Striped Bass", "White Perch"],
  "Lake Okeechobee": ["Largemouth Bass", "Bluegill", "Crappie (Black)", "Channel Catfish", "Bowfin", "Gar (Longnose)"],
  "Chesapeake Bay": ["Striped Bass", "Blue Catfish", "White Perch", "Speckled Trout", "Flounder (Southern)", "Black Drum", "Sheepshead"],
  "Millpond Park": ["Bluegill", "Largemouth Bass", "Channel Catfish", "Pumpkinseed", "Carp (Common)"],
  "Kenai River": ["Chinook Salmon", "Rainbow Trout", "Steelhead"],
  "Port Aransas Jetties": ["Redfish (Red Drum)", "Speckled Trout", "Sheepshead", "Black Drum", "Flounder (Southern)", "King Mackerel", "Spanish Mackerel"],
  "Dale Hollow Lake": ["Smallmouth Bass", "Largemouth Bass", "Walleye", "Rainbow Trout", "Crappie (Black)", "Bluegill"],
  "Farm Pond": ["Largemouth Bass", "Bluegill", "Channel Catfish", "Redear Sunfish"],
  "Mississippi River (Pool 4)": ["Walleye", "Sauger", "Smallmouth Bass", "Channel Catfish", "Northern Pike", "Freshwater Drum", "White Bass"],
};

async function main() {
  console.log("Seeding database...");

  // Upsert species
  const speciesMap: Record<string, string> = {};
  for (const s of species) {
    const created = await prisma.species.upsert({
      where: { commonName: s.commonName },
      update: {},
      create: s,
    });
    speciesMap[s.commonName] = created.id;
  }
  console.log(`Seeded ${species.length} species`);

  // Create spots + link species
  for (const spot of spots) {
    const createdSpot = await prisma.fishingSpot.create({ data: spot });

    const speciesNames = spotSpeciesMapping[spot.name] ?? [];
    for (const name of speciesNames) {
      const speciesId = speciesMap[name];
      if (speciesId) {
        await prisma.spotSpecies.create({
          data: {
            spotId: createdSpot.id,
            speciesId,
            source: "wildlife_agency",
            confidence: 0.9,
          },
        });
      }
    }
  }
  console.log(`Seeded ${spots.length} fishing spots with species`);

  console.log("Seeding complete!");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

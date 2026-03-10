const KNOWN_SPECIES = [
  "largemouth bass", "smallmouth bass", "spotted bass", "striped bass",
  "rainbow trout", "brown trout", "brook trout", "lake trout",
  "bluegill", "redear sunfish", "pumpkinseed", "crappie", "black crappie", "white crappie",
  "channel catfish", "blue catfish", "flathead catfish",
  "walleye", "sauger", "northern pike", "muskellunge", "muskie", "chain pickerel",
  "yellow perch", "white bass", "carp", "freshwater drum",
  "redfish", "red drum", "speckled trout", "seatrout", "flounder",
  "snook", "tarpon", "red snapper", "grouper", "mahi", "dolphinfish",
  "king mackerel", "spanish mackerel", "sheepshead", "black drum",
  "pompano", "cobia", "wahoo", "yellowfin tuna", "sailfish",
  "peacock bass", "bowfin", "gar", "steelhead", "salmon", "chinook", "kokanee",
  "perch", "sunfish", "catfish", "bass", "trout", "pike",
];

interface RedditPost {
  title: string;
  selftext: string;
  subreddit: string;
  score: number;
}

export interface ScrapedSpecies {
  commonName: string;
  mentions: number;
  confidence: number;
}

export async function scrapeRedditForSpecies(locationName: string): Promise<ScrapedSpecies[]> {
  const query = encodeURIComponent(`${locationName} fishing`);
  const url = `https://www.reddit.com/search.json?q=${query}&limit=50&sort=relevance&t=all`;

  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "FishFinder/1.0" },
    });

    if (!res.ok) return [];

    const data = await res.json();
    const posts: RedditPost[] =
      data?.data?.children?.map((c: { data: RedditPost }) => c.data) ?? [];

    const speciesMentions: Record<string, number> = {};

    for (const post of posts) {
      const text = `${post.title} ${post.selftext}`.toLowerCase();
      for (const species of KNOWN_SPECIES) {
        if (text.includes(species)) {
          const normalized = normalizeSpeciesName(species);
          speciesMentions[normalized] = (speciesMentions[normalized] ?? 0) + 1;
        }
      }
    }

    return Object.entries(speciesMentions)
      .map(([name, mentions]) => ({
        commonName: name,
        mentions,
        confidence: Math.min(0.9, 0.3 + mentions * 0.1),
      }))
      .sort((a, b) => b.mentions - a.mentions);
  } catch {
    return [];
  }
}

function normalizeSpeciesName(name: string): string {
  const mapping: Record<string, string> = {
    bass: "Largemouth Bass",
    "largemouth bass": "Largemouth Bass",
    "smallmouth bass": "Smallmouth Bass",
    "spotted bass": "Spotted Bass",
    "striped bass": "Striped Bass",
    trout: "Rainbow Trout",
    "rainbow trout": "Rainbow Trout",
    "brown trout": "Brown Trout",
    "brook trout": "Brook Trout",
    "lake trout": "Lake Trout",
    bluegill: "Bluegill",
    sunfish: "Bluegill",
    "redear sunfish": "Redear Sunfish",
    pumpkinseed: "Pumpkinseed",
    crappie: "Crappie (Black)",
    "black crappie": "Crappie (Black)",
    "white crappie": "Crappie (White)",
    catfish: "Channel Catfish",
    "channel catfish": "Channel Catfish",
    "blue catfish": "Blue Catfish",
    "flathead catfish": "Flathead Catfish",
    walleye: "Walleye",
    sauger: "Sauger",
    pike: "Northern Pike",
    "northern pike": "Northern Pike",
    muskie: "Muskellunge",
    muskellunge: "Muskellunge",
    "chain pickerel": "Chain Pickerel",
    perch: "Yellow Perch",
    "yellow perch": "Yellow Perch",
    "white bass": "White Bass",
    carp: "Carp (Common)",
    "freshwater drum": "Freshwater Drum",
    redfish: "Redfish (Red Drum)",
    "red drum": "Redfish (Red Drum)",
    "speckled trout": "Speckled Trout",
    seatrout: "Speckled Trout",
    flounder: "Flounder (Southern)",
    snook: "Snook",
    tarpon: "Tarpon",
    "red snapper": "Snapper (Red)",
    grouper: "Grouper (Red)",
    mahi: "Mahi-Mahi",
    dolphinfish: "Mahi-Mahi",
    "king mackerel": "King Mackerel",
    "spanish mackerel": "Spanish Mackerel",
    sheepshead: "Sheepshead",
    "black drum": "Black Drum",
    pompano: "Pompano (Florida)",
    cobia: "Cobia",
    wahoo: "Wahoo",
    "yellowfin tuna": "Tuna (Yellowfin)",
    sailfish: "Sailfish",
    "peacock bass": "Peacock Bass",
    bowfin: "Bowfin",
    gar: "Gar (Longnose)",
    steelhead: "Steelhead",
    salmon: "Chinook Salmon",
    chinook: "Chinook Salmon",
    kokanee: "Kokanee Salmon",
  };

  return mapping[name] ?? name.split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

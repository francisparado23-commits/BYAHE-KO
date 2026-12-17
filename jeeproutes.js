const JEEP_ROUTES = [
];

const TOWNS = {
  "meycauayan": ["meycauayan"],
  "obando": ["obando"],
  "marilao": ["marilao"],
  "bocaue": ["bocaue"],
  "balagtas": ["balagtas"],
  "guiguinto": ["guiguinto"],
  "bulakan": ["bulakan"],
  "malolos": ["malolos"],
  "paombong": ["paombong"],
  "hagonoy": ["hagonoy"],
  "calumpit": ["calumpit"],
  "pulilan": ["pulilan"],
  "plaridel": ["plaridel"],
  "bustos": ["bustos"],
  "san rafael": ["san rafael"],
  "san ildefonso": ["san ildefonso"],
  "san miguel": ["san miguel"],
  "angat": ["angat"],
  "norzagaray": ["norzagaray"],
  "pandi": ["pandi"],
  "santa maria": ["santa maria"],
  "san jose del monte": ["san jose del monte"],
  "baliuag": ["baliuag", "baliwag"],
  "doña remedios trinidad": ["doña remedios trinidad", "dona remedios trinidad"],
};

const sampleTerminals = Object.freeze({
  "meycauayan": "Meycauayan Sunrise Terminal",
  "obando": "Obando Riverside Terminal",
  "marilao": "Marilao Greenfield Terminal",
  "bocaue": "Bocaue Lantern Terminal",
  "balagtas": "Balagtas Poet's Corner Terminal",
  "guiguinto": "Guiguinto Garden Terminal",
  "bulakan": "Bulakan Old Town Terminal",
  "malolos": "Malolos Heritage Terminal",
  "paombong": "Paombong Fishpond Terminal",
  "hagonoy": "Hagonoy Bayside Terminal",
  "calumpit": "Calumpit Bridgeview Terminal",
  "pulilan": "Pulilan Carabao Terminal",
  "plaridel": "Plaridel Skyline Terminal",
  "bustos": "Bustos Damside Terminal",
  "san rafael": "San Rafael Ricefield Terminal",
  "san ildefonso": "San Ildefonso Harvest Terminal",
  "san miguel": "San Miguel Sweet Corner Terminal",
  "angat": "Angat Riverbend Terminal",
  "norzagaray": "Norzagaray Hillside Terminal",
  "pandi": "Pandi Meadow Terminal",
  "santa maria": "Santa Maria Market View Terminal",
  "san jose del monte": "SJDM Mountain Gate Terminal",
  "baliuag": "Baliuag Clocktower Terminal",
  "doña remedios trinidad": "DRT Forest Trail Terminal",
});

function findTowns(message) {
  const text = message.toLowerCase();
  const found = [];
  for (const [town, spellings] of Object.entries(TOWNS)) {
    for (const s of spellings) {
      const at = text.search(new RegExp(`\\b${s}\\b`));
      if (at !== -1) {
        const isOrigin = /\b(from|mula|galing)\s+(sa\s+)?$/.test(text.slice(0, at));
        found.push({ town, at, isOrigin });
        break;
      }
    }
  }
  return found.sort((a, b) => a.at - b.at);
}

function recommendRoute(message, currentTown = "marilao") {
  const towns = findTowns(message);
  const origin = towns.find((t) => t.isOrigin)?.town ?? currentTown;
  const destination = towns.find((t) => !t.isOrigin && t.town !== origin)?.town;

  if (!destination) return "Which town do you want to go to?";

  const route = JEEP_ROUTES.find((r) => r.from === origin && r.to === destination);
  if (!route) {
    return `I don't have a verified jeep route from ${origin} to ${destination} yet. Please ask at the nearest terminal.`;
  }

  const jeeps = route.signboards.map((s) => `"${s}"`).join(", then ");
  return `Ride the jeep with signboard ${jeeps}.`;
}

function normalizeTownName(town) {
  return town.toLowerCase()
    .replace(/^baliwag$/, "baliuag")
    .replace(/^dona remedios trinidad$/, "doña remedios trinidad");
}

function findMatchingRoutes(from, to) {
  const start = normalizeTownName(from);
  const destination = normalizeTownName(to);
  return JEEP_ROUTES.filter((route) =>
    normalizeTownName(route.from) === start &&
    normalizeTownName(route.to) === destination
  );
}

function getSampleTerminal(town) {
  const normalized = normalizeTownName(town);
  return sampleTerminals[normalized] ?? null;
}

window.JeepRoutes = Object.freeze({
  routes: Object.freeze(JEEP_ROUTES),
  sampleTerminals,
  findMatchingRoutes,
  getSampleTerminal,
});
const CANONICAL_TOWNS = [
  "Meycauayan",
  "Obando",
  "Marilao",
  "Bocaue",
  "Balagtas",
  "Guiguinto",
  "Bulakan",
  "Malolos",
  "Paombong",
  "Hagonoy",
  "Calumpit",
  "Pulilan",
  "Plaridel",
  "Bustos",
  "San Rafael",
  "San Ildefonso",
  "San Miguel",
  "Angat",
  "Norzagaray",
  "Pandi",
  "Santa Maria",
  "San Jose del Monte",
  "Baliuag",
  "Doña Remedios Trinidad",
];

const TOWN_ALIASES = {
  baliwag: "Baliuag",
  "dona remedios trinidad": "Doña Remedios Trinidad",
};

const SYSTEM_PROMPT = `You identify a user's intent for a Bulacan route chat.
Return only a JSON object with:
- intent: one of route, terminal, arrival, greeting, unrelated
- start: canonical town name or null
- destination: canonical town name or null

Allowed towns: ${CANONICAL_TOWNS.join(", ")}.
Use "Baliuag" for "baliwag".
Use "Doña Remedios Trinidad" for "dona remedios trinidad".
Classify "I'm at X", "nandito ako sa X", and similar wording as arrival with start X.
Classify a request for a terminal as terminal.
Classify route/trip/direction requests as route.
Classify thanks, greetings, hello, goodbye as greeting.
Classify everything else as unrelated.
Never create a route, terminal, fare, or answer text.`;

function normalizeTown(value) {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  const alias = TOWN_ALIASES[normalized];
  if (alias) return alias;
  return CANONICAL_TOWNS.find(
    (town) => town.toLowerCase() === normalized
  ) || null;
}

function validateClassification(value) {
  if (!value || typeof value !== "object") return null;
  const intents = ["route", "terminal", "arrival", "greeting", "unrelated"];
  if (!intents.includes(value.intent)) return null;
  return {
    intent: value.intent,
    start: normalizeTown(value.start),
    destination: normalizeTown(value.destination),
  };
}

function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
    body: JSON.stringify(body),
  };
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return jsonResponse(405, { error: "Method not allowed" });
  }

  if (!process.env.OPENAI_API_KEY) {
    return jsonResponse(503, { error: "AI classifier is not configured" });
  }

  let message;
  try {
    const body = JSON.parse(event.body || "{}");
    message = typeof body.message === "string" ? body.message.trim() : "";
  } catch {
    return jsonResponse(400, { error: "Invalid JSON" });
  }

  if (!message || message.length > 500) {
    return jsonResponse(400, { error: "Message is required and must be under 500 characters" });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: message },
        ],
      }),
    });

    if (!response.ok) {
      return jsonResponse(502, { error: "AI classifier request failed" });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    const classification = validateClassification(
      content ? JSON.parse(content) : null
    );
    if (!classification) {
      return jsonResponse(502, { error: "AI classifier returned invalid data" });
    }

    return jsonResponse(200, classification);
  } catch {
    return jsonResponse(502, { error: "AI classifier request failed" });
  }
};

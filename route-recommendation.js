(() => {
    const places = [
        'Malolos', 'Meycauayan', 'San Jose del Monte', 'Angat', 'Balagtas',
        'Baliuag', 'Bocaue', 'Bulakan', 'Bustos', 'Calumpit',
        'Doña Remedios Trinidad', 'Guiguinto', 'Hagonoy', 'Marilao',
        'Norzagaray', 'Obando', 'Pandi', 'Paombong', 'Plaridel', 'Pulilan',
        'San Ildefonso', 'San Miguel', 'San Rafael', 'Santa Maria'
    ];
    const roadLinks = [
        ['MacArthur Hwy', ['Meycauayan', 'Marilao', 'Bocaue', 'Balagtas', 'Guiguinto', 'Malolos', 'Calumpit']],
        ['Cagayan Valley Rd', ['Guiguinto', 'Plaridel', 'Baliuag', 'Bustos', 'San Rafael', 'San Ildefonso', 'San Miguel']],
        ['Quirino Hwy', ['San Jose del Monte', 'Norzagaray', 'Angat']],
        ['Plaridel–Pulilan Rd', ['Plaridel', 'Pulilan', 'Calumpit']],
        ['Marilao–Sta. Maria Rd', ['Marilao', 'Santa Maria', 'San Jose del Monte']],
        ['Bocaue–Pandi Rd', ['Bocaue', 'Pandi', 'Santa Maria']],
        ['Pandi–Angat Rd', ['Pandi', 'Angat']],
        ['Angat–San Rafael Rd', ['Angat', 'San Rafael']],
        ['Angat–DRT Rd', ['Angat', 'Doña Remedios Trinidad']],
        ['Malolos–Hagonoy Rd', ['Malolos', 'Paombong', 'Hagonoy']],
        ['Calumpit–Hagonoy Rd', ['Calumpit', 'Hagonoy']],
        ['Coastal Rd', ['Malolos', 'Bulakan', 'Obando', 'Meycauayan']]
    ];
    const placeAliases = {
        'Baliuag': ['baliwag'],
        'Doña Remedios Trinidad': ['dona remedios trinidad']
    };
    const townCoordinates = {
        'Malolos': [14.843, 120.811],
        'Meycauayan': [14.737, 120.961],
        'San Jose del Monte': [14.814, 121.045],
        'Angat': [14.934, 121.030],
        'Balagtas': [14.815, 120.911],
        'Baliuag': [14.954, 120.897],
        'Bocaue': [14.798, 120.926],
        'Bulakan': [14.793, 120.879],
        'Bustos': [14.955, 120.913],
        'Calumpit': [14.916, 120.763],
        'Doña Remedios Trinidad': [15.030, 121.100],
        'Guiguinto': [14.833, 120.878],
        'Hagonoy': [14.834, 120.735],
        'Marilao': [14.758, 120.948],
        'Norzagaray': [14.912, 121.043],
        'Obando': [14.710, 120.936],
        'Pandi': [14.865, 120.960],
        'Paombong': [14.833, 120.790],
        'Plaridel': [14.886, 120.857],
        'Pulilan': [14.899, 120.847],
        'San Ildefonso': [15.073, 120.941],
        'San Miguel': [15.145, 120.976],
        'San Rafael': [14.978, 120.945],
        'Santa Maria': [14.819, 121.019]
    };
    const adjacency = Object.fromEntries(places.map((place) => [place, []]));

    roadLinks.forEach(([road, towns]) => {
        for (let index = 0; index < towns.length - 1; index++) {
            const from = towns[index];
            const to = towns[index + 1];
            adjacency[from].push({ town: to, road });
            adjacency[to].push({ town: from, road });
        }
    });

    function findPlaces(question) {
        const normalized = question.toLowerCase();
        return places
            .map((name) => {
                const terms = [name.toLowerCase(), ...(placeAliases[name] || [])];
                const matches = terms
                    .map((term) => normalized.indexOf(term))
                    .filter((match) => match !== -1);
                const index = matches.length ? Math.min(...matches) : -1;
                return { name, index };
            })
            .filter((match) => match.index !== -1)
            .sort((a, b) => a.index - b.index);
    }

    function findRoadPath(start, destination) {
        const queue = [start];
        const visited = new Set([start]);
        const previous = new Map();

        while (queue.length) {
            const current = queue.shift();
            if (current === destination) break;
            adjacency[current].forEach(({ town, road }) => {
                if (visited.has(town)) return;
                visited.add(town);
                previous.set(town, { from: current, road });
                queue.push(town);
            });
        }

        if (!visited.has(destination)) return null;
        const path = [];
        for (let town = destination; town !== start;) {
            const step = previous.get(town);
            path.unshift({ from: step.from, to: town, road: step.road });
            town = step.from;
        }
        return path;
    }

    function recommend(start, destination) {
        if (start === destination) {
            return `You entered ${start} as both the start and destination. Enter two different towns.`;
        }

        const path = findRoadPath(start, destination);
        if (!path) return `No road route between ${start} and ${destination} is included in this program.`;

        const segments = [];
        path.forEach(({ from, to, road }) => {
            const lastSegment = segments[segments.length - 1];
            if (lastSegment && lastSegment.road === road) {
                lastSegment.towns.push(to);
            } else {
                segments.push({ road, towns: [from, to] });
            }
        });
        const route = segments
            .map(({ road, towns }) => `${towns.join(' → ')} via ${road}`)
            .join('; ');

        return `Recommendation: ${route}.`;
    }

    function hasRoadRoute(start, destination) {
        return start !== destination && findRoadPath(start, destination) !== null;
    }

    function getRoadRoute(start, destination) {
        if (start === destination) return [];
        return findRoadPath(start, destination);
    }

    function getCoordinates(town) {
        const alias = town.toLowerCase();
        const canonical = places.find((place) =>
            place.toLowerCase() === alias ||
            (placeAliases[place] || []).includes(alias)
        );
        return canonical ? townCoordinates[canonical] : null;
    }

    window.BulacanRoutes = Object.freeze({
        places: Object.freeze(places),
        findPlaces,
        recommend,
        hasRoadRoute,
        getRoadRoute,
        getCoordinates
    });
})();

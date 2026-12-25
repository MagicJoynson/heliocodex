// What each spacecraft did at each stop, for the routes on /spacecraft. The facts are the ones on that craft's own page,
// with its sources. The paths, and where each stop falls on them, come from JPL Horizons: scripts/build-craft-paths.py.
export interface Stop {
  when: string; at: string; did: string;
  /** a small photograph from public/img/thumbs; not to scale */
  img?: string;
  /** which way its name goes from the point on the drawing; left out when another name stands for it */
  name?: string; side?: 'up' | 'down' | 'left' | 'right';
  /** where the name goes instead, joined to the point by a thin line, when every side of it is crossed by the path */
  lead?: [number, number];
}
/** In order of launch. Each stop answers, in order, to a point in craft-paths.json. */
export const ROUTES: { id: string; line: string; stops: Stop[]; end: string; endName?: string; alt: string }[] = [
  {
    id: 'voyager-2', line: 'Each planet’s gravity threw it on to the next.',
    stops: [
      { when: 'August 1977', at: 'Earth', did: 'Launched, a little before its twin.', img: 'earth', name: 'Earth 1977', side: 'up' },
      { when: 'July 1979', at: 'Jupiter', did: 'It found Adrastea, a small inner moon.', img: 'jupiter', name: 'Jupiter 1979', lead: [125, 490] },
      { when: 'August 1981', at: 'Saturn', did: 'Bent towards Uranus.', img: 'saturn', name: 'Saturn 1981', side: 'down' },
      { when: 'January 1986', at: 'Uranus', did: 'Ten new moons and two new rings.', img: 'uranus', name: 'Uranus 1986', side: 'down' },
      { when: 'August 1989', at: 'Neptune', did: 'The Great Dark Spot, and four of its five rings.', img: 'neptune', name: 'Neptune 1989', side: 'left' },
    ],
    end: 'Nothing has been back to Uranus or Neptune since. Out between the stars since November 2018, and still in touch.',
    alt: 'The path curls out from the Earth to Jupiter and Saturn, then runs in long straight stretches to Uranus and Neptune, turning a little at each.',
  },
  {
    id: 'voyager-1', line: 'Two planets, then straight out.',
    stops: [
      { when: 'September 1977', at: 'Earth', did: 'Launched second, on a faster route. It overtook its twin in December.', img: 'earth', name: 'Earth 1977', side: 'up' },
      { when: 'March 1979', at: 'Jupiter', did: 'Active volcanoes on Io.', img: 'jupiter', name: 'Jupiter 1979', lead: [125, 335] },
      { when: 'November 1980', at: 'Saturn', did: 'Five new moons and a new ring.', img: 'saturn', name: 'Saturn 1980', side: 'down' },
    ],
    end: 'The first to reach interstellar space, in August 2012. It is the farthest thing we have ever sent.',
    alt: 'The path curves out from the Earth to Jupiter, on to Saturn, and then away in a straight line.',
  },
  {
    id: 'galileo', line: 'One push from Venus and two from the Earth to gain the speed.',
    stops: [
      { when: 'October 1989', at: 'Earth', did: 'Let go from the space shuttle Atlantis.' },
      { when: 'February 1990', at: 'Venus', did: 'A first push from its gravity.', img: 'venus', name: 'Venus 1990', lead: [178, 605] },
      { when: 'December 1990', at: 'Earth', did: 'A second push, and then past the asteroid Gaspra in October 1991.', img: 'earth', name: 'Earth 1990 and 1992', side: 'up' },
      { when: 'December 1992', at: 'Earth', did: 'A third push, and then past Ida in August 1993, where it found a moon round an asteroid.' },
      { when: 'December 1995', at: 'Jupiter', did: 'Into orbit, for 34 turns round the planet.', img: 'jupiter', name: 'Jupiter 1995', lead: [575, 845] },
    ],
    end: 'It stayed with Jupiter for almost eight years. On 21 September 2003 it was steered into the planet, to protect Europa.', endName: '2003',
    alt: 'The path makes widening loops past Venus and twice past the Earth, swings out to Jupiter, and follows Jupiter’s orbit for two thirds of a turn.',
  },
  {
    id: 'cassini-huygens', line: 'Three planets helped it on its way to a fourth, and Venus did it twice.',
    stops: [
      { when: 'October 1997', at: 'Earth', did: 'Launched towards the Sun, not away from it.' },
      { when: 'April 1998', at: 'Venus', did: 'The first of two passes.' },
      { when: 'June 1999', at: 'Venus', did: 'The second.' },
      { when: 'August 1999', at: 'Earth', did: 'Past home, 55 days later.' },
      { when: 'December 2000', at: 'Jupiter', did: 'The last push.', img: 'jupiter', name: 'Jupiter 2000', side: 'right' },
      { when: 'July 2004', at: 'Saturn', did: 'Into orbit, for 13 years and 294 turns.', img: 'saturn', name: 'Saturn 2004', side: 'right' },
    ],
    end: 'It found jets of water on Enceladus. With its fuel nearly gone, it was flown into Saturn on 15 September 2017.', endName: '2017',
    alt: 'The path loops twice round the Sun past Venus and the Earth, sweeps out past Jupiter to Saturn, and follows Saturn’s orbit for nearly half a turn.',
  },
  {
    id: 'new-horizons', line: 'The fastest launch of all, and almost a straight line.',
    stops: [
      { when: 'January 2006', at: 'Earth', did: 'Left at about 58,500 km an hour.', img: 'earth', name: 'Earth 2006', side: 'up' },
      { when: 'February 2007', at: 'Jupiter', did: 'A push that cut three years off the trip.', img: 'jupiter', name: 'Jupiter 2007', side: 'down' },
      { when: 'July 2015', at: 'Pluto', did: 'Icy mountains and a bright plain shaped like a heart.', img: 'pluto', name: 'Pluto 2015', side: 'down' },
      { when: 'January 2019', at: 'Arrokoth', did: 'The most distant world explored up close.', img: 'arrokoth', name: 'Arrokoth 2019', side: 'left' },
    ],
    end: 'Still travelling out through the Kuiper belt.',
    alt: 'The path runs almost straight from the Earth, bends slightly at Jupiter, and goes on to Pluto and Arrokoth.',
  },
  {
    id: 'juno', line: 'Out past Mars, back to the Earth, and off again.',
    stops: [
      { when: 'August 2011', at: 'Earth', did: 'Launched, too slow to reach Jupiter in one go.', },
      { when: 'October 2013', at: 'Earth', did: 'Back past home for a push.', img: 'earth', name: 'Earth 2013', side: 'right' },
      { when: 'July 2016', at: 'Jupiter', did: 'A 35-minute engine burn put it into orbit.', img: 'jupiter', name: 'Jupiter 2016', side: 'right' },
    ],
    end: 'Still in orbit there, on sunlight alone.', endName: 'Now',
    alt: 'The path makes one wide loop out past Mars and back to the Earth, then swings out to Jupiter and follows its orbit for most of a turn.',
  },
  {
    id: 'parker-solar-probe', line: 'Inwards, a little closer each time.',
    stops: [
      { when: 'August 2018', at: 'Earth', did: 'Launched to fall towards the Sun.', img: 'earth', name: 'Earth 2018', side: 'down' },
    ],
    end: 'Venus slowed it down seven times, the last in November 2024, and each pass tightened the loop. It now comes within about 6.1 million km of the Sun’s surface, and made its 30th close pass on 1 December 2026.',
    alt: 'The path is a nest of long loops round the Sun. The first ones reach out to the orbit of Venus and the later ones are smaller.',
  },
];

---
lastChecked: 2026-12-27
sources:
  - { label: "NASA, orbits and Kepler’s laws", url: "https://science.nasa.gov/solar-system/orbits-and-keplers-laws/" }
  - { label: "JPL Horizons, positions of Mars from the Sun", url: "https://ssd.jpl.nasa.gov/horizons/" }
  - { label: "NASA NSSDC Mars fact sheet", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html" }
questions:
  - kind: recall
    q: "Which quantity does the second law say stays constant as a planet goes round?"
    a: "Its angular momentum, so r times the sideways speed stays the same."
    why: "The Sun’s pull acts along the line to the planet, so it cannot twist the planet round the Sun."
  - kind: apply
    q: "How many positions of a planet does it take to fix the shape, size and direction of its orbit, if the Sun is known to be at a focus?"
    a: "Three."
    why: "The formula for 1/r has three unknown numbers, so three distances and angles give three equations."
  - kind: mistake
    q: "Is the Sun at the centre of a planet’s elliptical orbit?"
    a: "No. It is at one focus, a distance ae from the centre."
    why: "The other focus is empty, and the two distances from the foci to any point on the ellipse always add up to 2a."
---
Kepler's laws came from one planet. This level does what he did, fits Mars, with far better positions than he had and a shortcut he did not use.

**What Kepler had.** Tycho Brahe had made the most accurate sightings of the age, without a telescope, and set Kepler to explain the motion of Mars. For years Kepler tried to make them fit a circle. They would not, and the answer was an ellipse.&#8288;<a class="src" href="https://science.nasa.gov/solar-system/orbits-and-keplers-laws/" aria-label="Source: NASA, orbits and Kepler’s laws"></a> Tycho's sightings gave only the direction of Mars as seen from a moving Earth, so Kepler had to work the distances out for himself.

**What we use.** The positions below are not Tycho's. They are computed by NASA's Jet Propulsion Laboratory, from modern tracking, and give Mars's place as seen from the Sun.&#8288;<a class="src" href="https://ssd.jpl.nasa.gov/horizons/" aria-label="Source: JPL Horizons, positions of Mars from the Sun"></a> One is taken every 57 days through one circuit. The distance is in astronomical units, au, the Earth's average distance from the Sun. The angle is how far Mars has gone round since the first date, measured in the plane of its orbit, which we work out from JPL's figures.

| Date | Distance, au | Angle |
| --- | --- | --- |
| **1 Jan 2025** | 1.61261 | 0.00° |
| 27 Feb 2025 | 1.65424 | 25.81° |
| 25 Apr 2025 | 1.66574 | 50.78° |
| 21 Jun 2025 | 1.64530 | 75.90° |
| **17 Aug 2025** | 1.59617 | 102.12° |
| 13 Oct 2025 | 1.52732 | 130.40° |
| 9 Dec 2025 | 1.45445 | 161.50° |
| 4 Feb 2026 | 1.39906 | 195.55° |
| **2 Apr 2026** | 1.38158 | 231.46° |
| 29 May 2026 | 1.40930 | 267.10° |
| 25 Jul 2026 | 1.47082 | 300.50° |
| 20 Sep 2026 | 1.54448 | 330.90° |
| 16 Nov 2026 | 1.60981 | 358.62° |

The distance swings from 1.38 to 1.67 au. A circle centred on the Sun is already ruled out.

**The ellipse, turned into a straight sum.** An ellipse with the Sun at one focus has distance $r$ at angle $\theta$ given by

$$
r = \frac{a\,(1 - e^2)}{1 + e\cos(\theta - \theta_0)}
$$

where $a$ is half the long axis, $e$ says how stretched it is, and $\theta_0$ is the direction of the nearest point. Turn it upside down and it becomes much easier:

$$
\frac{1}{r} = A + B\cos\theta + C\sin\theta
$$

There are three unknowns, $A$, $B$ and $C$, so three positions are enough.

**Step one: three equations.** Take the three dates in heavy type.

$$
0.620114 = A + B
$$

$$
0.626501 = A - 0.209958\,B + 0.977710\,C
$$

$$
0.723807 = A - 0.623116\,B - 0.782129\,C
$$

**Step two: solve them.** They give $A = 0.662106$, $B = -0.041993$ and $C = -0.045436$.

**Step three: read off the orbit.**

$$
e = \frac{\sqrt{B^2 + C^2}}{A} = \frac{0.061868}{0.662106} = 0.0934
$$

$$
a = \frac{A}{A^2 - B^2 - C^2} = 1.5236\ \text{au}
$$

That is 227.93 million km. NASA's fact sheet lists 227.956 million km and an eccentricity of 0.0935.&#8288;<a class="src" href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html" aria-label="Source: NASA NSSDC Mars fact sheet"></a> The nearest point lies 227° round from where Mars was on 1 January 2025.

<figure class="photo">
  <img src="/img/learn/charts/mars-fitted.svg" alt="Mars's distance from the Sun against the angle it has gone round. Thirteen points rise to 1.67 astronomical units, fall to 1.38 and rise again, all lying on one smooth curve. Three of them, used to draw the curve, are larger. A dashed level line shows what a circle round the Sun would give." width="800" height="715" loading="lazy" />
  <figcaption><b data-k="diagram">A chart.</b> <b>Three points draw it, ten check it.</b> The curve is the ellipse from the three large points. The other ten positions were not used to make it. <span class="cap-credit">Drawn by Heliocodex from JPL's positions.</span></figcaption>
</figure>

**Step four: check the other ten.** Put each of their angles into the formula and compare the distance with JPL's. The worst miss is about 16,000 km, in a distance of some 228 million. Part of what is left over is real: the other planets pull on Mars, so its path is never quite an ellipse.

## The other two laws

**Equal areas.** JPL gives the speed of Mars as well as its place. Multiply the distance by the part of the speed that is at right angles to the line from the Sun, and on all thirteen dates the answer is 0.021141 au² a day, to within 7 parts in 100,000. Half of that is the area the line sweeps in a day, 0.010570 au².

It stays the same because the Sun's pull acts along the line, so it cannot twist the planet round. The planet's angular momentum, $m\,r\,v_\perp$, never changes.

This also tests the ellipse. An ellipse has an area of $\pi a^2 \sqrt{1 - e^2}$, which from our fit is 7.261 au². Sweeping 0.010570 au² a day for 686.94 days covers 7.261 au². The two agree, and the speeds were not used in the fit.

**The harmonic law.** With $a$ in astronomical units and the period $P$ in years, $P^2 = a^3$ for anything going round the Sun. So

$$
P = 1.5236^{\,3/2} = 1.8807\ \text{years}
$$

or 686.94 days. The fact sheet lists 686.980.&#8288;<a class="src" href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html" aria-label="Source: NASA NSSDC Mars fact sheet"></a>

**Why it works.** Newton showed that one pull, weakening with the square of the distance, gives all three laws. It also shows the small correction Kepler could not have seen. The period depends on the mass of the Sun and the planet together:

$$
P^2 = \frac{4\pi^2}{G\,(M + m)}\, a^3
$$

For Mars the planet's share is tiny. For Jupiter, with about a thousandth of the Sun's mass, it shows in the fourth figure.

**What this level leaves out.** The fit treats the Sun and one planet alone, and uses positions already worked out as seen from the Sun. Kepler's harder task was to get from directions seen on a moving Earth to places in space.

---
lastChecked: 2026-12-22
sources:
  - { label: "NASA, orbits and Kepler's laws", url: "https://science.nasa.gov/solar-system/orbits-and-keplers-laws/" }
  - { label: "NASA NSSDC planetary fact sheets", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/" }
  - { label: "NASA NSSDC comet fact sheet", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/cometfact.html" }
  - { label: "NSSDC: Earth fact sheet", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html" }
questions:
  - kind: recall
    q: "What does Kepler’s third law say, with the period in years and the distance in au?"
    a: "The period squared equals the average distance cubed."
    why: "Gravity weakens with the square of the distance and a wider orbit is longer, and together these make the year grow as the distance to the power 1.5."
  - kind: apply
    q: "Astronomers time a moon as it goes round a planet. What can they work out?"
    a: "The planet’s mass."
    why: "The same law holds for moons, with a constant that depends only on the mass of the body in the middle."
  - kind: mistake
    q: "Is the Earth’s orbit visibly lopsided?"
    a: "No. Its eccentricity is 0.017, too small to tell from a circle by eye."
    why: "Mars, at 0.094, is lopsided enough for Kepler to catch, which is why it gave the game away."
---
**First law: orbits are ellipses, with the Sun at one focus.** How stretched an ellipse is gets measured by its eccentricity, from 0 for a circle up towards 1 for a long thin loop. The planets' orbits are close to circles. The Earth's eccentricity is 0.017 and you could not tell its orbit from a circle by eye. Mars is more lopsided at 0.094: it swings between 206.7 and 249.3 million km from the Sun.&#8288;<a class="src" href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/" aria-label="Source: NASA NSSDC planetary fact sheet"></a> That difference was just big enough for Kepler to catch, which is why Mars gave the game away.

<figure class="photo">
  <img src="/img/learn/charts/an-ellipse-and-its-focus.svg" alt="An oval orbit with the Sun at a point right of centre and a cross marking an empty point the same distance left of centre. Bars below measure the distance from each end of the orbit to the Sun, and the whole length." width="800" height="700" loading="lazy" />
  <figcaption><b data-k="diagram">A diagram.</b> <b>Where the Sun sits.</b> Not at the centre, but at one of two points called foci. The other is empty. <i>a</i> is half the long length and <i>e</i> is the eccentricity, drawn here as 0.6, far more stretched than any planet's orbit. <span class="cap-credit">Drawn by Heliocodex.</span></figcaption>
</figure>

**Second law: a line from the Sun to a planet sweeps out equal areas in equal times.** Near the Sun the line is short, so the planet has to cover more of its path to sweep the same area. In other words it goes faster.&#8288;<a class="src" href="https://science.nasa.gov/solar-system/orbits-and-keplers-laws/" aria-label="Source: NASA, Orbits and Kepler's laws"></a> The Earth moves at 30.3 km/s when nearest the Sun in January and 29.3 km/s when furthest in July.&#8288;<a class="src" href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html" aria-label="Source: NSSDC: Earth fact sheet"></a> For a stretched orbit the change is huge. Halley's Comet passes the Sun at about 55 km/s and creeps round the far end of its orbit, out beyond Neptune, at less than 1 km/s.&#8288;<a class="src" href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/cometfact.html" aria-label="Source: Our own sum from NASA's comet fact sheet: 0.587 au at the nearest, half the long axis 17.94 au"></a>

<figure class="photo" data-beside="Third law:">
  <img src="/img/learn/charts/equal-areas-in-equal-times.svg" alt="The same oval orbit with two shaded slices reaching from the Sun to the path. The slice near the Sun is short and wide and the slice at the far end is long and thin. The two have the same area." width="800" height="700" loading="lazy" />
  <figcaption><b data-k="diagram">A diagram.</b> <b>Equal areas.</b> The planet takes the same time to cross each shaded slice, so it moves much faster on the near side. The orbit is drawn with an eccentricity of 0.6. <span class="cap-credit">Drawn by Heliocodex.</span></figcaption>
</figure>

**Third law: the square of the period goes as the cube of the orbit's size.**&#8288;<a class="src" href="https://science.nasa.gov/solar-system/orbits-and-keplers-laws/" aria-label="Source: NASA, Orbits and Kepler's laws"></a> With the period P in years and the average distance a in au, it could not be simpler:

P² = a³

| Planet | a (au) | a³ | P (years) | P² |
|---|---|---|---|---|
| Mercury | 0.387 | 0.058 | 0.241 | 0.058 |
| Earth | 1.000 | 1.000 | 1.000 | 1.000 |
| Mars | 1.524 | 3.54 | 1.881 | 3.54 |
| Jupiter | 5.203 | 140.9 | 11.86 | 140.7 |
| Neptune | 30.07 | 27,190 | 164.8 | 27,160 |

The two columns agree to about one part in a thousand. The small differences are real: the planets pull on one another, and their own mass counts for a little.

The same law holds for moons round a planet, but with a different constant, and the constant depends only on the mass of the thing in the middle. So timing a moon weighs its planet.&#8288;<a class="src" href="https://science.nasa.gov/solar-system/orbits-and-keplers-laws/" aria-label="Source: NASA, Orbits and Kepler's laws"></a> That is how the masses of Jupiter, Saturn, Uranus and Neptune were first measured, and it is still how the mass of almost everything in astronomy is found.

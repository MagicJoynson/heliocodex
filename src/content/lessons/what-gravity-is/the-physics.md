---
lastChecked: 2026-12-27
sources:
  - { label: "NASA/JPL astrodynamic parameters", url: "https://ssd.jpl.nasa.gov/astro_par.html" }
  - { label: "NASA NSSDC Mercury fact sheet", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/mercuryfact.html" }
  - { label: "NASA NSSDC Earth fact sheet", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html" }
  - { label: "Pogge, real-world relativity: the GPS navigation system", url: "https://www.astronomy.ohio-state.edu/pogge.1/Ast162/Unit5/gps.html" }
  - { label: "Delva and others, a gravitational redshift test using eccentric Galileo satellites", url: "https://arxiv.org/abs/1812.03711" }
  - { label: "Will, the confrontation between general relativity and experiment", url: "https://arxiv.org/abs/1403.7377" }
questions:
  - kind: recall
    q: "How much of the turning of Mercury’s orbit did Newton’s law leave unexplained?"
    a: "43 seconds of arc a century."
    why: "That is what was left after the pulls of the other planets had been allowed for, and Einstein’s formula gives the same amount."
  - kind: apply
    q: "A clock is carried higher above the Earth but kept still. Does it run faster or slower than one on the ground?"
    a: "Faster."
    why: "A clock runs slow by GM/(rc²) compared with one far away, and that fraction is smaller further from the centre."
  - kind: mistake
    q: "Do the clocks on navigation satellites run slow overall, because the satellites move fast?"
    a: "No. They run fast overall, by about 38 microseconds a day."
    why: "Being high up gains about 45 microseconds a day and moving fast loses only about 7."
---
This level follows two sums all the way to a measured number: the slow turning of Mercury's orbit, and the rate of a clock on a satellite. Both begin where Newton's law stops being quite enough.

**Newton's law, briefly.** Two masses pull on each other with a force

$$
F = \frac{G\, m_1 m_2}{r^2}
$$

and a small body at distance $r$ from a large mass $M$ falls with acceleration $GM/r^2$. Orbits are timed far more exactly than $G$ can be measured, so astronomers quote the product $GM$. For the Sun it is $1.32712 \times 10^{20}$ m³/s², and for the Earth $398{,}600$ km³/s².&#8288;<a class="src" href="https://ssd.jpl.nasa.gov/astro_par.html" aria-label="Source: NASA/JPL astrodynamic parameters"></a>

**How weak is weak?** General relativity agrees with Newton wherever gravity is weak and speeds are small. The measure of weakness is $GM/(rc^2)$, with $c$ the speed of light. It is $7 \times 10^{-10}$ at the surface of the Earth and $2 \times 10^{-6}$ at the surface of the Sun. Einstein's corrections are of this size, so they show only to someone who measures very finely, or who waits a very long time.

## Mercury's turning orbit

Under the Sun's pull alone, Newton's law gives an ellipse that never moves. Mercury's does move. Its nearest point to the Sun creeps forward, mostly because the other planets pull on it. In 1859 Le Verrier found that once those pulls had been allowed for, some turning was still left over. The modern value of the leftover is 43 seconds of arc a century.&#8288;<a class="src" href="https://arxiv.org/abs/1403.7377" aria-label="Source: Will, the confrontation between general relativity and experiment"></a>

Einstein's theory says that each orbit should turn forward by

$$
\Delta\phi = \frac{6\pi G M}{c^2\, a\,(1 - e^2)}
$$

even with no other planets at all. Here $a$ is half the long axis of the orbit and $e$ says how stretched it is.

<figure class="photo">
  <img src="/img/learn/charts/mercury-turning-orbit.svg" alt="The Sun with Mercury's oval orbit drawn twice. A solid ellipse has its nearest point to the right of the Sun. A dashed ellipse is turned 30 degrees, so its nearest point is higher." width="800" height="660" loading="lazy" />
  <figcaption><b data-k="diagram">A diagram.</b> <b>The turning orbit.</b> The oval has Mercury's true shape. The turn is drawn at 30 degrees so that it can be seen. At 43 seconds of arc a century, that much takes about 250,000 years, and the whole turning, with the planets' share, is faster. <span class="cap-credit">Drawn by Heliocodex.</span></figcaption>
</figure>

**Step one: the Sun's part.** Divide $GM$ by $c^2$ and the answer is a length, 1.477 km.

**Step two: the orbit's part.** Mercury has $a = 57.909$ million km and $e = 0.2056$, and goes round in 87.969 days.&#8288;<a class="src" href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/mercuryfact.html" aria-label="Source: NASA NSSDC Mercury fact sheet"></a> So $a(1 - e^2)$ is $57.909 \times (1 - 0.0423) = 55.46$ million km.

**Step three: one orbit.**

$$
\Delta\phi = 6\pi \times \frac{1.477}{55{,}460{,}000} = 5.02 \times 10^{-7}\ \text{radians}
$$

A radian is 206,265 seconds of arc, so this is 0.1035 seconds of arc.

**Step four: a century.** A century has 36,525 days, which is 415.2 orbits of Mercury. Then $415.2 \times 0.1035 = 43.0$ seconds of arc.

That is the leftover. Nothing was adjusted to make it fit: the sum uses only the Sun's $GM$, the speed of light and the shape of Mercury's orbit. Later tracking has made the comparison far finer, and it agrees with Einstein to about one part in ten thousand.&#8288;<a class="src" href="https://arxiv.org/abs/1403.7377" aria-label="Source: Will, the confrontation between general relativity and experiment"></a>

## Clocks on satellites

Two effects change the rate of a clock in orbit. A clock at distance $r$ from the Earth's centre runs slow, compared with one very far away, by the fraction $GM/(rc^2)$. A clock moving at speed $v$ runs slow by $v^2/(2c^2)$.

The satellites of the Global Positioning System fly about 20,000 km up at about 14,000 km an hour.&#8288;<a class="src" href="https://www.astronomy.ohio-state.edu/pogge.1/Ast162/Unit5/gps.html" aria-label="Source: Pogge, real-world relativity: the GPS navigation system"></a> The Earth's radius is 6,371 km.&#8288;<a class="src" href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html" aria-label="Source: NASA NSSDC Earth fact sheet"></a> So the clock on the ground is 6,371 km from the centre and the one in orbit about 26,371 km.

**Step one: height.** For the Earth, $GM/c^2$ is 0.443 cm. Divide that by each distance:

$$
\frac{0.00443\ \text{m}}{6{,}371{,}000\ \text{m}} - \frac{0.00443\ \text{m}}{26{,}371{,}000\ \text{m}} = 6.96 \times 10^{-10} - 1.68 \times 10^{-10} = 5.28 \times 10^{-10}
$$

The clock in orbit is slowed less, so it gains by this fraction. A day has 86,400 seconds, and the gain is 45.6 millionths of a second, or microseconds.

**Step two: speed.** 14,000 km an hour is 3.89 km a second, which is $1.30 \times 10^{-5}$ of the speed of light. Half the square of that is $8.4 \times 10^{-11}$. Over a day the clock loses 7.3 microseconds.

**Step three: the difference.** $45.6 - 7.3 = 38.3$ microseconds gained each day. The published figures are 45, 7 and 38.&#8288;<a class="src" href="https://www.astronomy.ohio-state.edu/pogge.1/Ast162/Unit5/gps.html" aria-label="Source: Pogge, real-world relativity: the GPS navigation system"></a> In 38 microseconds light travels 11.4 km, so a navigation system that ignored this would soon be useless. The clocks are set to allow for it.

**Has the height effect been tested by itself?** Yes, and by accident. Two satellites of Europe's Galileo system were left in oval orbits, so each one climbs and falls on every circuit and its clock should run faster, then slower, in step. A team followed them over 1,008 days and found the change agreed with Einstein's prediction to about 25 parts in a million.&#8288;<a class="src" href="https://arxiv.org/abs/1812.03711" aria-label="Source: Delva and others, a gravitational redshift test using eccentric Galileo satellites"></a>

## Light

A third correction is the bending of light. A ray passing a mass $M$ at closest distance $b$ turns through

$$
\alpha = \frac{4 G M}{c^2\, b}
$$

With the same 1.477 km for the Sun, and a ray grazing its edge, 695,700 km from the centre, this is $8.49 \times 10^{-6}$ radians, or 1.75 seconds of arc. The measurements of 1919 were good to only about 30 per cent. Radio telescopes have since confirmed the figure to 0.02 per cent.&#8288;<a class="src" href="https://arxiv.org/abs/1403.7377" aria-label="Source: Will, the confrontation between general relativity and experiment"></a>

**What this level leaves out.** These formulas are the first and largest corrections, good where gravity is weak. Near a neutron star or a black hole the number $GM/(rc^2)$ is no longer small, and the full theory has to be used.

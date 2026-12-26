---
lastChecked: 2026-12-25
sources:
  - { label: "Gaia archive (DR3 parallaxes)", url: "https://gea.esac.esa.int/archive/" }
  - { label: "GRAVITY Collaboration (2019): the distance to the Galactic centre", url: "https://arxiv.org/abs/1904.05721" }
  - { label: "NASA Earth Observatory: Cook’s view of the transit of Venus", url: "https://science.nasa.gov/earth/earth-observatory/cooks-view-of-the-transit-of-venus-78158/" }
  - { label: "NASA/JPL astrodynamic parameters", url: "https://ssd.jpl.nasa.gov/astro_par.html" }
  - { label: "ESA Gaia Data Release 3", url: "https://www.cosmos.esa.int/web/gaia/dr3" }
  - { label: "NASA, where the Voyagers are now", url: "https://science.nasa.gov/mission/voyager/where-are-voyager-1-and-voyager-2-now/" }
  - { label: "Reid and Menten, The First Stellar Parallaxes Revisited (2020): Bessel's 1838 paper on 61 Cygni", url: "https://arxiv.org/abs/2009.11913" }
  - { label: "Perryman, The History of Astrometry (European Physical Journal H, 2012): Bessel's 0.314 arcseconds for 61 Cygni", url: "https://arxiv.org/abs/1209.3563" }
  - { label: "Max Planck Institute for Radio Astronomy, The Distances of the Stars (2020): 61 Cygni at 10.4 light years", url: "https://www.mpifr-bonn.mpg.de/pressreleases/2020/11" }
  - { label: "ESA, Hipparcos overview", url: "https://www.esa.int/Science_Exploration/Space_Science/Hipparcos_overview" }
  - { label: "UC San Diego (APOLLO project), The Basics of Lunar Ranging", url: "https://tmurphy.physics.ucsd.edu/apollo/basics.html" }
  - { label: "NIST, To the Moon and Back in 2.5 Seconds", url: "https://www.nist.gov/nist-time-capsule/any-object-any-need-call-nist/moon-and-back-25-seconds" }
  - { label: "ESA, Hipparcos catalogue summary", url: "https://www.cosmos.esa.int/web/hipparcos/catalogue-summary" }
  - { label: "Joyce and others, new mass and distance estimates for Betelgeuse (arXiv, 2020)", url: "https://arxiv.org/abs/2006.09837" }
  - { label: "Schiller and Przybilla, quantitative spectroscopy of Deneb (arXiv, 2007)", url: "https://arxiv.org/abs/0712.0040" }
  - { label: "NASA Science, Messier 31", url: "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/" }
  - { label: "NASA NSSDC Moon fact sheet", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html" }
  - { label: "Mudgway, Uplink-Downlink: a history of the Deep Space Network (NASA SP-4227)", url: "https://www.nasa.gov/wp-content/uploads/2023/04/sp-4227.pdf" }
questions:
  - kind: recall
    q: "What is the rule that turns a star’s parallax into its distance in parsecs?"
    a: "Distance in parsecs equals 1 divided by the parallax in arcseconds."
    why: "A star whose parallax is one arcsecond is, by definition, one parsec away."
  - kind: apply
    q: "Star A shows twice the parallax of star B. How do their distances compare?"
    a: "Star A is half as far away as star B."
    why: "Distance is 1 divided by the parallax, so doubling the shift against the far stars halves the distance."
  - kind: mistake
    q: "Are the distances to famous bright stars such as Betelgeuse known as exactly as those to the nearest stars?"
    a: "No. Different measurements still disagree by hundreds of light years."
    why: "For near stars the distances are good to a small fraction of one per cent, but the uncertainty grows with distance."
---
Each unit is tied to something that can be measured.

**The astronomical unit** began as the average distance between the Earth and the Sun. Since 2012 it has been a fixed number, exactly 149,597,870.7 km,&#8288;<a class="src" href="https://ssd.jpl.nasa.gov/astro_par.html" aria-label="Source: NASA/JPL astrodynamic parameters"></a> so that it no longer shifts each time the Earth's orbit is measured a little better.

**The light year** is the distance light covers in a year of 365.25 days at 299,792.458 km every second.&#8288;<a class="src" href="https://ssd.jpl.nasa.gov/astro_par.html" aria-label="Source: NASA/JPL astrodynamic parameters"></a> That comes to 9.461 million million km, or 63,241 au.

**Light time** is the same idea on a smaller scale, and it is the natural unit for anyone running a spacecraft. The Moon is 1.3 light seconds away. The Sun is 8 minutes 19 seconds away. Voyager 1, the most distant thing people have made, is about one light day away,&#8288;<a class="src" href="https://science.nasa.gov/mission/voyager/where-are-voyager-1-and-voyager-2-now/" aria-label="Source: NASA, where the Voyagers are now"></a> so a command sent today is answered the day after tomorrow.

**The parsec** is the one professional astronomers use, because it falls straight out of how star distances are measured. As the Earth goes round the Sun, a nearby star seems to shift a little against the far ones. Half of the total shift is called the star's parallax. A star whose parallax is one arcsecond is, by definition, one parsec away, and the rule is as simple as a rule can be:

distance in parsecs = 1 ÷ parallax in arcseconds

Proxima Centauri has a parallax of 0.768 arcseconds, so it is 1 ÷ 0.768 = 1.30 parsecs away. One parsec is 3.26 light years, which gives 4.25 light years.

<figure class="photo">
  <img src="/img/learn/charts/parallax-across-the-year.svg" alt="A drawing of the Earth at two opposite sides of its path round the Sun, in January and in July. Lines from each pass through a near star and on to a strip of far-off stars, where they land in two different places." width="1100" height="700" loading="lazy" />
  <figcaption><b data-k="diagram">A diagram.</b> Parallax. Seen from opposite sides of the Earth's orbit, six months apart, a near star lands in two different places against the far-off stars. The angle between the two sight lines is the whole shift; half of it is the star's parallax. Hugely exaggerated: even for the nearest star the whole shift is only about 1.5 arcseconds. <span class="cap-credit">Drawn by Heliocodex.</span></figcaption>
</figure>

These angles are tiny. One arcsecond is the width of a one pound coin nearly 5 km away, and no star shifts by even that much. The Gaia spacecraft measured shifts tens of thousands of times smaller, for well over a billion stars.&#8288;<a class="src" href="https://www.cosmos.esa.int/web/gaia/dr3" aria-label="Source: ESA Gaia Data Release 3"></a> Beyond its reach, distances have to be worked out in less direct ways, each one checked against the one before. Astronomers call that chain the distance ladder, and parallax is its bottom rung.

**Try parallax yourself.** Hold a thumb up at arm's length and look at it with one eye, then the other. It jumps against the far wall. Bring the thumb closer and it jumps further. Your two eyes are about 6.5 cm apart, and your brain uses the size of that jump to judge how far away things are. A star's parallax is the same trick with a much longer distance between the eyes: the two sides of the Earth's orbit, 300 million km apart.

Even with that, the jump is very small, because the stars are so far away compared with the width of the orbit. For Proxima Centauri the baseline is 300 million km and the distance is 40 million million km. That is like judging the distance of something 8.7 km away using two eyes 6.5 cm apart (a sum from the figures in this lesson).

**The first star measured.** For two centuries after telescopes were invented, astronomers looked for the shift and failed, and some took that as a sign that the Earth did not move at all. The shift was there, but too small for their instruments. In 1838 Friedrich Bessel, in Königsberg, at last measured it for a faint star called 61 Cygni.&#8288;<a class="src" href="https://arxiv.org/abs/2009.11913" aria-label="Source: Reid and Menten, The First Stellar Parallaxes Revisited (2020): Bessel's 1838 paper on 61 Cygni"></a> He got a parallax of 0.314 arcseconds, which puts the star about 10.4 light years away. The modern figure is 11.4. It was the first time anyone knew the distance to any star but the Sun, and it showed how empty space is: the star was about 660,000 times further away than the Sun.

**Getting better at it.** From the ground, the air smears a star's image and limits how fine an angle can be measured. By the 1980s, after 150 years of work, good distances were known for only a few thousand stars.&#8288;<a class="src" href="https://arxiv.org/abs/1209.3563" aria-label="Source: Perryman, The History of Astrometry (European Physical Journal H, 2012): Bessel's 0.314 arcseconds for 61 Cygni"></a> Two spacecraft changed that.

| Who | When | Stars with measured parallax |
|---|---|---|
| Astronomers on the ground | 1838 to the 1980s | A few thousand |
| Hipparcos (ESA) | 1989 to 1993 | 118,218&#8288;<a class="src" href="https://www.cosmos.esa.int/web/hipparcos/catalogue-summary" aria-label="Source: ESA, Hipparcos catalogue summary"></a> |
| Gaia (ESA) | 2013 to 2025, third data release in 2022 | About 1.46 billion&#8288;<a class="src" href="https://www.cosmos.esa.int/web/gaia/dr3" aria-label="Source: ESA Gaia Data Release 3"></a> |

Even Gaia's huge count is no more than about one in a hundred of the stars in our galaxy.

**How the au was pinned down.** Kepler's laws gave the shape of the Solar System long before anyone knew its size. Astronomers in the 1600s knew that Jupiter was 5.2 times as far from the Sun as the Earth is, but not how many kilometres that was. Measure any one distance truly and all the rest follow. In the 1700s expeditions were sent round the world to time Venus crossing the face of the Sun from different places, and James Cook's first voyage to the Pacific was one of them.&#8288;<a class="src" href="https://science.nasa.gov/earth/earth-observatory/cooks-view-of-the-transit-of-venus-78158/" aria-label="Source: NASA Earth Observatory: Cook’s view of the transit of Venus"></a> Their timings gave the first good measure of that distance. In 1961 radar settled it: a radio pulse was bounced off Venus and timed,&#8288;<a class="src" href="https://www.nasa.gov/wp-content/uploads/2023/04/sp-4227.pdf" aria-label="Source: Mudgway, Uplink-Downlink: a history of the Deep Space Network (NASA SP-4227)"></a> which gave the distance far more exactly than any crossing could.

**The best-measured distance of all.** The distance to the Moon is known better than any other in space. Laser flashes timed off the mirrors left there give it to within millimetres, out of 384,400 km.&#8288;<a class="src" href="https://tmurphy.physics.ucsd.edu/apollo/basics.html" aria-label="Source: UC San Diego (APOLLO project), The Basics of Lunar Ranging"></a> That is fine enough to show the Moon moving away from the Earth by 3.8 cm a year,.&#8288;<a class="src" href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html" aria-label="Source: NASA NSSDC Moon fact sheet"></a> The same measurements are among the sharpest tests there are of the law of gravity.

**Common mistakes.**

- *A parsec is a measure of time.* It is a distance, 3.26 light years. The name is short for "parallax of one arcsecond".
- *Light years are too vague for real work.* The light year is exact, because the speed of light is fixed by definition and so is the length of the year used. Astronomers prefer parsecs only because parallax gives them directly.
- *The distances to stars are known as well as distances on Earth.* For near stars they are very good, to a small fraction of one per cent. Further out the uncertainty grows, and for some famous bright stars, such as Deneb and Betelgeuse, different measurements still disagree by hundreds of light years.&#8288;<a class="src" href="https://arxiv.org/abs/0712.0040" aria-label="Source: Schiller and Przybilla, quantitative spectroscopy of Deneb"></a>

**Bigger rulers.** For the galaxy and beyond, astronomers put the usual prefixes on the parsec. A kiloparsec is a thousand parsecs, or 3,260 light years: the Sun is about 8 kiloparsecs from the centre of the galaxy.&#8288;<a class="src" href="https://arxiv.org/abs/1904.05721" aria-label="Source: GRAVITY Collaboration (2019): the distance to the Galactic centre"></a> A megaparsec is a million parsecs, or 3.26 million light years: the Andromeda Galaxy is about 0.77 megaparsecs away.&#8288;<a class="src" href="https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/" aria-label="Source: NASA Science, Messier 31"></a> The expansion of the universe is quoted in kilometres a second for every megaparsec.

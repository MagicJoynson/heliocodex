---
lastChecked: 2026-12-22
sources:
  - { label: "Riess and others 2022, the Hubble constant from Cepheids and supernovae", url: "https://arxiv.org/abs/2112.04510" }
  - { label: "Planck Collaboration 2020, cosmological parameters", url: "https://arxiv.org/abs/1807.06209" }
  - { label: "Riess and others 2024, Webb observations of Cepheids", url: "https://arxiv.org/abs/2401.04773" }
  - { label: "Freedman and others 2025, status report with Hubble and Webb", url: "https://arxiv.org/abs/2408.06153" }
  - { label: "Di Valentino and others 2021, a review of solutions to the Hubble tension", url: "https://arxiv.org/abs/2103.01183" }
  - { label: "Poulin and others 2019, early dark energy", url: "https://arxiv.org/abs/1811.04083" }
  - { label: "Local Distance Network 2026, a community measurement of the Hubble constant", url: "https://arxiv.org/abs/2510.23823" }
  - { label: "TDCOSMO 2025, time delays in lensed quasars", url: "https://arxiv.org/abs/2506.03023" }
  - { label: "Pesce and others 2020, water masers", url: "https://arxiv.org/abs/2001.09213" }
  - { label: "LIGO, Virgo and KAGRA 2026, the Hubble constant from gravitational waves", url: "https://arxiv.org/abs/2605.27227" }
  - { label: "DESI Collaboration 2025, second data release", url: "https://arxiv.org/abs/2503.14738" }
questions:
  - kind: recall
    q: "How big is the gap between the SH0ES value and Planck’s?"
    a: "5.6 km/s/Mpc, about 8 per cent, and about five times the combined uncertainty."
    why: "73.04 minus 67.4 is 5.6, which is about 8 per cent of 67.4."
  - kind: apply
    q: "A method that relies on the sound horizon gives 68.5. Which camp is it nearer?"
    a: "The oldest-light camp near 67.4, not the ladder near 73."
    why: "The sound horizon is a ruler set in the early universe, so methods that use it are tied to the oldest-light picture and give its low value."
  - kind: mistake
    q: "Is the Hubble tension just crowding of Cepheids in distant galaxies?"
    a: "No. Webb measured more than 1,000 Cepheids, found no significant difference, and the gap remains."
    why: "Webb sees Cepheids sharply enough to separate them from crowding stars, and over 1,000 gave no significant difference from Hubble’s, so crowding cannot explain the gap."
---
**The Hubble tension.** The expansion rate today can be reached by two routes that share almost nothing, and they give different answers. This level sets out what each route measures, how far apart they are, and what has been tried.

**The quantity.** For galaxies that are not too far away, speed of recession $v$ and distance $d$ are tied by

$$
v = H_0\, d
$$

and $H_0$ is the Hubble constant, in km/s for every megaparsec. Its inverse is a time. Worked out here, $1/H_0$ is 14.0 billion years for $H_0 = 70$, 13.4 billion for 73 and 14.5 billion for 67.4. The true age of the universe is not simply $1/H_0$, because the expansion has not kept one speed, but the comparison shows what is at stake: a few units in $H_0$ is a billion years in the timescale.

**The direct route.** Measure distances to galaxies and set them against their speeds. This is the distance ladder: parallax fixes the true brightness of Cepheids, Cepheids fix it for Type Ia supernovae, and the supernovae reach far enough out for the expansion to dominate. The SH0ES team's 2022 result, from Cepheids in the host galaxies of 42 supernovae, is

$$
H_0 = 73.04 \pm 1.04\ \text{km/s/Mpc}
$$

**The route from the oldest light.** Before the universe turned clear, sound waves ran through the hot plasma. The distance such a wave could have covered by the time the light was set free is the sound horizon, $r_s$, and it left a preferred size for the warm and cool patches in the oldest light. What is measured is the angle that size covers on the sky:

$$
\theta_* = \frac{r_s}{D_M}
$$

where $D_M$ is the distance the light has crossed since. Planck measured this angle to 0.03 per cent: $100\,\theta_* = 1.0411 \pm 0.0003$, which is 0.60 degrees when worked out here.&#8288;<a class="src" href="https://arxiv.org/abs/1807.06209" aria-label="Source: Planck Collaboration 2020, cosmological parameters"></a> The standard model of cosmology gives $r_s$ from the physics of the plasma, so the angle gives $D_M$, and $D_M$ depends on how fast the universe has expanded since. Within the standard model the answer is

$$
H_0 = 67.4 \pm 0.5\ \text{km/s/Mpc}
$$

This is a prediction for today's rate from the state of the universe at 380,000 years. It is only as good as the model that carries it across 13.8 billion years.

**The size of the gap.** The two main results differ by 5.6 km/s/Mpc, which is 8 per cent of the lower figure, and about five times the combined uncertainty. The SH0ES paper puts it at 5 sigma. Its authors tried about 70 variations of their analysis and found none that closes the gap.&#8288;<a class="src" href="https://arxiv.org/abs/2112.04510" aria-label="Source: Riess and others 2022, the Hubble constant from Cepheids and supernovae"></a>

**Seven measurements.** Other methods have been brought in to break the tie. The drawing sets seven of them side by side, each with the year of its paper.

<figure class="photo">
  <img src="/img/learn/charts/seven-expansion-rates.svg" alt="Seven measurements of the Hubble constant with error bars. Measured from nearer by: several distance methods, 73.5; red giant stars, 70.4; gravitational lenses, 71.6; water masers, 73.9; gravitational waves, 71.7, with the longest bar. Using early-universe physics: the DESI galaxy map, 68.5; the oldest light, 67.4." width="800" height="752" loading="lazy" />
  <figcaption><b data-k="diagram">A chart.</b> <b>Seven answers.</b> Each bar is the range that holds 68 per cent of the probability in the authors' own analysis, about one standard deviation. The rows are not all independent. The first takes in red giant and maser data, which also have rows of their own. <span class="cap-credit">Drawn by Heliocodex from the published values.</span></figcaption>
</figure>

- **Several distance methods.** The Local Distance Network joins Cepheids, red giants, other stars, water masers and more into one network, and finds 73.50 ± 0.81.&#8288;<a class="src" href="https://arxiv.org/abs/2510.23823" aria-label="Source: Local Distance Network 2026, a community measurement of the Hubble constant"></a>
- **Red giant stars.** These replace the Cepheids and keep the supernovae: 70.39, with uncertainties that come to 1.9 when combined by our own sum.&#8288;<a class="src" href="https://arxiv.org/abs/2408.06153" aria-label="Source: Freedman and others 2025, status report with Hubble and Webb"></a>
- **Gravitational lenses.** A lensed quasar flickers at different times in its different images, and the delays give a distance: 71.6, +3.9 −3.3.&#8288;<a class="src" href="https://arxiv.org/abs/2506.03023" aria-label="Source: TDCOSMO 2025, time delays in lensed quasars"></a>
- **Water masers.** Natural microwave beacons circling black holes give distances straight from geometry, with no ladder: 73.9 ± 3.0.&#8288;<a class="src" href="https://arxiv.org/abs/2001.09213" aria-label="Source: Pesce and others 2020, water masers"></a>
- **Gravitational waves.** The waves from merging objects carry their own distance. From 236 sources the answer is 71.7, +9.4 −7.5.&#8288;<a class="src" href="https://arxiv.org/abs/2605.27227" aria-label="Source: LIGO, Virgo and KAGRA 2026, the Hubble constant from gravitational waves"></a>
- **The galaxy map.** DESI's spacing of galaxies, with the amount of ordinary matter taken from the helium and deuterium of the first minutes, gives 68.51 ± 0.58.&#8288;<a class="src" href="https://arxiv.org/abs/2503.14738" aria-label="Source: DESI Collaboration 2025, second data release"></a>
- **The oldest light.** Planck's value is 67.4 ± 0.5.&#8288;<a class="src" href="https://arxiv.org/abs/1807.06209" aria-label="Source: Planck Collaboration 2020, cosmological parameters"></a>

The pattern is not tidy. The two that use the physics of the early universe sit between 67 and 69. The five measured from nearer by lie between 70 and 74, and three of them have bars wide enough to reach the lower pair. Which of these differences matters is still argued over.

**Is it a mistake in the Cepheids?** The most often suggested fault was crowding: in a distant galaxy a Cepheid's light is blended with its neighbours', which could make it seem brighter and nearer. The Webb telescope has much sharper sight than Hubble in the infrared. In 2024 the SH0ES team reported Webb measurements of more than 1,000 Cepheids, found no significant difference from Hubble's, and ruled out crowding as the cause at 8.2 sigma.&#8288;<a class="src" href="https://arxiv.org/abs/2401.04773" aria-label="Source: Riess and others 2024, Webb observations of Cepheids"></a>

**Is it new physics?** If both measurements are right, the model that joins them is incomplete. One much-studied idea is early dark energy: an extra ingredient that mattered briefly before the universe turned clear and then faded. It would have made $r_s$ smaller. With a smaller $r_s$ and the same measured angle, $D_M$ is smaller too, and the $H_0$ inferred from the oldest light rises towards the direct value.&#8288;<a class="src" href="https://arxiv.org/abs/1811.04083" aria-label="Source: Poulin and others 2019, early dark energy"></a> A 2021 review surveyed this and many other proposals and concluded that none makes a strong case for being far better than the rest.&#8288;<a class="src" href="https://arxiv.org/abs/2103.01183" aria-label="Source: Di Valentino and others 2021, a review of solutions to the Hubble tension"></a>

**Where it stands.** Three possibilities remain open: an error in the ladder that nobody has found, an error in the model used to read the oldest light, or several small errors at once. More Webb data on all three kinds of star, and more neutron star mergers, are the measurements most likely to settle it.

**On this site.** The 3D view places galaxies using $H_0 = 70$, between the two camps. Had it used 73 every galaxy on the map would sit 4 per cent nearer, and with 67.4 it would sit 4 per cent further away. The shape of the web would be the same.

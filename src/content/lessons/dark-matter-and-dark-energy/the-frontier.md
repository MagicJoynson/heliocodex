---
lastChecked: 2026-12-22
sources:
  - { label: "LUX-ZEPLIN (LZ) technical design report: 4,850 feet underground at Sanford", url: "https://arxiv.org/abs/1910.09124" }
  - { label: "Planck Collaboration 2020, cosmological parameters", url: "https://arxiv.org/abs/1807.06209" }
  - { label: "LZ Collaboration 2024, dark matter search results from 4.2 tonne-years", url: "https://arxiv.org/abs/2410.17036" }
  - { label: "LZ Collaboration 2026, search in an extended nuclear recoil energy window", url: "https://arxiv.org/abs/2609.02823" }
  - { label: "XENON Collaboration 2025, WIMP search with 3.1 tonne-years", url: "https://arxiv.org/abs/2502.18005" }
  - { label: "ADMX Collaboration 2018, a search for invisible axion dark matter", url: "https://arxiv.org/abs/1804.05750" }
  - { label: "ADMX Collaboration 2021, search from 3.3 to 4.2 millionths of an electronvolt", url: "https://arxiv.org/abs/2110.06096" }
  - { label: "ADMX Collaboration 2025, search from 1.1 to 1.3 GHz", url: "https://arxiv.org/abs/2504.07279" }
  - { label: "ADMX Collaboration 2020, extended search for the invisible axion", url: "https://arxiv.org/abs/1910.08638" }
  - { label: "DESI Collaboration 2024, results from baryon acoustic oscillations", url: "https://arxiv.org/abs/2404.03002" }
  - { label: "DESI Collaboration 2025, second data release results", url: "https://arxiv.org/abs/2503.14738" }
  - { label: "Carroll 2001, the cosmological constant (review)", url: "https://arxiv.org/abs/astro-ph/0004075" }
questions:
  - kind: recall
    q: "Roughly how many parts of dark matter are there to one of ordinary matter?"
    a: "About 5.4 to one."
    why: "That is Planck’s 0.120 divided by 0.0224."
  - kind: apply
    q: "A new experiment finds no signal for a 40 GeV particle at a limit ten times tighter than LZ’s. What has it shown?"
    a: "That such a particle, if it exists, interacts even more feebly, but not that dark matter has no particle."
    why: "A tighter limit rules out a stronger signal, and a particle that interacts more weakly could still be there."
  - kind: mistake
    q: "Have the searches shown that dark matter is not made of particles?"
    a: "No. They have shown that some kinds of particle must interact very feebly, or do not have the masses searched."
    why: "Each search covers its own kind of particle and its own range of masses, and much of the range is untouched."
---
**Two unknowns, measured well.** The amounts of dark matter and dark energy are known to a per cent or two. What either of them is has not been settled by any experiment. This level sets out the numbers, the searches that have found nothing firm, and the one measurement that may be showing something new.

**The amounts.** Planck's reading of the oldest light gives 0.120 ± 0.001 for the density of dark matter and 0.0224 ± 0.0001 for ordinary matter, both in units of $\Omega h^2$, with a Hubble constant of 67.4 and all matter at 0.315 ± 0.007 of the total.&#8288;<a class="src" href="https://arxiv.org/abs/1807.06209" aria-label="Source: Planck Collaboration 2020, cosmological parameters"></a> So there are 5.4 parts of dark matter to one of ordinary matter, and in a flat universe the remaining 68.5 per cent is dark energy. The level before this one works those figures through.

**Dark matter: looking for a heavy particle.** If dark matter is a particle, the Earth is moving through a thin gas of it, and now and then one should strike the nucleus of an atom. The most sensitive search so far is LZ, which watches seven tonnes of liquid xenon 4,850 feet underground in South Dakota, where the rock keeps out cosmic rays.&#8288;<a class="src" href="https://arxiv.org/abs/1910.09124" aria-label="Source: LUX-ZEPLIN (LZ) technical design report: 4,850 feet underground at Sanford"></a>

| Experiment | Exposure | Result | Tightest limit on the cross-section |
| --- | --- | --- | --- |
| XENONnT, 2025 | 3.1 tonne-years | No significant excess | $1.7 \times 10^{-47}$ cm² at a particle mass of 30 GeV/c²&#8288;<a class="src" href="https://arxiv.org/abs/2502.18005" aria-label="Source: XENON Collaboration 2025, WIMP search with 3.1 tonne-years"></a> |
| LZ, 2024 | 4.2 tonne-years, from 280 days of running | No excess over the expected background | $2.2 \times 10^{-48}$ cm² at 40 GeV/c²&#8288;<a class="src" href="https://arxiv.org/abs/2410.17036" aria-label="Source: LZ Collaboration 2024, dark matter search results from 4.2 tonne-years"></a> |

The cross-section is the effective target area a nucleon presents to the particle. The smaller the limit, the more feebly the particle must interact if it exists. A mass of 40 GeV/c² is about 43 times the mass of a proton, by our own sum. These limits apply to particles of 9 GeV/c² and heavier, the kind long known as WIMPs, for weakly interacting massive particles.&#8288;<a class="src" href="https://arxiv.org/abs/2410.17036" aria-label="Source: LZ Collaboration 2024, dark matter search results from 4.2 tonne-years"></a> They say nothing about much lighter ones.

**One event to watch.** In September 2026 LZ reported a wider search, which also took in much harder knocks than before. In 220 days of data it found a single one, of about 248 keV, where very little background is expected. Allowing for all the places it looked, the team puts the odds against background at 2.6 sigma. That is far short of the 5 sigma a discovery needs, and the team says the event calls for closer scrutiny.&#8288;<a class="src" href="https://arxiv.org/abs/2609.02823" aria-label="Source: LZ Collaboration 2026, search in an extended nuclear recoil energy window"></a>

**Dark matter: looking for a very light particle.** The axion is a particle proposed for a different reason, to solve a puzzle about the strong nuclear force, and it would also serve as dark matter. In a strong magnetic field an axion can turn into a photon of frequency

$$
f = \frac{E}{h}
$$

where $E$ is the axion's energy, nearly all of it the energy of its mass, and $h$ here is Planck's constant. The ADMX experiment is a 136-litre copper-plated cavity inside a 7.6 tesla magnet, tuned like a radio to pick up that photon.&#8288;<a class="src" href="https://arxiv.org/abs/1910.08638" aria-label="Source: ADMX Collaboration 2020, extended search for the invisible axion"></a> The power expected is of the order of $10^{-23}$ watts.

ADMX has worked its way up the masses. In results published from 2018 to 2020 it searched 2.66 to 3.31 millionths of an electronvolt and ruled out both of the strengths that the standard axion models predict.&#8288;<a class="src" href="https://arxiv.org/abs/1804.05750" aria-label="Source: ADMX Collaboration 2018, a search for invisible axion dark matter"></a>&#8288;<a class="src" href="https://arxiv.org/abs/1910.08638" aria-label="Source: ADMX Collaboration 2020, extended search for the invisible axion"></a> By our own sum, 2.66 to 3.31 is radio frequencies from 643 to 800 MHz. Later runs searched 3.3 to 4.2, and then 4.54 to 5.41, but only deeply enough to rule out the stronger of the two.&#8288;<a class="src" href="https://arxiv.org/abs/2110.06096" aria-label="Source: ADMX Collaboration 2021, search from 3.3 to 4.2 millionths of an electronvolt"></a>&#8288;<a class="src" href="https://arxiv.org/abs/2504.07279" aria-label="Source: ADMX Collaboration 2025, search from 1.1 to 1.3 GHz"></a> None found an axion. Together these are narrow windows. The 2020 paper notes that one line of argument puts the axion’s mass at about a millionth of an electronvolt or more, so a great deal of the range is still to be searched.&#8288;<a class="src" href="https://arxiv.org/abs/1910.08638" aria-label="Source: ADMX Collaboration 2020, extended search for the invisible axion"></a>

The two kinds of particle would be very different in number. The ADMX analysis takes the dark matter round us to have a density of 0.45 GeV in each cubic centimetre.&#8288;<a class="src" href="https://arxiv.org/abs/1910.08638" aria-label="Source: ADMX Collaboration 2020, extended search for the invisible axion"></a> Worked out here, that is about 11 particles a litre if each has a mass of 40 GeV/c², or about 150 million million in every cubic centimetre if each is an axion of 3 millionths of an electronvolt.

<figure class="photo">
  <img src="/img/learn/charts/dark-matter-two-searches.svg" alt="Two panels. Above, XENONnT rules out target sizes larger than 1.7 times ten to the minus 47 square centimetres at 30 GeV, and LZ larger than 2.2 times ten to the minus 48 at 40 GeV. Below, on a line of masses from 0 to 10 millionths of an electronvolt, ADMX has ruled out both expected strengths from 2.66 to 3.31, and only the stronger from 3.3 to 4.2 and from 4.54 to 5.41." width="800" height="912" loading="lazy" />
  <figcaption><b data-k="diagram">A diagram.</b> <b>What the searches have ruled out.</b> Target size is how big a target one proton or neutron offers the particle: the smaller it is, the less often a passing particle would hit. Above, one published point from each experiment, at one mass each; each result is really a curve across many masses, and the width of the shading means nothing. Below, the windows ADMX has reported. Other experiments have searched other stretches, not drawn. <span class="cap-credit">Drawn by Heliocodex from the published values.</span></figcaption>
</figure>

**Where that leaves dark matter.** Every piece of evidence for dark matter is still its gravity. No particle has been firmly detected in a laboratory. The searches have not shown that there is no particle. They have shown that the simplest heavy candidates interact more feebly than was once hoped, and they have opened a first narrow window on the light ones.

**Dark energy: the equation of state.** How anything affects the expansion depends on one number, the ratio of its pressure $p$ to its energy density:

$$
w = \frac{p}{\rho c^2}
$$

As the universe grows by a scale factor $a$, a component with constant $w$ thins out as

$$
\rho \propto a^{-3(1+w)}
$$

and the expansion speeds up or slows down according to

$$
\frac{\ddot a}{a} = -\frac{4 \pi G}{3}\left(\rho + \frac{3p}{c^2}\right)
$$

Matter has $w = 0$, thins as $a^{-3}$, and slows the expansion. Anything with $w$ below $-\tfrac{1}{3}$ makes the bracket negative and speeds it up. A cosmological constant, energy belonging to space itself, has $w = -1$ exactly, so its density never changes.

**Is it a constant?** The DESI survey measures how the distances to galaxies have grown, using a pattern in the way galaxies cluster as a standard ruler.

| Result | Data | Finding |
| --- | --- | --- |
| DESI 2024 | Over 6 million galaxies and quasars | With $w$ held constant, DESI alone gives $w = -0.99$, +0.15 −0.13. With $w$ allowed to change, a changing value is preferred at 2.6 sigma with the oldest light added, and at 2.5, 3.5 or 3.9 sigma with one of three supernova catalogues added as well&#8288;<a class="src" href="https://arxiv.org/abs/2404.03002" aria-label="Source: DESI Collaboration 2024, results from baryon acoustic oscillations"></a> |
| DESI 2025 | More than 14 million | The same preference at 3.1 sigma with the oldest light, and from 2.8 to 4.2 sigma depending on the supernova catalogue&#8288;<a class="src" href="https://arxiv.org/abs/2503.14738" aria-label="Source: DESI Collaboration 2025, second data release results"></a> |

In both, the preferred values have $w$ above $-1$ today. By the thinning rule above, that would mean the density of dark energy is now slowly falling.

This is not yet a discovery. Physicists usually ask for 5 sigma, and here the figure depends on which supernova catalogue is used. DESI's own data by themselves are well described by a constant. The DESI team's wording is that, unless one of the data sets has an error nobody has found, the standard model is being challenged and a changing dark energy is a possible answer.&#8288;<a class="src" href="https://arxiv.org/abs/2503.14738" aria-label="Source: DESI Collaboration 2025, second data release results"></a>

**The size problem.** Even a perfectly constant dark energy would not be understood. Quantum physics says empty space should have energy, and the natural estimate is enormous. Counting the contributions up to the highest energy at which present theory might be trusted gives about $2 \times 10^{109}$ joules in a cubic metre. The measured figure above is $5.3 \times 10^{-10}$. The two differ by about 120 powers of ten. The estimate could be cut off at a lower energy, but even well-tested physics gives contributions tens of powers of ten too large.&#8288;<a class="src" href="https://arxiv.org/abs/astro-ph/0004075" aria-label="Source: Carroll 2001, the cosmological constant"></a> No known principle makes them cancel.

**Where it stands.**

- The amounts of dark matter and dark energy are measured to a per cent or two.
- Dark matter has been detected only through gravity. The laboratory searches so far have found nothing that counts as a detection.
- Dark energy fits a constant with $w = -1$ to within the errors of any single experiment. Combined data sets hint at change, at a level short of a discovery.
- Nobody can yet explain why the energy of empty space is as small as it is.

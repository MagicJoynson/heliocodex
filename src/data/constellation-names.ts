// Where each constellation's name comes from: our own sentences, the facts checked against R. H. Allen's Star Names
// (1899, out of copyright, as transcribed on the University of Chicago's LacusCurtius site), NOIRLab's constellation
// pages and the Linda Hall Library. Where Allen is doubtful or since corrected, it is left out.
export const CONSTELLATION_NAMES: Record<string, { text: string; source: { label: string; url: string } }> = {
  Andromeda: {
    text: 'Andromeda was the daughter of King Cepheus and Queen Cassiopeia in Greek myth. Her mother boasted that she was lovelier than the sea nymphs, and for that the girl was chained on the shore as an offering to a sea monster.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Andromeda*.html' },
  },
  Antlia: {
    text: 'Antlia is the Latin for a pump. The French astronomer Lacaille, charting the southern stars from South Africa in the 1750s, named this faint group after the air pump, one of several he named for the tools of experimental science.',
    source: { label: 'Linda Hall Library', url: 'https://www.lindahall.org/about/news/scientist-of-the-day/nicolas-lacaille/' },
  },
  Apus: {
    text: 'Apus is the bird of paradise, and its name means “without feet”. It comes from Dutch voyages of the 1590s and first appeared on a globe made by Petrus Plancius in 1598.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/apus/' },
  },
  Aquarius: {
    text: 'Aquarius is the water carrier, a figure pouring from a jar. In one Greek telling he is Ganymede, the boy taken up to the sky to serve as cup-bearer to Zeus.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Aquarius*.html' },
  },
  Aquila: {
    text: 'Aquila is the Latin for eagle. Some Greeks said it was the eagle of Zeus, which carried the boy Ganymede up to the sky.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Aquila*.html' },
  },
  Ara: {
    text: 'Ara is the Latin for altar. In one telling it is the altar at which the Greek gods swore their alliance before fighting the Titans.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/ara/' },
  },
  Aries: {
    text: 'Aries is the ram. In Greek myth it had a golden fleece and carried Phrixus and his sister Helle away from danger, and Helle fell from it into the strait that was named the Hellespont after her.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Aries*.html' },
  },
  Auriga: {
    text: 'Auriga is the charioteer, often said to be an early king of Athens who invented the four-horse chariot. Its bright star Capella has a name that means the little she-goat.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Auriga*.html' },
  },
  'Boötes': {
    text: 'Boötes comes from a Greek word for a ploughman or herdsman. The figure follows the seven stars of the Plough as they wheel round the pole.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/bootes/' },
  },
  Caelum: {
    text: 'Caelum here means a chisel, not the sky. Lacaille named this faint southern group in the 1750s, and no myth goes with it.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/caelum/' },
  },
  Camelopardalis: {
    text: 'Camelopardalis is the giraffe, from an old word joining camel and leopard. Petrus Plancius added it to the sky in 1612.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/camelopardalis/' },
  },
  Cancer: {
    text: 'Cancer is the crab. One Greek story says it pinched Heracles while he fought the many-headed Hydra, was crushed underfoot, and was set among the stars by Hera.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Cancer*.html' },
  },
  'Canes Venatici': {
    text: 'Canes Venatici means the hunting dogs, shown beside the herdsman Boötes. Johannes Hevelius introduced them in his star atlas, printed in 1690.',
    source: { label: 'Linda Hall Library', url: 'https://www.lindahall.org/about/news/scientist-of-the-day/johannes-hevelius/' },
  },
  'Canis Major': {
    text: 'Canis Major is the greater dog. It is usually taken to be Orion’s hound, following him across the sky.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Canis_Major*.html' },
  },
  'Canis Minor': {
    text: 'Canis Minor is the lesser dog. The name of its bright star, Procyon, is Greek for “before the dog”, because it rises a little ahead of Sirius for northern watchers.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/canisminor/' },
  },
  Capricornus: {
    text: 'Capricornus is a goat with the tail of a fish. In one Greek telling the god Pan leapt into a river to escape the monster Typhon and was half turned into a fish.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Capricornus*.html' },
  },
  Carina: {
    text: 'Carina is the keel of the Argo, the ship of Jason and the Argonauts. The ship was once a single huge constellation, which Lacaille split into parts in the 1750s.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/vela/' },
  },
  Cassiopeia: {
    text: 'Cassiopeia was a queen in Greek myth. In one Greek telling the sea nymphs, whom she had offended, had her set near the pole, so that she circles it head downward.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Cassiopeia*.html' },
  },
  Centaurus: {
    text: 'Centaurus is a centaur, half man and half horse. Some said he is wise Chiron, teacher of heroes, who was wounded by accident by an arrow of Heracles.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Centaurus*.html' },
  },
  Cepheus: {
    text: 'Cepheus was a king of Ethiopia in Greek myth. He was the husband of Cassiopeia and the father of Andromeda, who both have constellations nearby.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/cepheus/' },
  },
  Cetus: {
    text: 'Cetus is a sea monster. In Greek myth Poseidon sent it against the coast of Ethiopia after Queen Cassiopeia’s boast, and Perseus killed it before it could reach Andromeda.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/cetus/' },
  },
  Chamaeleon: {
    text: 'Chamaeleon is the chameleon. Dutch sailors charting the southern sky in the 1590s named it, like its neighbours, after animals met on their voyages.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/chamaeleon/' },
  },
  Circinus: {
    text: 'Circinus is a pair of drawing compasses. Lacaille added it in the 1750s.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/circinus/' },
  },
  Columba: {
    text: 'Columba is the Latin for dove. The Dutch mapmaker Petrus Plancius added it in 1592, just south of the Greater Dog.',
    source: { label: 'Linda Hall Library', url: 'https://www.lindahall.org/petrus-plancius/' },
  },
  'Coma Berenices': {
    text: 'Coma Berenices means Berenice’s hair. Queen Berenice II of Egypt cut off her hair as an offering, and these faint stars were named for it.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/comaberenices/' },
  },
  'Corona Austrina': {
    text: 'Corona Austrina, the southern crown, is in Ptolemy’s list from the second century. Some classical poets took it to be a crown that Dionysus set in the sky to honour his mother Semele.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Corona_Australis*.html' },
  },
  'Corona Borealis': {
    text: 'Corona Borealis is the northern crown. In Greek myth it belonged to Ariadne of Crete and was set in the sky after Theseus left her and she married Dionysus.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Corona_Borealis*.html' },
  },
  Corvus: {
    text: 'Corvus is the crow. In a story told by the Roman poet Ovid, Apollo sent it for water, it dawdled by a fig tree, and it brought back a water snake to take the blame.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Corvus*.html' },
  },
  Crater: {
    text: 'Crater is a cup, linked with the god Apollo. In the story of the crow, it is the cup the bird was sent to fill.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/crater/' },
  },
  Crux: {
    text: 'Crux is the Southern Cross. Its stars were once counted as the hind legs of Centaurus, and they came to be seen as a cross of their own in the age of the first southern voyages.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/crux/' },
  },
  Cygnus: {
    text: 'Cygnus is the swan. Early Greek astronomers called it simply the Bird, and Latin writers made it a swan, a god in disguise.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/cygnus/' },
  },
  Delphinus: {
    text: 'Delphinus is the dolphin, messenger of Poseidon. In one telling dolphins saved a Greek poet who was about to be killed at sea.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/delphinus/' },
  },
  Dorado: {
    text: 'Dorado is named after the mahi-mahi, the fish sometimes called the dolphinfish. The name dates from the 16th century, and older charts may show a swordfish instead.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/dorado/' },
  },
  Draco: {
    text: 'Draco is the dragon. One Greek story makes it Ladon, the dragon that guarded the golden apples in the garden of the Hesperides.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Draco*.html' },
  },
  Equuleus: {
    text: 'Equuleus means little horse. It is one of the smallest constellations, and was already in Ptolemy’s list in the second century.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/equuleus/' },
  },
  Eridanus: {
    text: 'Eridanus is a river. In one telling it is the river into which Phaethon fell after he lost control of the chariot of the Sun.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Eridanus*.html' },
  },
  Fornax: {
    text: 'Fornax is a furnace. Lacaille named it in the 1750s.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/fornax/' },
  },
  Gemini: {
    text: 'Gemini are the twins Castor and Pollux, sons of Leda. In Greek myth only Pollux was immortal, and the two were set together in the sky for their love of each other.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Gemini*.html' },
  },
  Grus: {
    text: 'Grus is the Latin for crane. It first appeared on a globe of Petrus Plancius in 1598, made from stars that had belonged to the Southern Fish.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/grus/' },
  },
  Hercules: {
    text: 'Early Greek astronomers knew this figure only as a nameless man kneeling. Later writers made him the hero Heracles, whom the Romans called Hercules.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/hercules/' },
  },
  Horologium: {
    text: 'Horologium is a pendulum clock. Lacaille described it in the 1750s.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/horologium/' },
  },
  Hydra: {
    text: 'Hydra is the water snake, and the largest of all the constellations. The Greeks reshaped an older Babylonian serpent into it, and tied it to the story of the crow and the cup.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/hydra/' },
  },
  Hydrus: {
    text: 'Hydrus is the lesser water snake, a male one. It grew out of the charting of the southern sky by Dutch sailors in the 1590s.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/hydrus/' },
  },
  Indus: {
    text: 'Indus means the Indian. Petrus Plancius created it from the observations of the Dutch navigators Keyser and de Houtman, and it was first mapped in 1598.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/indus/' },
  },
  Lacerta: {
    text: 'Lacerta is the Latin for lizard. Johannes Hevelius introduced this faint zigzag in his star atlas, printed in 1690.',
    source: { label: 'Linda Hall Library', url: 'https://www.lindahall.org/about/news/scientist-of-the-day/johannes-hevelius/' },
  },
  Leo: {
    text: 'Leo is the lion. In Greek myth it is the Nemean lion, which Heracles killed.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Leo*.html' },
  },
  'Leo Minor': {
    text: 'Leo Minor is the little lion. Johannes Hevelius introduced it in his star atlas, printed in 1690.',
    source: { label: 'Linda Hall Library', url: 'https://www.lindahall.org/about/news/scientist-of-the-day/johannes-hevelius/' },
  },
  Lepus: {
    text: 'Lepus is the Latin for hare. Greeks in Sicily said it was set in the sky close to Orion, the hunter who pursued it.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Lepus*.html' },
  },
  Libra: {
    text: 'Libra is the Latin for a pair of scales. The early Greeks saw these stars as the claws of the Scorpion, and the scales became a constellation of their own in Roman times.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Libra*.html' },
  },
  Lupus: {
    text: 'Lupus is the Latin for wolf, though the Greeks knew it simply as a wild animal. It was often seen as a beast killed by the neighbouring Centaur.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/lupus/' },
  },
  Lynx: {
    text: 'Lynx is named after the wild cat. Hevelius, who added it in the 17th century, said you would need the eyes of a lynx to see it.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/lynx/' },
  },
  Lyra: {
    text: 'Lyra is a lyre. In Greek myth Hermes gave it to Apollo, and it passed to the musician Orpheus.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Lyra*.html' },
  },
  Mensa: {
    text: 'Mensa is the Latin for table. Lacaille named it in the 1750s after Table Mountain, above Cape Town, where he was observing.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/mensa/' },
  },
  Microscopium: {
    text: 'Microscopium is the microscope. Lacaille named it in the 1750s, one of the groups with which he honoured the instruments of his age.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/microscopium/' },
  },
  Monoceros: {
    text: 'Monoceros comes from the Greek for unicorn. It is credited to the Dutch mapmaker Petrus Plancius, in the 17th century.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/monoceros/' },
  },
  Musca: {
    text: 'Musca is the Latin for fly. Petrus Plancius created it from the observations of the Dutch navigators Keyser and de Houtman, and it was on a globe by 1598.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/musca/' },
  },
  Norma: {
    text: 'Norma is a carpenter’s square. Lacaille first called it the set square and ruler, in the 1750s.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/norma/' },
  },
  Octans: {
    text: 'Octans is named after the octant, an instrument used by navigators. Lacaille added it in the 1750s, and the south celestial pole lies inside it.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/octans/' },
  },
  Ophiuchus: {
    text: 'Ophiuchus means the serpent holder. He is usually taken to be Asclepius, the healer of Greek myth, who was struck down by a thunderbolt for bringing the dead back to life.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Ophiuchus*.html' },
  },
  Orion: {
    text: 'Orion was a giant hunter in Greek myth. In one Greek telling a scorpion killed him for his boasting, and he was set in the sky so that he leaves it in the west as the Scorpion rises.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Orion*.html' },
  },
  Pavo: {
    text: 'Pavo is the peacock. The Dutch navigators Keyser and de Houtman introduced it in the 1590s, after birds they met on their voyages.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/pavo/' },
  },
  Pegasus: {
    text: 'Pegasus is the winged horse of Greek myth, born from the blood of Medusa when Perseus killed her. It later carried the hero Bellerophon.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Pegasus*.html' },
  },
  Perseus: {
    text: 'Perseus was a Greek hero. He beheaded Medusa, using a polished shield so that he need not look at her, and then rescued Andromeda.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Perseus*.html' },
  },
  Phoenix: {
    text: 'Phoenix is the mythical bird that is born again. Petrus Plancius made it in the 1590s from stars recorded by the Dutch navigators Keyser and de Houtman.',
    source: { label: 'Linda Hall Library', url: 'https://www.lindahall.org/petrus-plancius/' },
  },
  Pictor: {
    text: 'Pictor began as the painter’s easel and palette. Lacaille described it in the 1750s, and the name was later shortened.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/pictor/' },
  },
  Pisces: {
    text: 'Pisces are two fishes. One Greek story says Aphrodite and her son Eros leapt into the river Euphrates to escape the monster Typhon and became fishes.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Pisces*.html' },
  },
  'Piscis Austrinus': {
    text: 'Piscis Austrinus is the southern fish, with the bright star Fomalhaut at its mouth. It is a very old figure, which the Greeks took over from Babylon.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/piscis-austrinus/' },
  },
  Puppis: {
    text: 'Puppis is the stern deck of the Argo, the ship of Jason and the Argonauts. It was once part of a single huge constellation of the whole ship.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/puppis/' },
  },
  Pyxis: {
    text: 'Pyxis is the mariner’s compass. Lacaille made it from stars that had stood for the mast of the ship Argo.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/pyxis/' },
  },
  Reticulum: {
    text: 'Reticulum is the net of fine lines in a telescope eyepiece, used for measuring star positions. Lacaille named it in the 1750s after the one he used.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/reticulum/' },
  },
  Sagitta: {
    text: 'Sagitta is the arrow. Many stories have been attached to it, one being that it is the arrow with which Heracles shot the eagle that tormented Prometheus.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/sagitta/' },
  },
  Sagittarius: {
    text: 'Sagittarius is the archer, usually drawn as a centaur with a bow. The figure goes back to a Babylonian god, long before the Greeks took it up.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/sagittarius/' },
  },
  Scorpius: {
    text: 'Scorpius is the scorpion. In Greek myth it killed the hunter Orion, who still sinks out of sight as it rises.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Scorpio*.html' },
  },
  Sculptor: {
    text: 'Sculptor was first the sculptor’s studio, a group named by Lacaille. The astronomer John Herschel proposed the shorter name.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/sculptor/' },
  },
  Scutum: {
    text: 'Scutum is a shield. Hevelius introduced it in the 17th century to honour King John III Sobieski of Poland, victor at Vienna in 1683.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/scutum/' },
  },
  Serpens: {
    text: 'Serpens is the snake held by Ophiuchus. It is the one constellation in two separate parts, the head on one side of him and the tail on the other.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Serpens*.html' },
  },
  Sextans: {
    text: 'Sextans is a sextant, an instrument for measuring angles between stars. Johannes Hevelius introduced it in his star atlas, printed in 1690.',
    source: { label: 'Linda Hall Library', url: 'https://www.lindahall.org/about/news/scientist-of-the-day/johannes-hevelius/' },
  },
  Taurus: {
    text: 'Taurus is the bull. Some said it is Zeus in the shape of a white bull, swimming off with Europa, which is why only its front half is drawn.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Taurus*.html' },
  },
  Telescopium: {
    text: 'Telescopium is the telescope. Lacaille added it in the 1750s while charting the southern sky from South Africa.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/telescopium/' },
  },
  Triangulum: {
    text: 'Triangulum is a triangle. The Greeks called it Deltoton, after their letter delta.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Triangulum*.html' },
  },
  'Triangulum Australe': {
    text: 'Triangulum Australe is the southern triangle. Petrus Plancius first showed it in 1589.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/triangulum-australe/' },
  },
  Tucana: {
    text: 'Tucana is the toucan, a bright-billed bird of South America. Petrus Plancius introduced it in 1598.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/tucana/' },
  },
  'Ursa Major': {
    text: 'Ursa Major is the great bear. One Greek story says she is the nymph Callisto, turned into a bear out of jealousy and set among the stars by Zeus.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Ursa_Major*.html' },
  },
  'Ursa Minor': {
    text: 'Ursa Minor is the lesser bear, and holds the Pole Star. In one telling the two bears were nymphs who nursed the infant Zeus on Mount Ida.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Ursa_Minor*.html' },
  },
  Vela: {
    text: 'Vela is the sails of the Argo, the ship of Jason and the Argonauts. Lacaille split the huge ship into parts in the 1750s.',
    source: { label: 'NOIRLab', url: 'https://noirlab.edu/public/education/constellations/vela/' },
  },
  Virgo: {
    text: 'Virgo is a maiden holding an ear of wheat, marked by the star Spica. She is often taken to be Demeter, goddess of the harvest, or Astraea, who stands for justice.',
    source: { label: 'R. H. Allen, Star Names, 1899', url: 'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Topics/astronomy/_Texts/secondary/ALLSTA/Virgo*.html' },
  },
  Volans: {
    text: 'Volans is the flying fish, its name cut down from Piscis Volans. Petrus Plancius made it in the 1590s from stars recorded by the Dutch navigators Keyser and de Houtman.',
    source: { label: 'Linda Hall Library', url: 'https://www.lindahall.org/petrus-plancius/' },
  },
  Vulpecula: {
    text: 'Vulpecula is the little fox, first drawn carrying a goose. Johannes Hevelius introduced it in his star atlas, printed in 1690.',
    source: { label: 'Linda Hall Library', url: 'https://www.lindahall.org/about/news/scientist-of-the-day/johannes-hevelius/' },
  },
};

/** what each Latin name means, in a few words (the same sources as above) */
export const CONSTELLATION_MEANINGS: Record<string, string> = {
  'Andromeda': 'the chained princess',
  'Antlia': 'the air pump',
  'Apus': 'the bird of paradise',
  'Aquarius': 'the water carrier',
  'Aquila': 'the eagle',
  'Ara': 'the altar',
  'Aries': 'the ram',
  'Auriga': 'the charioteer',
  'Boötes': 'the herdsman',
  'Caelum': 'the chisel',
  'Camelopardalis': 'the giraffe',
  'Cancer': 'the crab',
  'Canes Venatici': 'the hunting dogs',
  'Canis Major': 'the greater dog',
  'Canis Minor': 'the lesser dog',
  'Capricornus': 'the sea goat',
  'Carina': 'the ship’s keel',
  'Cassiopeia': 'the queen',
  'Centaurus': 'the centaur',
  'Cepheus': 'the king',
  'Cetus': 'the sea monster',
  'Chamaeleon': 'the chameleon',
  'Circinus': 'the compasses',
  'Columba': 'the dove',
  'Coma Berenices': 'Berenice’s hair',
  'Corona Austrina': 'the southern crown',
  'Corona Borealis': 'the northern crown',
  'Corvus': 'the crow',
  'Crater': 'the cup',
  'Crux': 'the Southern Cross',
  'Cygnus': 'the swan',
  'Delphinus': 'the dolphin',
  'Dorado': 'the mahi-mahi',
  'Draco': 'the dragon',
  'Equuleus': 'the little horse',
  'Eridanus': 'the river',
  'Fornax': 'the furnace',
  'Gemini': 'the twins',
  'Grus': 'the crane',
  'Hercules': 'the strongman',
  'Horologium': 'the pendulum clock',
  'Hydra': 'the water snake',
  'Hydrus': 'the lesser water snake',
  'Indus': 'the Indian',
  'Lacerta': 'the lizard',
  'Leo': 'the lion',
  'Leo Minor': 'the little lion',
  'Lepus': 'the hare',
  'Libra': 'the scales',
  'Lupus': 'the wolf',
  'Lynx': 'the wild cat',
  'Lyra': 'the lyre',
  'Mensa': 'Table Mountain',
  'Microscopium': 'the microscope',
  'Monoceros': 'the unicorn',
  'Musca': 'the fly',
  'Norma': 'the set square',
  'Octans': 'the octant',
  'Ophiuchus': 'the serpent holder',
  'Orion': 'the hunter',
  'Pavo': 'the peacock',
  'Pegasus': 'the winged horse',
  'Perseus': 'the hero',
  'Phoenix': 'the firebird',
  'Pictor': 'the painter’s easel',
  'Pisces': 'the fishes',
  'Piscis Austrinus': 'the southern fish',
  'Puppis': 'the ship’s stern',
  'Pyxis': 'the ship’s compass',
  'Reticulum': 'the eyepiece net',
  'Sagitta': 'the arrow',
  'Sagittarius': 'the archer',
  'Scorpius': 'the scorpion',
  'Sculptor': 'the sculptor’s studio',
  'Scutum': 'the shield',
  'Serpens': 'the serpent',
  'Sextans': 'the sextant',
  'Taurus': 'the bull',
  'Telescopium': 'the telescope',
  'Triangulum': 'the triangle',
  'Triangulum Australe': 'the southern triangle',
  'Tucana': 'the toucan',
  'Ursa Major': 'the great bear',
  'Ursa Minor': 'the lesser bear',
  'Vela': 'the ship’s sails',
  'Virgo': 'the maiden',
  'Volans': 'the flying fish',
  'Vulpecula': 'the little fox',
};

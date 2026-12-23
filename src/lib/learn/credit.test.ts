// Run with: npm run test:credit
import { oneLineCredit, plainCredit } from './credit';
import { strict as assert } from 'node:assert';

const ford = '<b>Two galaxies.</b> A picture. Credit: NASA, H. Ford (JHU), G. Illingworth (UCSC/LO), M. Clampin (STScI), G. Hartig (STScI), the ACS Science Team and ESA, CC BY 4.0.';
assert.equal(oneLineCredit(ford), 'NASA, H. Ford (JHU), G. Illingworth (UCSC/LO), M. Clampin (STScI), G. Hartig (STScI), the ACS Science Team and ESA, CC BY 4.0');
assert.equal(plainCredit(ford).endsWith('CC BY 4.0'), true);

const helix = 'A nebula. Credit: NASA, ESA, C. R. O\'Dell (Vanderbilt University), M. Meixner, P. McCullough and G. Bacon (STScI), CC BY 4.0.';
assert.equal(oneLineCredit(helix), 'NASA, ESA, C. R. O\'Dell (Vanderbilt University), M. Meixner, P. McCullough and G. Bacon (STScI), CC BY 4.0');

// a very long credit keeps its first sentence, never a cut inside initials or a number
const tardigrade = 'A tardigrade. Credit: Schokraie and others (2012), PLoS ONE 7(9): e45682, CC BY 2.5. Lightened and turned round by Wikimedia Commons user Epipelagic, and cut down in size here.';
assert.equal(oneLineCredit(tardigrade, 60), 'Schokraie and others (2012), PLoS ONE 7(9): e45682, CC BY 2.5');
const longInitials = 'Picture. Credit: A. B. Author, C. D. Other, E. F. Third, G. H. Fourth, I. J. Fifth, K. L. Sixth, M. N. Seventh, O. P. Eighth, Q. R. Ninth, S. T. Tenth, U. V. Eleventh, CC BY 4.0.';
assert.equal(oneLineCredit(longInitials, 60).endsWith('CC BY 4.0'), true, 'initials are not sentence ends');

// no "Credit:" marker: the last sentence is the credit
assert.equal(oneLineCredit('<b data-k="photograph">A photograph.</b> A diagram. Public domain, by way of Wikimedia Commons.'), 'Public domain, by way of Wikimedia Commons');
assert.equal(oneLineCredit('<b data-k="diagram">A diagram, not a photograph.</b> A crystal. By Erwin Rossen, released into the public domain.'), 'By Erwin Rossen, released into the public domain');
console.log('credit: all passed');

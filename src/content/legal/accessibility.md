---
title: "Accessibility"
description: "How accessible Heliocodex is, what we have checked, what doesn't work yet, what you can use instead and how to tell us about a problem."
lead: "We want everyone to be able to learn from Heliocodex. This page says honestly how well the site works today, where it falls short and what to do if it doesn't work for you."
updated: 2026-12-26
---

<div class="short-version">

**The short version**

- We aim for the Web Content Accessibility Guidelines (WCAG) 2.2, level AA. The site is **partly compliant**. The reading pages meet it in the checks we have run. The 3D views, which are a large part of the site, do not yet.
- Every planet, star, lesson and atlas entry has an ordinary text page with the same facts, so you don't need the 3D view to learn anything here.
- If something doesn't work for you, email hello@fallinghippo.com with "Accessibility" in the subject. We reply within 5 working days.

</div>

## 1. Our commitment

Heliocodex is an educational site, so being usable by as many people as possible matters more than it would on most sites. FALLINGHIPPO LIMITED, which runs it, has a duty under the Equality Act 2010 to make reasonable adjustments so that disabled people can use its services. The accessibility regulations for public sector websites don't apply to us, but we follow the same approach and publish this statement the way the government's guidance describes.

We aim to meet WCAG 2.2 level AA, which is the standard the UK government uses.

## 2. How accessible the site is

Heliocodex is **partially compliant** with WCAG 2.2 level AA. Section 4 lists what doesn't meet it.

What works:

- **Reading pages.** The planet, lesson, glossary, atlas, star, sources and legal pages are ordinary text pages with proper headings, links, lists and tables. They reflow when you zoom, and read in a sensible order.
- **Text size and zoom.** The layouts follow the window, from a wide screen to a phone, and in our checks at phone width the legal, lesson, star and sky pages did not scroll sideways. You can enlarge text in your browser.
- **Colour and contrast.** The pages use light text on a near-black background, and an automated check found no contrast failures.
- **Motion.** The pages that animate check whether you have asked your device for reduced motion, and respect it.
- **Pictures.** Photographs have text descriptions, and captions say what they show and where they come from.
- **Equations.** They are set with KaTeX, which includes a version in MathML that screen readers can read.
- **Tables.** Wide tables on the legal pages scroll sideways on a phone, and you can reach them with the keyboard.
- **No time limits, no flashing content, no sign-in, no pop-ups.**
- **Language.** Pages are marked as British English.

## 3. What we have checked

On 26 November 2026 we ran an automated check (axe-core) against WCAG 2.0, 2.1 and 2.2 levels A and AA on the home page, the sky map, the stars page, a star page, a constellation page, the lessons, the glossary, the list of worlds, the discovery timeline, several planet pages and the page that opens the 3D explorer, at desktop width (1,440 pixels) and at phone width (390 pixels). It found no failures. We also went through the same pages with the keyboard alone, checking that the skip link comes first and that every link and button shows where you are. The first checks, on 11 November 2026, covered the legal pages, the atlas and the sources page too. We haven't yet had the site audited by an independent accessibility specialist, and we haven't tested the 3D views with screen readers, screen magnifiers or switch devices. Automated checks find only part of the problems, so please treat this statement as our honest best account, not a guarantee.

## 4. What doesn't work yet

- **The 3D views can't be read by a screen reader.** The 3D explorer and its star and galaxy flights are drawn on a canvas, which assistive technology sees as a single picture with a short label. The facts the views show are on the text pages, but the flying, choosing and looking around aren't available in text. WCAG 2.2 criteria that this affects include 1.1.1 (non-text content), 1.3.1 and 4.1.2.
- **Some 3D controls need a pointer.** In the 3D views you look round by dragging, and set your speed with the scroll wheel (one gear a notch), a pinch or the throttle slider. The 3D explorer also works from the keyboard: you fly yourself from the moment you arrive, with W and S to go ahead and astern, A and D sideways, E and Q up and down, the left and right arrow keys to turn, the up and down arrow keys to go ahead and astern, . and , for speed and X to brake at once. [ and ] go to the world before or after, B goes back, and Esc eases a trip to a stop, or in free flight stops you (and, if you are not close to the ground, circles the nearest world, after which F sets you flying free again). The scale along the top, the "Go to" list, the "Time" panel, the tour, the speed button, the Settings panel and the Help page (also opened with ?) are ordinary buttons, and H hides and shows all the on-screen controls. It follows your device's reduced-motion setting, and the Settings panel has a reduced-motion switch that replaces every trip with a quick fade. We haven't yet checked that every part of the guide panel can be reached and used by keyboard alone.
- **The sky map is a canvas.** The chart is a picture. By keyboard you can look round it with the arrow keys, step through the named stars and planets in view with N and P, and open one with Enter, with each name written over the chart. Faint stars with no name, and the galaxies and nebulae drawn on it, can't be picked that way, and we haven't tried it with a screen reader. Underneath is a list in text of what is up at your place and time, which is the way to read it without the picture.
- **Animation.** Pages respect your reduced-motion setting, but we haven't tested every animation and every flight in the 3D view with that setting turned on.
- **Graphics demands.** The 3D view needs a device that supports WebGPU or WebGL 2. If yours doesn't, it says so, and the rest of the site still works.

We are working on these. The aim is to fix the controls and add text equivalents for the 3D views first. We will update this page as each one is done.

## 5. What you can use instead

- **The text pages.** Each planet and the Sun has its own page, with the facts, the sources and the photographs. Every lesson has a page for each level of difficulty. The [glossary](/glossary), the [facts](/learn/facts) and the [atlas](/atlas) are all lists and text. The [sources](/sources) page names where everything comes from.
- **The star pages.** Every named star has a page that gives its distance, brightness, colour and where it is in the sky.
- **The sky list.** The sky map lists the stars, planets and Moon above you in text.
- **Another format.** If you need information from a page in a different form, such as plain text, large print or a description of a diagram, email us and say which page. We will do our best to give it to you in a reasonable time.

## 6. Tell us about a problem

If you can't use part of the site, find something confusing, or think we have got something wrong here, email **hello@fallinghippo.com** with "Accessibility" in the subject. Please tell us the page, what you were trying to do, what happened and what you use to browse (for example the browser and any assistive technology). We reply within 5 working days.

We are happy to be told, and we will take it seriously.

## 7. If you're not happy with our reply

If you contact us and aren't happy with how we respond, you can complain to the Equality Advisory and Support Service (EASS) at equalityadvisoryservice.com, which gives advice and help on discrimination and equality. If you live in Northern Ireland, you can contact the Equality Commission for Northern Ireland instead.

## 8. Technical information

Heliocodex is built with HTML, CSS and JavaScript, and its 3D views use WebGPU or WebGL 2. It works best in a current version of Chrome, Edge, Firefox or Safari. The reading pages work without JavaScript. The sky map, the birthday-star finder and the 3D views need it.

This statement was prepared on 11 November 2026 and last reviewed on 26 December 2026. We will review it at least once a year and when we change the site in a way that affects it.

- **26 December 2026.** Checked with the browser's text size doubled and by keyboard, and mended what we found. The stars and planets on the sky map can now be picked by keyboard.
- **26 November 2026.** Checks run again on the current pages. Took out two problems that no longer apply: every page now has a skip link, and the old Bodies page with its small labels has gone. The 3D section now describes the explorer as it is.
- **11 November 2026.** First version.

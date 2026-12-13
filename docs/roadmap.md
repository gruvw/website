# gruvw's Website Roadmap

- [X] Set up Zola generator with Hello World page
- [X] Figure out every pages or content that I want on the website
- [X] Website favicon (SVG base, adapts to color theme)
- [X] Draw basic user interface (mobile first)
- [X] Implement basic WEB user interface
- [X] Support dark theme
- [X] Resume html template
- [X] Proper CI deploy and check pipeline
- [x] Show project cards
    - [x] Order latest to oldest (date descending)
    - [x] Option to filter by tags
- [x] Rework the navigation menu
- [x] Polish the project view page
    - [x] TOC (open by default, in a sticky left side column with the project info on wide screens)
    - [x] Tags (link to the projects page filtered by that tag)
    - [x] GitHub repository link
    - [x] Content and spacing
    - [x] Full width main image on top of the article
    - [x] Maybe add a "back" button to go to the projects page? (decided against)
    - [x] Show the additionnal info from the article tags, like updated date, archived article, and the link to the github repository
    - [x] Clicking on images should open them full screen and let the user zoom in. Also have a x button at the top right to close it, and close on esc too.
- [x] Home page
    - [x] Featured projects on home page
    - [x] Link GitHub (and email, other socials go on the Contact page)
    - [x] Home page description (intro text in `content/_index.md`)
    - [x] Check the content of the previous website's home page (https://gruvw.com/), I don't want a random image anymore so no need for that, and also I'm 24 now (born in 2002/06) so adapt my age automatically please.
    - [x] Not specific to the home page but where to put the theme switcher button? (kept in the footer, restyled as a button)
- [x] Rework the color palette and dark/light themes (Material greys swapped between themes, blue + amber, see `sass/system/_global.scss`)
    - [x] Use a standard color palette, colors from the material theme palette
    - [x] Define a palette for both light and dark mode
    - [x] Think about contrast ratios, especially regarding colored texts (like on the resume page)
    - [x] Remember to keep the design and look & feel simple, keep using black on white (light theme) for things like navigation etc etc; you can rework the resume's design (colors and texts sizes) but try to keep the current layout and features (reworking that will be done at a later stage).
    - [x] Important to keep the light and dark theme coherent and consistent
    - [x] Don't use full white background, even for light theme, because it's too aggressive on the eyes
    - [x] Fix light mode contrast (WCAG target 4.5:1 for text): accent `#00bc4f` on white is 2.5:1 (resume links), yellow `#f1c40f` on white is 1.7:1 (resume section titles, quote border), grey `#95a5a6` on white is 2.6:1 (resume prefixes); this should be fixed by the new palette anyway.
    - [x] Make sure the accessibily selected ring is visible on filled colored chips
- [x] Documents page
    - [x] Today I have my documents on a separate site (docs.gruvw.com) hosted on github at https://github.com/gruvw/documents, I want them on the regular site now, in the documents tab, the documents should live in the src/static/docs directory
    - [x] Like the previous website, I still want the two main collapsible sections (Projects and EPFL courses), however apart from that the style shouldn't be the same as the old site, the style should be the one from this new site; so think about it first how to show them properly
- [x] Remove slides page
- [x] Light/Dark theme
- [x] Find me page (contact/socials, stub at `content/find-me/`)
    - [x] GitHub
    - [x] Thingyverse
    - [x] E-mail
    - [x] Youtube
- [x] Analytics (goatcounter)
- [x] 404 page
- [x] /gh redirect
- [x] SEO (titles, descriptions, canonical, sitemap, robots.txt, link previews, structured data; left: the resume's two `h1`s, Search Console after the domain switch)
- [ ] Resume page (maybe rework?)
    - [ ] Printable resume (both on A4 and US pages should work)
    - [ ] Rework UI
    - [ ] Default on the non detailed view
    - [ ] Make a system where its easier for me to edit instead of changing the html with all the tags
    - [ ] Compact view details only expand on hover: not usable on touch screens or with the keyboard
    - [ ] Use the shared design values (spacings, font sizes) in `resume.scss` instead of hardcoded ones
    - [x] Laser gun project link points to the old website URL (`gruvw.com/2020/09/01/...`)
    - [ ] Only one `h1` on the page (SEO): the page title "Lucas Jung's Resume" and the intro's name "Lucas Jung" are both `h1`
    - [ ] Use the site's medium weight (500) instead of full bold (role titles like "Student Assistant" and the `<b>` in the compact intro)
    - [ ] Animate the Detailed / Compact toggle: the content morphs smoothly between both layouts (e.g. Web Animations FLIP, like the projects filter, not view transitions: they flashed white in Chromium)
- [ ] About me page
- [ ] Static favion (not svg, not color theme dependant, might need to use a colored blue icon so it shows good on light and dark themed browser bars)
- [ ] Search feature accross all pages of website
- [ ] Check and fix lighthouse score https://pagespeed.web.dev/

## Notes

- [x] Name the folder EPFL instead of having EPFL/courses

## Later

- [ ] Publish: move old website to `old.gruvw.com` and move this from `beta.gruvw.com` to `gruvw.com`
    - [ ] Old website (https://github.com/gruvw/portfolio): rewrite its README (previous version, link to the new site) and change its domain to `old.gruvw.com`
    - [ ] Retire the old documents site (docs.gruvw.com, https://github.com/gruvw/documents): its documents are now on the new site's documents page (`/docs/...`, note the EPFL folder moved from `docs/courses/EPFL/` to `docs/EPFL/`), point its README there and redirect or remove the domain
- [ ] Maybe a blog page where I could share thoughts that aren't projects (like prepping, opnions on things, or advice etc)
- [ ] Layout shifts in articles: images and galleries have no size until they load (an image component reading the size at build time, `get_image_metadata`, the missing dimension computed from the given one; needs each image's full path from `content/` since components don't see the page; galleries could then lay out right away)

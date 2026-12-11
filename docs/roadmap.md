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
- [ ] Rework the color palette and dark/light themes
    - [ ] Use a standard color palette, colors from the material theme palette
    - [ ] Define a clear palette for both light and dark mode
    - [ ] Think about contrast ratios, especially regarding colored texts (like on the resume page)
    - [ ] Remember to keep the design and look & feel simple, keep using black on white (light theme) for things like navigation etc etc; you can rework the resume's design (colors and texts sizes) but try to keep the current layout and features (reworking that will be done at a later stage).
    - [ ] Important to keep the light and dark theme coherent and consistent
    - [ ] Don't use full white background, even for light theme, because it's too aggressive on the eyes
    - [ ] Fix light mode contrast (WCAG target 4.5:1 for text): accent `#00bc4f` on white is 2.5:1 (resume links), yellow `#f1c40f` on white is 1.7:1 (resume section titles, quote border), grey `#95a5a6` on white is 2.6:1 (resume prefixes)
- [ ] Resume page (maybe rework?)
    - [ ] Printable resume
    - [ ] Rework UI
    - [ ] Default on the non detailed view
    - [ ] Make a system where its easier for me to edit instead of changing the html with all the tags
    - [ ] Compact view details only expand on hover: not usable on touch screens or with the keyboard
    - [ ] Use the shared design values (spacings, font sizes) in `resume.scss` instead of hardcoded ones
    - [ ] Laser gun project link points to the old website URL (`gruvw.com/2020/09/01/...`)
- [ ] Documents page
- [x] Remove slides page
- [ ] Find me page (contact/socials, stub at `content/find-me/`)
    - [ ] GitHub
    - [ ] Thingyverse
    - [ ] E-mail
    - [ ] Linkedin
- [ ] How to handle project main picture?
- [ ] About me page
- [ ] Draft project articles handling
- [ ] Archived projects handling (at the end)
- [ ] Blog posts vs projects posts
- [ ] Search feature accross all pages of website
- [ ] Light/Dark theme
- [ ] Check and fix lighthouse score / https://pagespeed.web.dev/
- [ ] SEO
- [ ] Analytics
- [ ] 404 page

## Notes

- [x] "Source GitHub ↗" is not emphasized enough currently. Put it as a button under the tags list. (on the project page)
- [x] The nav bar should be "Home" "Projects" "Resume" "Document" "About me" "Find me".
- [x] Mention of the about me page should go at the end of the home page description, in the same paragraph and right after documents (same order as nav bar)

## Later

- [ ] Publish: move old website to `old.gruvw.com` and move this from `beta.gruvw.com` to `gruvw.com`
- [ ] Maybe a blog page where I could share thoughts that aren't projects (like prepping, opnions on things, or advice etc)

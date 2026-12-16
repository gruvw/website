# Editing the resume

Open [the resume](../src/content/resume/index.md). Both views live in this file.
For most edits, the easiest place to start is an entry that already looks the way
you want. Copy it, change the wording and drop any fields you don't need.

To see your changes as you write, run `zola serve --drafts` from `src/` and open
[/resume/](http://127.0.0.1:1111/resume/). Zola keeps the sections and entries in
the order you write them, so put a new job at the top of Work if you want it first.

## Adding a job

Here's the first entry in Work, shortened a little. The indentation matters.
Line up the new `- title:` with the other jobs under `entries:`.

```yaml
- title: EPFL
  role: Student Assistant
  date: 2022/09 - 2024/07
  location: Lausanne, CH
  link: https://www.epfl.ch/schools/ic/
  detailed: |
    Teaching assistant for two Java courses.

    - CS-107
    - CS-108
```

The `|` starts a block of Markdown. Indent everything in it two spaces past
`detailed:` and leave a blank line before a list. If a single-line value contains
a colon followed by a space, quote the whole value, as in `role: "Tutor: Java"`.

Dates appear exactly as written. For an ongoing job, `date: 2025/09 - now` works.
The link above displays as `epfl.ch/schools/ic`. To pick your own label, write
`link: "[School of Computer and Communication Sciences](https://www.epfl.ch/schools/ic/)"`.

## What goes in Compact?

Think about what someone should see before they click anything.

- **Always visible** goes in `text`. A short description here stays put when you expand the entry.
- **Extra notes** go in `detailed`. In the example above, Compact shows the job heading and location. Click the heading to read about the courses.
- **Two versions of the same paragraph** go in `compact` and `detailed`. The longer one replaces the shorter one. See About for an example.
- **A whole entry you want to tuck away** gets `more: true`. Both views hide it behind “+N more”. When you reveal it, Compact keeps the notes closed and Detailed shows them immediately.

To open the page in Detailed, change `default_view: compact` to
`default_view: detailed` near the top of the file.

## Awards, skills and profiles

For an award, use `awarded_by: Burier High School`. The template supplies the
badge and the word “by”. Put the story behind the award in `detailed`.

In Skills, you can expand a list without keeping two copies of it. For example,
Rust appears between Python and Java in Detailed and drops out in Compact.

```yaml
list:
  - Python
  - detailed: Rust
  - Java
```

For a new section, leave out `layout` to stack its entries, use `layout: row`
for short values like Languages, or `layout: columns` for lists like Skills.
The name, photo, email, website and GitHub handle come from
[config.toml](../src/config.toml), so changing them there updates the rest of the site too.

## Checking the result

Try both views at a narrow window width. Then open the entries you want on paper
and press Ctrl+P or Cmd+P. Print preview uses your current selection. Check A4
and US Letter after adding a longer entry, especially near a page break.

If you need to change the layout, Zola builds both views into one page using
[the page template](../src/templates/pages/resume.html) and
[resume components](../src/templates/components/resume.html).
[The script](../src/static/js/resume.js) handles the controls and animations.
It also checks which sections need blue markers at the selected paper width.
The print layout lives in the `@media print` rules in
[resume.scss](../src/sass/resume/resume.scss).

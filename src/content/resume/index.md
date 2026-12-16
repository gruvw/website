---
title: Resume
description: Explore the professional resume of Lucas Jung aka gruvw, showcasing skills, experience, education, hobbies, and accomplishments.
template: "pages/resume.html"
extra:
  default_view: compact  # compact or detailed
  role: Software Engineer
  pronouns: he/him

  # See docs/resume.md for examples. Copy an entry below and keep the fields you need.
  # The order here is the order on screen and on paper.
  #
  # text        Markdown for both views
  # compact     short version, replaced by detailed when expanded (see About)
  # detailed    extra Markdown, also works on its own (see Work)
  # more: true  hide this entry behind "+N more" in both views
  # date        shown as written, e.g. 2025/09 - now
  # link        paste a URL, or use "[Custom label](URL)" to choose the text
  #
  # Use | for multiple lines of Markdown and indent them two more spaces.
  # Quote single lines that contain a colon followed by a space.
  # For repeated items use entries. They stack unless you set layout to row
  # (short values) or columns (lists). Profiles get their values from config.toml.
  sections:
    - title: Profiles
      layout: row
      entries:
        - title: Email
          profile: email
        - title: Website
          profile: website
        - title: GitHub
          profile: github

    - title: About
      compact: |
        Programming since 2012, editing text blazingly fast - **committed, versatile, pragmatic, avid learner**.
      detailed: |
        Also known as gruvw, I was born in 2002 in Switzerland.
        I started to learn programming by myself at the age of 10.
        Since then, I have fallen in love with programming and Computer Science in general.
        I learned a lot about programming by myself before studying Computer Science at EPFL and I wrote many projects (some of them are Open-Source, you can check them out on my GitHub).
        I highly customize my working environment (PDE) to fit my workflow/needs and edit text blazingly fast.
        I am passionate and very curious about everything, and I never miss an opportunity to learn.

    - title: Work
      entries:
        - title: EPFL
          role: Student Assistant
          date: 2022/09 - 2024/07
          location: Lausanne, CH
          link: https://www.epfl.ch/schools/ic/
          detailed: |
            Programming courses (Java) student teaching assistant.\
            Courses: CS-107 two years, CS-108 two years.

        - title: Del West
          role: Information Technology Intern
          date: 2021/08 - 2021/09
          location: Roche, CH
          link: https://delwest.ch/
          detailed: |
            Installation and configuration of SCADA system on CNC machines (Industry 4.0). Data collection and analysis
            of industrial production for fault prevention.

            **Highlights**

            - Configuration of data acquisition servers using MongoDB
            - Technical analysis of production indicators - OEE & TEEP
            - Automatic reports generation

        - title: Project for private customer
          role: Software engineer
          date: 2020/07 - 2020/08
          location: La Tour-de-Peilz, CH
          link: "[Project page](@/projects/laser-gun-projected-target/index.md)"
          detailed: |
            Development of custom embedded software: video projected target on which you can shoot with a laser gun.

            **Highlights**

            - Software and hardware full design systems
            - Computer vision with OpenCV

        - title: Private teacher
          date: 2019 - 2022
          location: Vaud, CH
          detailed: |
            Teaching Computing, Maths, Physics and French at home to children (6-18 years old).

        - title: Red Cross Babysitter
          date: 2018 - 2021
          location: Riviera, CH
          link: https://babysitter.redcross.ch/
          detailed: Red Cross babysitting (with certification).

        - title: Nestlé
          role: Summer Intern
          date: 2019/07 - 2019/08
          location: Nestlé HQ, Vevey, CH
          link: https://www.nestle.ch/
          detailed: |
            Summer internship (Nestlé global headquarters) in the Finances department.

            **Highlights**

            - Creation of Power BI dashboards for financial data agregation & visualisation
            - Extensive use of the Microsoft Office Suite (for presentations, reports, one-pagers, templates, ...)

        - title: Sogel Foundation
          more: true
          role: Summer Intern
          date: 2018/07 - 2018/07
          location: Lausane, CH
          detailed: Short summer internship in the administration department.

        - title: Franic Technologies SA
          role: Summer Intern
          date: 2016/10 - 2016/10
          location: Renens, CH
          link: http://www.franic.eu/
          detailed: |
            Short internship to get in touch with software engineering in a professional environnement. (at age 14)

    - title: Education
      entries:
        - title: EPFL
          role: Bachelor's degree of Computer Science
          date: 2021/09 - 2024/07
          location: Lausanne, CH
          link: https://www.epfl.ch/
          detailed: |
            #### Optional Courses

            - CS-304: Research Project in Computer Science ([Bachelor's thesis](/docs/projects/2024_01-Open_Items.pdf))
            - CS-358: Making Intelligent Things
            - EE-310: Microprogrammed Embedded Systems
            - EE-312: Matrix analysis
            - CS-233: Machine Learning
            - EE-202: Electronics
            - CS-328: Numerical Methods for Visual Computing and Machine Learning

        - title: EPFL
          role: CMS
          date: 2020/09 - 2021/07
          location: Lausanne, CH
          link: https://www.epfl.ch/
          detailed: Special intense mathematics course

        - title: Burier High School
          role: Swiss Federal High School diploma
          date: 2017/08 - 2020/07
          location: La Tour-de-Peilz, CH
          link: https://www.gymnasedeburier.ch/
          detailed: Maths and Physics specialization

        - title: Secondary School
          more: true
          role: Pre high school diploma
          date: 2014/08 - 2017/07
          location: Blonay, CH
          link: https://www.ecoleblonaystlegier.ch/
          detailed: Maths and Physics specialization

    - title: Awards
      entries:
        - title: Computer Science Award
          date: Awarded 2020/07
          awarded_by: Burier High School, La-Tour-De-Peilz
          detailed: |
            Last year in high school award. Best student in Computer Science class.

            > For the excellence of his results in IT.

        - title: Léman Make - Robotics contest
          date: Awarded 2015/08
          awarded_by: Milliwatt group, EPFL
          detailed: |
            Second place at the Léman Make robotics contest after one year of preparation. Presentation of my work to the
            Milliwatt conference at EPFL. (at age 13).

    - title: Skills
      layout: columns
      # Within a list, prefix individual extras with "detailed:" to keep their place.
      entries:
        - title: Programming languages
          list:
            - Python
            - Dart / Flutter
            - C / Arduino
            - Java / Scala
            - detailed: LaTeX / Typst
            - detailed: SQL
            - detailed: Rust
            - detailed: "WEB: HTML / CSS / JavaScript / PHP"

        - title: Technologies
          list:
            - Neovim (Vim) / Visual Studio Code
            - MySQL / SQLite / MongoDB / Redis
            - detailed: GIT / GitHub
            - GNU / Linux / Debian
            - detailed: Microsoft / Libre Office Suite
            - Figma / Penpot
            - detailed: CAD / Onshape

    - title: Languages
      layout: row
      entries:
        - title: French
          text: Native Speaker
        - title: English
          text: Fluent (B2 certificate)
        - title: German
          text: School level (B2 certificate)

    - title: Volunteering
      entries:
        - title: Repair Café
          role: Mechanical and electronics repairs
          date: 2025 - 2026
          location: Cully, CH
          link: https://www.repair-cafe.ch/
          detailed: |
            Repaired >100 objects, including household appliances, electronics, textiles and more.
            Diagnose issues, extend product lifespans, and promote sustainability.

        - title: Soup Kitchen - Mère Sofia
          role: Meal preparation and service
          date: 2021 - 2026
          location: Lausanne, CH
          link: https://www.meresofia.ch/
          detailed: |
            Preparing and serving about 250 free meals and distributing unsold food every evening unconditionally to people in need.

    - title: Interests
      layout: columns
      compact: |
        - Sports (fitness, cycling, swimming, ...)
        - Music (piano, guitar, theory, ...)
        - Typing (DVORAK, custom keyboard)
        - Foosball (Table Football)
        - Linguistics
        - IOT / Electronics / 3D printing
        - Linux
      detailed: |
        ### Linux

        - Debian
        - Qtile
        - Neovim
        - Kitty
        - Fish Shell
        - VIFM

        ### Typing

        - Custom Split Keyboard (36 keys)
        - Custom (DVORAK based) layouts (typing, gaming, MIDI)
        - Average: ~140 words per minute
        - Top: ~170 words per minute

        ### Music

        - Playing piano / guitar / digital instruments
        - Music production (Akai MPC, Live coding/Algorave)
        - Music theory
        - Listening (~60'000 minutes per year)

        ### Others

        - Sports (fitness, cycling, swimming, rucking, sailing, ...)
        - IOT / Home automation
        - Foosball (Table Football)
        - Lock Picking (Blue Belt)
        - Photography (macro)
        - Electronics
        - Linguistics / Constructed languages
        - 3D Printing + CAD
        - Cryptocurrencies
        - Code Golf
        - Theater: Member of Burier high school theater troupe 2019
---

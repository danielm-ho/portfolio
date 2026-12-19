/* ─────────────────────────────────────────
   DANIEL HO, PORTFOLIO
   content.js: EDIT EVERYTHING HERE

   Change the words in this file, save, and the site changes.

     SITE      your name, email and links
     HOME      the homepage, top to bottom
     PROJECTS  the case study pages

   Before you push, also run:
       node tools/build-pages.mjs
   That saves a copy for search engines, and gives a new case study its page.
───────────────────────────────────────── */

const SITE = {
  name:        'Daniel Ho',
  email:       'dmho@andrew.cmu.edu',
  resume:      'static/files/resume.pdf',
  linkedin:    'https://linkedin.com/in/danielmho',
  github:      'https://github.com/danielm-ho',
  url:         'https://danielm-ho.github.io/portfolio/',   // the live address, with the slash at the end
  goatcounter: 'danielho'                                   // visitor counts; '' turns them off
};


/* ══════════════════════════════════════════
   HOME

   Buttons, anywhere on the page, look like this:
     { label: 'Visit the site', url: 'https://...' }
     { label: '...', url: '...', look: 'outline' }     'outline' or 'yellow'
     { label: '...', url: '...', video: 'https://drive.google.com/file/d/.../preview' }
                                                       plays on the page instead of leaving it
══════════════════════════════════════════ */

const HOME = {

  // ── THE LIVING ROOM ──────────────────────────────────────────────────
  hello:     `Hi, neighbor. I'm`,
  statement: `I find places where a system falls short of its mission and build solutions to close the gaps.`,
  sub:       `Information Systems at Carnegie Mellon, Class of 2029. I work in Python, MongoDB, SQL, Java and R.`,
  photo:     { src: 'static/files/portrait.webp', alt: 'Daniel smiling in a Carnegie Mellon hoodie' },

  // ── THE TROLLEY LINE ─────────────────────────────────────────────────
  // The bar along the bottom that gets people around. Every project in the list
  // below becomes a stop by itself; add stop: 'A shorter name' to one if it's long.
  line: {
    map:   'Map',
    title: 'Where to?',
    here:  'you are here',
    names: { top: 'Home', town: 'Neighborhood', why: 'Why I do this', experience: 'Experience', music: 'Off the clock', contact: 'Say hi' }
  },

  // ── EASTER EGGS ──────────────────────────────────────────────────────
  // The list on the map. Each one shows its hint until someone finds it.
  eggs: {
    title: 'Hidden in the neighborhood',
    lead:  'Some things around here do something when you click them.',
    cheer: 'You found one!',
    all:   'You found them all!',
    see:   'See the list',
    again: 'Start over',
    // what the room says if somebody flips the light switch too many times
    fire:  { help: 'Put it out! Click the flames, or use the fish tank.', touch: 'Put it out! Tap the flames.', out: 'That was close.' },
    done:  `That's all of them. Tell me which one you liked.`,
    list: {
      bell:    { hint: 'Something red has a bell',             found: 'Rang the trolley' },
      sweater: { hint: 'Get comfortable',                      found: 'Changed the sweater' },
      shoes:   { hint: 'Get more comfortable',                 found: 'Changed the shoes' },
      guitar:  { hint: 'Play something',                       found: 'Played the guitar' },
      ball:    { hint: 'Go long',                              found: 'Threw the football' },
      run:     { hint: 'Take it to the house',                 found: 'Scored a touchdown' },
      signal:  { hint: 'Give the trolley a green light',       found: 'Turned the light green' },
      lamp:    { hint: 'Is it bedtime?',                       found: 'Made it night' },
      fire:    { hint: `Don't play with the light switch`,     found: 'Started a fire' },
      dots:    { hint: 'Shake up my picture',                  found: 'Shook up the picture' },
      fish:    { hint: 'Somebody is hungry',                   found: 'Fed the fish' },
      word:    { hint: 'Type what I called you at the door',   found: 'Said it back' }
    }
  },

  // ── THE NEIGHBORHOOD ─────────────────────────────────────────────────
  // Each line puts a sign on a building and says where a click goes.
  // Buildings in use: library, office, lab, ranger (station), barbershop, tower, myhouse, museum, maphall, bandshell
  // Empty houses waiting for a project: house2, house4, house5, house6
  town: {
    title: 'Welcome to the neighborhood',
    lead:  'Every building is something I worked on. Pick one to visit.',
    buildings: [
      { at: 'library',    sign: 'Study Lab',       goes: '#study-lab',  about: 'Library: Study Lab, a study tool I built' },
      { at: 'office',     sign: 'Experience',      goes: '#experience', about: 'Office: my experience' },
      { at: 'lab',        sign: 'Bake-offs',       goes: '#bakeoffs',   about: 'Usability lab: three bake-offs from a design class' },
      { at: 'barbershop', sign: 'Zab Hair Studio', goes: '#zab',        about: 'Zab Hair Studio, a website for a barber' },
      { at: 'tower',      sign: 'SWE Life',        goes: '#swe',        about: 'SWE Life, a game I built' },
      { at: 'myhouse',    sign: 'Why I do this',   goes: '#why',        about: 'My house: why I do this' },
      { at: 'museum',     sign: 'Coursework',      goes: '#coursework', about: 'Museum: projects from class' },
      { at: 'maphall',    sign: 'LivePGH',         goes: '#livepgh',    about: 'LivePGH, a neighborhood-matching map' },
      { at: 'bandshell',  sign: 'Ottoman Empire',  goes: '#music',      about: 'Ottoman Empire, my band' },
      { at: 'ranger',     sign: 'AllTrails',       goes: '#alltrails',  about: 'Ranger station: AllTrails, a database Geo Li and I designed' }
    ]
  },

  // ── PROJECTS ON THE HOMEPAGE, in order ───────────────────────────────
  //
  // TO ADD ONE: copy this block, paste it into the list below, fill it in.
  // Then give it a house in town.buildings above.
  //
  //   {
  //     id:    'study-lab',                    the part after the # in its link
  //     kind:  'framed',                       a picture in a frame, with words beside it
  //     title: 'Study Lab',
  //     lead:  'One sentence on what it is.',
  //     meta:  'Your role, and when.',
  //     tech:  ['JavaScript'],
  //     text:  ['A paragraph.', 'Another, if you want one.'],
  //     image: 'static/files/study-lab.webp',  its dots print this, then it turns sharp
  //     alt:   'What the picture shows',
  //     frame: 'red',                          red, blue or yellow
  //     wall:  'white',                        white or yellow
  //     street: true,                          a street with the trolley after it
  //     buttons: [{ label: 'Try it', url: 'https://...' }]
  //   },
  //
  // The other kinds (pipeline, bakeoff, closure, editor, game, shelf) are one-off
  // interactive pieces. Their words are here; how they work is in static/.
  projects: [
    {
      id: 'livepgh', kind: 'pipeline', icon: 'maphall', frame: 'red', wall: 'yellow', street: true,
      title: 'LivePGH',
      lead:  'A map that matches people to the Pittsburgh neighborhoods that fit how they want to live.',
      meta:  'Product Manager Intern, Pittsburgh Tomorrow. June to August 2026.',
      tech:  ['JavaScript', 'Leaflet.js', 'data pipeline', 'product'],
      steps: [
        { picture: 'sources', title: 'Six civic data sources',  text: 'Cost, walkability, schools, transit. Each one is published in a different format, on a different schedule.' },
        { picture: 'norm',    title: 'Fetch, normalize, cache', text: 'My pipeline makes all six comparable across 156 neighborhoods and suburbs. Each block is one of them.' },
        { picture: 'rank',    title: 'Score and rank',          text: 'Six quiz questions say how you want to live. The scoring algorithm ranks all 156 against your answers.' },
        { picture: 'map',     title: 'Show the match',          text: 'One real run of the quiz:',
          list: [['Squirrel Hill South', '76% fit'], ['Squirrel Hill North', '75% fit'], ['Friendship', '74% fit'], ['Regent Square', '73% fit']] }
      ],
      after: {
        image: 'static/files/livepgh-matches.webp', width: 1400, height: 788,
        alt:   'LivePGH quiz results: a map of Pittsburgh beside a ranked list of neighborhoods',
        title: 'What I decided',
        text:  [`Give people three ways in: match from the city they live in now, take the quiz, or just browse. Forcing everyone through one funnel loses the ones who only want to look around.`,
                `It's finished and handed off, and not public yet.`],
        buttons: [{ label: 'Read the case study', url: 'projects/livepgh/' }]
      }
    },
    /* Bake-offs: written Dec 18 2026 from the teams' final slide decks, the Bake-off 1 video, its
       transcript and code (Team15_Bakeoff1.zip) and the class's Bake-off 1 results slide. Every number is from
       those. TODO(Daniel): read it out loud and change anything that doesn't sound like you, and
       check the teammates' names are how they'd want them. */
    {
      id: 'bakeoffs', kind: 'bakeoff', icon: 'lab', frame: 'blue', wall: 'white',
      title: 'Bake-offs',
      lead:  'Three design sprints in 05-391, Designing Human Centered Software. Each of us built a prototype, we tested them on people, and then we built the final design from what worked.',
      meta:  'Teams of three. Fall 2026.',
      tech:  ['Processing (Java)', 'prototyping', 'usability testing'],
      play: {
        title: 'Try Bake-off 1',
        text:  'The job: click the teal box as fast as you can, 16 times. This is our final design, rebuilt for this page. It was the fastest in the class.',
        how:   'Point and press any key to click, the way our design worked. A mouse click or a tap counts too. The white outline shows which box you will hit, and the orange box is the one after.',
        trials: 16, // each box once (the class ran each box twice)
        head:  ['Who', 'Seconds per click'],
        // from the class's Bake-off 1 results slide: 1st place, 19 testers
        compare: [['Our team at the class bake-off, 19 testers', '0.560']],
        // what a phone or tablet shows instead (no mouse, no keys)
        touch: {
          how:   'Tap the teal box. A tap anywhere counts as the nearest box, and the orange box is the one after.',
          note:  'We built this for a mouse and keyboard, so a phone plays it differently. On a computer, a red line leads from your cursor to the target, an outline shows the box you are about to hit, and any key clicks. Here it is on a laptop, from our team video.',
          board: 'On a phone, tap to click',
          you:   'You, tapping',
          apart: 'Tapping is a different task from the class runs, so the times are not a fair match.',
          clip:  'static/files/bakeoff1-clip.mp4', poster: 'static/files/bakeoff1-clip.webp',
          alt:   'Our final design on a laptop: a red line runs from the cursor to the teal target, and each key press jumps to the next one.'
        }
      },
      rounds: [
        // each card: the final design's number, what it measures, one line of context
        { title: 'Bake-off 1', job: 'Click the highlighted box, fast', team: 'with Sophia and Jamari',
          big: '0.560', unit: 'seconds per click', note: '1st in the class' },
        { title: 'Bake-off 2', job: 'Move, turn and resize a square', team: 'with Sara and Yulissa',
          big: '7.21', unit: 'seconds per target', note: 'Starter code: 21.62' },
        { title: 'Bake-off 3', job: 'Type on a one-inch smartwatch', team: 'with Johnson and Sanjit',
          big: '14.51', unit: 'words per minute', note: 'Starter code: 2.95' }
      ],
      after: {
        title: 'What I did',
        text: [`In Bake-off 1, my prototype built our snapping idea: a press anywhere counts as the nearest box. It also clicked with a key and outlined the box a press would hit, and all three made it into the final design. To decide what else stayed, we removed the feature testers found least helpful and timed them again. That was the next-target highlight, which some mistook for the target. Rather than cut it, we turned it orange and added instructions. The final design took 1st in the class.`,
               `In Bake-off 2 and Bake-off 3, we built on the prototype that tested best, a teammate's both times, and refined it together, with most of the designing mine. Bake-off 2 got corner handles instead of a center scale box, handles that hide while you turn or resize, and a center mark that turns with the square, so lining up the marks also checks the angle. Bake-off 3 got swipe typing, word guesses, a magnified letter under your finger and one-tap word delete.`]
      }
    },
    /* AllTrails: moved up from the notebook (Dec 18 2026). The rows in the demo are the
       team's real sample data from csv files phase 2; the new closure is the only made-up row,
       and the query was run on PostgreSQL 16 against initialize.sql. */
    {
      id: 'alltrails', kind: 'closure', icon: 'ranger', wall: 'yellow', street: true,
      title: 'AllTrails',
      lead:  'A PostgreSQL database for AllTrails that Geo Li and I designed for 67-262, built around one feature we added: telling hikers when a trail they saved closes.',
      meta:  'Co-designer with Geo Li, 67-262 Database Design and Development. Fall 2026.',
      tech:  ['PostgreSQL', 'SQL', 'normalization (BCNF)', 'Python'],
      demo: {
        title: 'Try it: close a trail',
        text:  'You are the trail manager. Close a trail, and see which hikers hear about it. The trails, hikers and lists are our sample data.',
        publish: 'Publish closure',
        reset:  'Start over',
        reason: ['Trail closed', 'Closed while crews repair the trail.'], // title and message of the new alert
        // From the team's sample data (csv files, phase 2). Granite Peak has no organization, so no manager can close it.
        trails: [
          { id: 2, name: 'Ridge View',    org: 'Cascade Trails Alliance', manager: [1, 'Dana Whitfield'] },
          { id: 5, name: 'Cedar Falls',   org: 'Oregon Forest Trust',     manager: [3, 'Priya Raman'] },
          { id: 4, name: 'Lakeside Path', org: 'Oregon Forest Trust',     manager: [3, 'Priya Raman'] },
          { id: 1, name: 'Pine Loop',     org: 'Cascade Trails Alliance', manager: [1, 'Dana Whitfield'], closed: 'Closed for the season until April 30' }
        ],
        hikers: [[1, 'Alex Chen'], [2, 'Jordan Smith'], [3, 'Sam Patel'], [4, 'Taylor Kim']],
        // [list_id, name, hiker_id, the trail_ids on it]
        lists: [[1, 'Weekend Hikes', 1, [1, 5]], [2, 'Waterfalls', 1, [4, 5]], [3, 'Bucket List', 2, [1, 2]], [4, 'Easy Walks', 3, [4]], [5, 'Fall Colors', 4, [2, 5]]],
        nextAlert: 6, nextNote: 11 // the sample data has alerts 1 to 5 and notifications 1 to 10
      },
      after: {
        title: 'What we decided',
        text: [`Each notification used to store the time it was created. But every hiker's notification for a closure is created the moment the closure is published, so that time already belonged to the closure. We took it off the notification. Normalizing to BCNF is what caught it.`]
      },
      buttons: [{ label: 'Read the case study', url: 'projects/alltrails/' }]
    },
    /* Study Lab: drafted overnight (Dec 16 2026) from what you've said about it and
       from the repo. TODO(Daniel): read the lead and text out loud; change any
       phrase that doesn't sound like you. */
    {
      id: 'study-lab', kind: 'framed', icon: 'library', frame: 'yellow', wall: 'yellow', street: true,
      title: 'Study Lab',
      lead:  'A Claude skill that turns my course materials into an interactive study page for a quiz.',
      meta:  'Designer and builder. Fall 2026 to now.',
      tech:  ['Claude skills', 'JavaScript', 'Python', 'Playwright'],
      text:  [`Before a page reaches me, a checker clicks through every step on a phone and a laptop, in light and dark mode, and fails it on a wrong answer key or a question that gives itself away.`,
              `After a semester of using it, I found it worked as practice after I understood the material, not as the first thing I read. So version 2.0 puts the explanation beside the questions.`],
      image: 'static/files/study-lab.webp', width: 1500, height: 900,
      alt:   'A Study Lab practice question on a laptop, with the reading for the topic open beside it',
      buttons: [
        { label: 'Try the example lab', url: 'static/demo/study-lab/', look: 'yellow' },
        { label: 'Read the case study', url: 'projects/study-lab/', look: 'outline' },
        { label: 'Read the code',       url: 'https://github.com/danielm-ho/study-lab', look: 'outline' }
      ]
    },
    {
      id: 'zab', kind: 'editor', icon: 'barbershop', frame: 'blue', wall: 'white',
      title: 'Zab Hair Studio',
      lead:  'A website for a Newtown Square barber, who is still my client.',
      text:  [`I built it around one file so he can edit it himself. He changes a line, and the page changes. Anything he leaves blank disappears. Try it.`],
      buttons: [
        { label: 'Visit the live site', url: 'https://danielm-ho.github.io/Zab-Barber/' },
        { label: 'Read the case study', url: 'projects/zab-hair-studio/', look: 'outline' },
        { label: 'Read the code',       url: 'https://github.com/danielm-ho/Zab-Barber', look: 'outline' }
      ]
    },
    {
      id: 'swe', kind: 'game',
      title: 'SWE Life',
      lead:  'A 1,300-line Python game about a software engineer climbing the corporate ladder. My 15-112 final, graded 99 out of 100.',
      note:  'The messier you are, the harder the climb. Move a slider and these lines of my code change how the game plays.',
      buttons: [
        { label: 'Play the whole game', url: 'https://academy.cs.cmu.edu/sharing/oldLaceFish369828', look: 'yellow' },
        { label: 'Read the case study', url: 'projects/swe-life/', look: 'outline' },
        { label: 'Read the code',       url: 'https://github.com/danielm-ho/SWE-Life', look: 'outline' }
      ]
    },
    {
      id: 'coursework', kind: 'shelf', icon: 'museum', wall: 'white', street: true,
      title: 'In class',
      items: [
        { title: 'MonoMuse', text: `A museum site I redesigned, with the SQL to check whether browsing more led to buying. It didn't.`,
          button: { label: 'See the redesign', url: 'projects/monomuse/' } },
        { title: 'Who survived the Titanic?', text: 'For 36-202, I predicted it four ways in R and compared them.',
          button: { label: 'See the analysis', url: 'projects/titanic-classifier/' } }
      ]
    }
  ],

  // ── WHY I DO THIS ────────────────────────────────────────────────────
  why: {
    title: 'Why I do this',
    lead:  'At Pamoza International in Malawi I built a simple Google Drive organization flow, and I wished I could have done much more.',
    text:  ['That work showed me how much good accessible tools could do, and how limited my technical skills still were. It is why I chose Information Systems.']
  },

  // ── EXPERIENCE, newest first ─────────────────────────────────────────
  experience: [
    { role: 'Scholar, Charpie Leadership Institute',         when: 'August 2026 to now',         text: 'A two-semester civic leadership cohort at Carnegie Mellon, with a funded project.' },
    { role: 'Freelance Web Developer, Zab Hair Studio',      when: 'June 2026 to now',           text: `Designed and built the studio's site after interviewing the owner.` },
    { role: 'Undergraduate Research Assistant',              when: 'June to December 2026',      text: 'CMU Security Economics. An agent-based simulation of cybercriminal team formation.' },
    { role: 'Product Manager Intern, Pittsburgh Tomorrow',   when: 'June to August 2026',        text: 'Built LivePGH.' },
    { role: 'Project Team Member, Design for America',       when: 'September 2025 to May 2026', text: `Made critique cards, an art yearbook template and a new mailing system to get more students to MCG Youth's afterschool arts programs.` },
    { role: 'Literacy Instructor, AmeriCorps LitCorps',      when: 'Summers 2024 and 2025',      text: 'Taught 20 elementary and middle school students one on one. They grew 13% on average.' },
    { role: 'Founding Managing Director, Firm Foundation Fund', when: '2023 to 2025',            text: `Started my school's first student-run investment fund: $7,500 in assets, a 12% trailing-twelve-month return.` },
    { role: 'Media Operations Intern, Pamoza International', when: '2023 to 2024',               text: 'Trained 15+ staff on video software and equipment in Malawi.' }
  ],
  facts: [
    ['Languages', 'Python, MongoDB, SQL, Java, R, HTML and CSS'],
    ['Tools',     'Git, Leaflet.js, Figma, RStudio, Excel, Claude Code'],
    ['Honors',    '4.0 GPA, Chadd S.J. Ciccarelli Student Award, Charpie Scholar, National Merit Finalist, Presidential Service Award (Gold)']
  ],

  // ── OFF THE CLOCK: the three colored panels ──────────────────────────
  // photos are cutouts, with the background already removed.
  panels: [
    {
      color: 'yellow', title: 'Ottoman Empire',
      text:  'The band I founded at Carnegie Mellon. We were one of two acts selected for Rose Ball, and our Instagram has passed a million views.',
      buttons: [{ label: 'Watch on Instagram', url: 'https://instagram.com/ottomanempire502' }],
      photos:  [{ src: 'static/art/cut-stage.webp', w: 950, h: 1250, alt: 'Daniel in a suit, looking down at his guitar', egg: 'guitar' }]
    },
    {
      color: 'blue', title: '61 tracks',
      text:  `That's how many are in my latest cover. I arrange, record, mix and master them myself, and I sing and play guitar, piano, percussion, saxophone, viola and oboe.`,
      buttons: [
        { label: 'Watch the cover', url: 'https://drive.google.com/file/d/1Yu2p1ySjo1PeLFIz-QaUUhyA9fAjCsME/view', look: 'yellow',
          video: 'https://drive.google.com/file/d/1Yu2p1ySjo1PeLFIz-QaUUhyA9fAjCsME/preview' },
        { label: 'More covers', url: 'https://drive.google.com/drive/folders/12GREpGJfUg_63VZoJOTi0-QHIM-7El9G?usp=sharing', look: 'outline' }
      ],
      photos: [{ src: 'static/art/cut-guitar.webp', w: 1244, h: 1150, alt: 'Daniel laughing and playing an acoustic guitar', egg: 'guitar' }]
    },
    {
      color: 'red', title: 'Off the clock',
      text:  'Flag football, tennis, pickleball, fantasy football and creative writing.',
      photos: [
        { src: 'static/art/cut-flag1.webp', w: 658, h: 1250, alt: 'Daniel mid-yell with a football under his arm', egg: 'run' },
        { src: 'static/art/cut-flag2.webp', w: 578, h: 1000, alt: 'Daniel running with the ball', egg: 'run' }
      ]
    }
  ],

  // ── THE END ──────────────────────────────────────────────────────────
  contact: { title: `Won't you write?`, button: 'Email me' }
};


/* ══════════════════════════════════════════
   PROJECTS: the case study pages

   Each entry is one page at projects/<its name>/.
   Every field is optional except title, sub, year, role, summary and stack.

     challenge, approach, decision, result   the written part
     labels       rename a heading: { challenge: 'The assignment' }
     pipeline     { label, steps: [{ t, d }] }, a short numbered flow
     resultStat   { value, label }, one big number
     links        buttons under the title
     media.main   embedImage(...), embedYouTube(...) or embedIframe(...)
     media.secondary + media.captions   more pictures, in the same order
     media.live   { url, label }, a button that loads the real site in the frame
     media.callouts   [{ x, y, text }], numbered pins on the main picture
══════════════════════════════════════════ */

/* Helpers for the case studies below: a YouTube video, an image, or anything else in a frame. */
function embedYouTube(videoId, title) {
  return { kind: 'youtube', videoId, title, poster: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` };
}
function embedImage(src, alt) {
  return { kind: 'image', src, alt };
}
function embedIframe(src, title, ratio = '16x9', opts = {}) {
  return { kind: 'iframe', src, title, ratio, poster: opts.poster, label: opts.label };
}

const PROJECTS = {

  /* ────────────────────────────────────────────────────────────────────
     LivePGH

     STATUS (Nov 2026)
     Confirmed by you: the build is finished and handed off, not public yet.
     Still drafted from the Pittsburgh Tomorrow entry in your resume
     and not checked by you line by line: challenge, approach, result.

     decision   → yours (you confirmed it Nov 2026). It appears once, on this
                  page only.
                  TODO(Daniel): add one sentence on what leaving these out
                  cost you, or replace it with a decision you think is
                  stronger.
     links      → no public URL yet. Add { label: 'Live site', url: '...' }
                  the day it launches.
  ──────────────────────────────────────────────────────────────────── */
  'livepgh': {
    title:    'LivePGH',
    sub:      'Neighborhood Matching for Pittsburgh Residents',
    year:     '2026',
    role:     'Product Manager Intern, Pittsburgh Tomorrow',
    stack:    ['JavaScript', 'Leaflet.js', 'Data Pipeline Design', 'Civic Data', 'Product Management'],
    // the system in four steps. Each one restates the Approach copy.
    pipeline: {
      label: 'How it works',
      steps: [
        { t: 'Six civic data sources',   d: 'Cost, walkability, schools and transit, each published in a different format.' },
        { t: 'Fetch, normalize, cache',  d: 'One pipeline makes them comparable.' },
        { t: 'Scoring algorithm',        d: 'Ranks all 156 places against what a person wants.' },
        { t: 'Quiz, map, comparison',    d: 'Six questions in, ranked neighborhoods out.' }
      ]
    },
    summary:  `An interactive neighborhood-matching map for Pittsburgh, built at Pittsburgh
               Tomorrow on top of six normalized civic data sources.`,
    challenge: `Choosing where to live in a city you don't already know means reconciling
several incompatible public datasets (cost, walkability, schools, transit) that are
published in different formats, on different schedules, at different geographic granularities.
To sort through this data, prospective residents need an intuitive, interactive tool that can act as a "first step" in their decision-making process.`,
    approach: `I engineered a data pipeline that fetches, normalizes and caches six civic data
sources into a Pittsburgh neighborhood ranking/scoring algorithm, then used these results to build an interactive
Leaflet map, a six-question matching quiz with a scoring algorithm behind it, and a comparison
tool that puts neighborhoods side by side on cost, walkability, schools and transit access.
The front door gives users three ways in: match from the city they live in now, take the fit
quiz, or just browse all 156 places. People arrive at this decision at very different stages,
and forcing everyone through the same funnel loses the ones who only want to look around.
Every price and rent is labeled an <em>informed estimate</em>.`,
    decision: `I decided LivePGH would publish no neighborhood "safety score" and use no
demographic identity as a matching input. Steering people by demographics would be
discriminatory, so it matches on how you want to live.`,
    // TODO(Daniel): other decisions worth a sentence each, if you want more
    //   than one: why cache rather than fetch live; why six sources and not
    //   more; why a quiz instead of filters; how you picked the scoring weights.
    result: `Over a summer internship I delivered the pipeline, the matching quiz, the
comparison tool and the neighborhood pages: 156 places in all, covering every City of
Pittsburgh neighborhood plus 67 Allegheny County suburbs, each with cost, commute, walkability
and lifestyle detail. I ran a 30-item QA audit before the handoff. The build is finished and
handed off. It has not launched publicly yet,
so the screenshots on this page are from the handed-off build.`,
    resultStat: { value: '156', label: 'Neighborhoods & suburbs covered' },
    media: {
      frame: 'browser',
      main: embedImage('./static/files/livepgh-home.jpg',
                       'LivePGH landing page: three ways to start finding a neighborhood'),
      callouts: [
        { x: 17.5, y: 67, text: `Three ways in: match from the city you live in now, take the fit quiz, or browse every neighborhood.` },
        { x: 17.5, y: 95, text: `The note on the numbers: every price and rent is an informed estimate for planning, not an authoritative figure.` }
      ],
      secondary: [
        './static/files/livepgh-matches.jpg',
        './static/files/livepgh-neighborhood.webp',
        './static/files/livepgh-relocate.jpg',
        './static/files/livepgh-browse.jpg'
      ],
      captions: [
        'Quiz results: ranked matches with fit scores, drawn on the Leaflet map',
        'Neighborhood page: cost, commute, transit and terrain, every figure labeled an estimate',
        'Match from where you live now: three curated Pittsburgh neighborhoods and an honest cost comparison',
        'Browse: all 156 city neighborhoods and Allegheny County suburbs, filterable and sortable'
      ]
    },
    links: [] // ← handed off, not public yet; add { label: 'Live site', url: '...' } at launch
  },

  /* ────────────────────────────────────────────────────────────────────
     Study Lab

     STATUS (Dec 16 2026): drafted overnight, not checked by you.
     Every fact comes from you (your study notes and the fall review doc,
     "Study Lab: what the fall semester showed") or from the repo.
     TODO(Daniel): read it for your voice. The 18 of 18 is from your mock
     final; make sure you're OK putting it on the site. The 2.0 work is on
     the study-lab branch v2-read-and-practice until you merge it.
  ──────────────────────────────────────────────────────────────────── */
  'study-lab': {
    title:    'Study Lab',
    sub:      'A Claude skill that builds interactive study pages',
    labels:   { challenge: 'The problem' },
    year:     '2026',
    role:     'Designer and builder',
    stack:    ['Claude skills', 'JavaScript', 'Python', 'Playwright', 'Prompt design'],
    pipeline: {
      label: 'How a lab gets made',
      steps: [
        { t: 'Gather',  d: 'The slides, the homework and the quiz format.' },
        { t: 'Map',     d: 'Every idea the quiz can test, tied to a course item.' },
        { t: 'Build',   d: 'Content written into one tested page engine.' },
        { t: 'Check',   d: 'Every step clicked through on four screen setups.' },
        { t: 'Audit',   d: 'The answer key checked line by line against the course.' }
      ]
    },
    summary:  `A Claude skill that turns my course materials into an interactive study page for
               a quiz, with a checker that clicks through every page before I see it.`,
    /* TODO(Daniel): reworded Dec 17; the old line claimed weekly quizzes in four courses and
       "hours" per page, which I couldn't back up. Add a real number here if you have one. */
    challenge: `Fall 2026 brought a steady run of quizzes in databases, data structures and
diplomacy. Interactive study pages built from my own course materials helped me most, but each
one started from scratch, and generic study guides drifted into things my quizzes never asked.`,
    approach: `Study Lab is a Claude skill: written instructions plus a tested page engine. It
gathers the slides, the homework and the quiz format, ties every question to a course item, and
writes the content into one self-contained HTML page with short lessons, practice with explained
feedback and a graded quiz. A quick check at the top of each level lets me skip what I already
know. Before a page reaches me, a checker written in Python with Playwright clicks through every
step at phone and laptop size, in light and dark mode. It fails the page on a wrong verdict,
unreadable text, a right answer that gives itself away by always being the longest option, or a
question that depends on another screen, and it exports the answer key so every answer can be
checked against the course.`,
    decision: `At the end of the semester I reviewed all fourteen units I had studied with labs
or reference sheets. The labs helped when I already had a foundation and failed when they were the
first thing I saw: before one exam, a 24-page reference sheet taught me more in a night than three
labs had. Instead of building a second tool for reading, version 2.0 puts the explanation and the
practice on one page, so the full picture is one tap away from every question.`,
    result: `It's public on GitHub under the MIT license, with a release anyone can upload to Claude.
The clearest win was MongoDB: it went from my biggest gap to 18 out of 18 on my mock final, after a
lab built on top of my own homework.`,
    resultStat: { value: '18/18', label: 'MongoDB on my mock final' },
    media: {
      frame: 'browser',
      live:  { url: 'static/demo/study-lab/', label: 'Try the example lab here' },
      main:  embedImage('./static/files/study-lab.webp',
                        'A Study Lab practice question on a laptop: pick where a foreign key goes, with the topic\'s reading open beside it'),
      secondary: [
        { src: './static/files/study-lab-phone.webp', frame: 'phone' },
        './static/files/study-lab-write.webp',
        './static/files/study-lab-plan.webp'
      ],
      captions: [
        'A step-through on a phone: one change per press, and a prediction before each change that decides the answer',
        'Write it on paper, then grade yourself: the model answer, a checklist, and my own usual mistakes',
        'Every lab opens on a plan: what to do, in what order, for how long'
      ]
    },
    links: [
      { label: 'Source on GitHub', url: 'https://github.com/danielm-ho/study-lab' },
      { label: 'Download the skill', url: 'https://github.com/danielm-ho/study-lab/releases' }
    ]
  },

  /* ────────────────────────────────────────────────────────────────────
     AllTrails (67-262 team project, with Geo Li)

     STATUS (Dec 16 2026): drafted overnight from your Phase 1 and Phase 2
     reports and SQL. Not checked by you.
     TODO(Daniel): (1) say which parts were yours and which were Geo's, or
     keep the "we"; (2) if Phase 3 changed the model, update the numbers;
     (3) add the grade if you want it here.
  ──────────────────────────────────────────────────────────────────── */
  'alltrails': {
    title:    'AllTrails Closure Alerts',
    sub:      'A database design for 67-262, with Geo Li',
    labels:   { challenge: 'The assignment' },
    year:     '2026',
    role:     'Co-designer',
    stack:    ['PostgreSQL', 'SQL', 'Python (psycopg2)', 'Conceptual and relational modeling', 'Normalization (BCNF)', 'Redgate Data Modeler'],
    summary:  `A PostgreSQL database for AllTrails that Geo Li and I designed for 67-262, built
               around one feature we added: telling hikers when a trail they saved closes.`,
    challenge: `In 67-262 (Database Design and Development), each team modeled a real app's
database in phases: user stories, a conceptual model, a relational model normalized to BCNF, and
a working PostgreSQL schema with programs that act out the stories. We picked AllTrails because we
both use it to pick hikes, read reviews and record our routes.`,
    approach: `We wrote ten user stories for three kinds of users: hikers, land managers at park
agencies, and AllTrails analysts. Ratings, closure status and outing length are calculated from
reviews, alerts and activity times instead of stored, so they can't fall out of date. The schema
enforces the rules itself: stars from 1 to 5, an outing that ends after it starts, a closure that
ends after it begins, and unique emails and usernames. After TA feedback we split one shared User
table into separate Hiker and LandManager tables, each with its own key.`,
    decision: `We added a feature we couldn't find in AllTrails' public documentation: when a land
manager posts a closure on a trail, every hiker who saved that trail gets one notification, even if
it's in several of their lists. Normalizing that table turned up a problem. Every notification for
an alert is created at the same moment, so its creation time depended on the alert alone, not on
the notification. We moved it into the alert, where it was the same as the publish time, and every
table ended up in BCNF.`,
    result: `The final model has twelve tables, all in BCNF. For the first user story, a Python
program shows the tables before and after a hiker writes a review: Pine Loop goes from 2 reviews
averaging 3.00 to 3 averaging 3.67, and the database rejects a 6-star review.`,
    resultStat: { value: '12', label: 'Tables, all in BCNF' },
    media: {
      main: embedImage('./static/files/alltrails-schema.webp',
                       'The AllTrails relational model: twelve tables in four groups, with ClosureNotifications in red'),
      callouts: [
        { x: 95.5, y: 44, text: `ClosureNotifications: one row per hiker per alert. Its creation time moved into ClosureAlerts during normalization.` }
      ]
    },
    links: []
  },

  'zab-hair-studio': {
    title:    'Zab Hair Studio',
    sub:      'Freelance Client Website',
    year:     '2026',
    role:     'Freelance Web Developer',
    stack:    ['HTML', 'CSS', 'JavaScript', 'Content Architecture', 'Client Discovery'],
    summary: `A small business website built from scratch for a Newtown Square hair studio,
              designed so the owner can maintain it without touching markup.`,
    challenge: `A Newtown Square hair studio needed a website built from the ground up, with
no existing technical requirements.`,
    approach: `I interviewed the client to turn his brand and business preferences into concrete
technical requirements, then designed and built the site from scratch. That includes video
embeds that render YouTube, Instagram or TikTok from a single pasted link.`,
    /* decision: built from your own sentence (Nov 2026): "I built a custom
       content.js page so he could edit it himself." The second sentence is
       from your Services caption.
       TODO(Daniel): what did this cost you, or what did you choose it over?
       One sentence turns this from a feature into a trade-off. */
    decision: `I built the site around a custom content.js file so the owner could edit it
himself. Every card, price and photo is read from that one file, so he can change an offering
without touching markup.`,
    result: `Delivered a working, maintainable site the client can update independently. I continue
to work with the studio as an ongoing freelance client.`,
    /* Screenshots from the live site (Aug 2026). The phone view is cropped
       to the phone's own width and shown in a phone frame. */
    media: {
      frame: 'browser',
      // live: lets a visitor load the real site inside the frame and use it.
      live: { url: 'https://danielm-ho.github.io/Zab-Barber/', label: 'Use the live site here' },
      main: embedImage('./static/files/zab-hero.jpg',
                       `Zab Hair Studio homepage: 'Sharp Every Time' headline, booking call-to-action, and a stat bar reading 7 years cutting and 15,000+ clients`),
      secondary: [
        './static/files/zab-cuts.jpg',
        './static/files/zab-menu.jpg',
        { src: './static/files/zab-mobile-phone.webp', frame: 'phone' },
        './static/files/zab-media.jpg'
      ],
      captions: [
        'The work: a gallery of cuts shot in the shop, captioned by service so a visitor can point at the one they want',
        'Services: every card, price and photo is read from the shared content file, so the shop can change an offering without touching markup',
        'Mobile: where nearly all barbershop traffic actually arrives, with book, call and directions pinned to the bottom of the screen',
        'Media: platform-detecting embeds that render YouTube, Instagram or TikTok from a single pasted link'
      ]
    },
    links: [
      { label: 'View Live Site', url: 'https://danielm-ho.github.io/Zab-Barber/' },
      { label: 'Source on GitHub', url: 'https://github.com/danielm-ho/Zab-Barber' }
    ]
  },

  'monomuse': {
    title:    'MonoMuse',
    sub:      'Museum Website Redesign & Funnel Analysis',
    labels:   { challenge: 'The brief' },
    year:     '2026',
    role:     'Designer & Analyst',
    stack:    ['SQL', 'Funnel Analysis', 'Figma', 'Usability Evaluation', 'Information Architecture'],
    summary: `A CMU coursework project pairing a four-page museum website redesign with a SQL
              funnel analysis, a usability memo, and a design summary.`,
    // NOT VERIFIED (Nov 2026): this copy was drafted from the two screenshots
    //   and a one-line description, and you haven't checked it.
    // TODO(Daniel): confirm the course, what the funnel analysis concluded and
    //   what the usability memo recommended, then add decision: (what you
    //   changed and why).
    challenge: `MonoMuse, a fictional contemporary museum of art and technology, needed a
website that moves visitors from learning about the museum to buying tickets.`,
    approach: `I designed four pages (Home, Explore, Exhibitions, and Buy Tickets) with a
consistent navigation bar and a ticket call-to-action on every page. I then wrote SQL queries
joining page-visit and page tables to compare how many pages sessions visited overall against
sessions that reached the ticket overview and checkout pages.`,
    result: `Findings were written up in a usability memo and a design summary alongside the
query results. Sessions that reached checkout visited about the same number of pages as all
sessions (roughly 10), suggesting page count alone doesn't predict conversion.`,
    media: {
      main: embedImage('./static/files/monomuse-2.webp',
                       'MonoMuse wireframes: Home, Explore, Exhibitions, and Buy Tickets pages'),
      secondary: ['./static/files/monomuse-1.webp'],
      captions:  ['SQL funnel query comparing average pages visited across all sessions, sessions reaching the ticket overview, and sessions reaching checkout']
    },
    links: []
  },

  'swe-life': {
    title:    'SWE Life',
    sub:      'CMU 15-112 Final Project',
    labels:   { challenge: 'The project', approach: 'What I built' },
    year:     '2026',
    role:     'Solo Developer',
    stack:    ['Python', 'CMU Graphics Library', 'Game Design', 'Object-Oriented Programming'],
    summary: `A 1,300-line Python minigame collection with a progression system, an in-game
              shop and two original minigames, built solo for CMU 15-112.`,
    /* decision: NOT from an interview. It is read out of your own README in
       the SWE-Life repo (the debuffs and "impossible at first") and out of
       swe-life.py (FallingItem and BarberShop are commented as used by both a
       minigame and the climb). Check it says what you meant.
       TODO(Daniel): add what you cut, or what went wrong, in your own words. */
    decision: `I made the three minigames feed the final climb instead of standing alone. Low
hygiene puts a stink cloud over the screen, excess hair weighs down your jump, and a messy
room makes the map harder and you slower, so the climb is impossible until you have played
the others. In the code, the falling items and barbershops from the minigames are the same
classes the climb reuses.`,
    challenge: `A minigame collection built as the final project for CMU 15-112 (Fundamentals
of Programming and Computer Science). The game follows a Software Engineer attempting to climb
the corporate ladder by improving hygiene, grooming, and room cleanliness stats through a
series of minigames.`,
    approach: `The project grew into a complex, 1300-line system featuring a progression
system, an in-game shop with persistent upgrades, cross-stat debuffs, a slingshot minigame,
and a vertically scrolling platformer. Built entirely in Python with the cmu_graphics library.`,
    result: `This project received a 99/100 grade and is listed in the project gallery on
CMU's Spring '26 15-112 course website.`,
    resultStat: { value: '99/100', label: 'Final grade' },
    media: {
      main: embedYouTube('i-ZC2HGeB9w', 'SWE Life demo'),
      secondary: ['./static/files/swe-life-1.webp', './static/files/swe-life-2.webp'],
      captions:  ['Sample of code', '"THE CLIMB" vertically scrolling platformer minigame']
    },
    links: [
      { label: 'Play Project', url: 'https://academy.cs.cmu.edu/sharing/oldLaceFish369828' },
      { label: 'Listed in the 15-112 Spring 2026 gallery', url: 'https://www.cs.cmu.edu/~112-s26/gallery.html' },
      { label: 'Source on GitHub', url: 'https://github.com/danielm-ho/SWE-Life' }
    ]
  },

  'titanic-classifier': {
    title:    'Titanic Survival Classifier',
    sub:      'Binary Classification Analysis',
    labels:   { challenge: 'The assignment' },
    year:     '2026',
    role:     'Data Analyst',
    stack:    ['R', 'RMarkdown', 'LDA', 'QDA', 'Logistic Regression', 'Classification Trees', 'ggplot2'],
    summary: `A four-way comparison of classification methods on the Titanic dataset, written
              up as a full RMarkdown report for CMU 36-202.`,
    // TODO(Daniel) decision: your own copy says you evaluated on "accuracy,
    //   precision AND interpretability", which is a trade-off. Which model did
    //   you land on, and what did you give up to pick it? The result block
    //   below also says nothing about what you found.
    challenge: `A binary classification analysis on the Titanic dataset for CMU 36-202:
Methods for Statistics and Data Science.`,
    approach: `Applied and compared four classification methods: Linear Discriminant
Analysis (LDA), Quadratic Discriminant Analysis (QDA), logistic regression, and
classification trees. Each was evaluated on accuracy, precision, and interpretability.`,
    result: `Findings were communicated in a full RMarkdown report with clear visualizations
and a structured comparison of model performance across key metrics.`,
    media: {
      main: embedImage('./static/files/titanic-main.webp',
                       'RStudio showing the classification tree fitted to the Titanic data, with splits on gender, passenger class, fare and port of embarkation')
    },
    links: [{ label: 'Full Analysis', url: 'https://drive.google.com/file/d/1Oqy27mSg0_LD5_mos973FJ4k9BlSCbNZ/view?usp=sharing' }]
  },

  'dan_the.musicman': {
    stop: 'music',   // which stop on the trolley line this page belongs to
    title:    'Music Portfolio',
    sub:      'Ottoman Empire and solo covers',
    labels:   { approach: 'What I do', result: 'Reach' },
    year:     '2024 to now',
    role:     'Producer, Arranger & Performing Musician',
    stack:    ['Arranging', 'Recording', 'Mixing & Mastering', 'Ensemble Performance'],
    summary: `Solo covers I arrange, record, mix and master myself, the most recent with 61
              tracks, and a student band I founded that has performed at CMU's Rose Ball.`,
    // TODO(Daniel) decision: optional here, but there is one worth telling.
    //   What did you decide about how the band works?
    approach: `I founded Ottoman Empire, a student band at CMU that has performed at multiple
campus events, including CMU's Rose Ball as one of two selected acts. I coordinate rehearsals,
arrangements, and live execution across the group. Separately, I arrange, record, mix, and
master multi-instrument music covers independently. My most recent cover comprised 61
individual tracks. Across these projects, I have sung and played guitar, piano, percussion,
saxophone, viola, and oboe.`,
    result: `The band's content has accumulated over 1,000,000 Instagram views and 125,000
likes.`,
    resultStat: { value: '1M+', label: 'Instagram views' },
    media: {
      main: embedIframe('https://drive.google.com/file/d/1Yu2p1ySjo1PeLFIz-QaUUhyA9fAjCsME/preview', 'Crooked the Road, a cover with 61 tracks', 'square',
                        { poster: './static/files/music-reel-poster.webp', label: 'Watch the cover' }),
      secondary: ['./static/files/music-1.webp', './static/files/music-2.webp'],
      captions:  ['Recording and production setup', 'Ottoman Empire performing at Rose Ball']
    },
    links: [
      { label: 'Ottoman Empire on Instagram', url: 'https://instagram.com/ottomanempire502' },
      { label: 'Selected Music Content',      url: 'https://drive.google.com/drive/folders/12GREpGJfUg_63VZoJOTi0-QHIM-7El9G?usp=sharing' }
    ]
  }

};

// Everything the page says lives here. Cards are built from this file,
// so changing a link or a project means editing one line in one place.

export const site = {
  domain: 'leonwong.xyz',

  quote: {
    text: 'Men must live and create. Live to the point of tears.',
    author: 'Albert Camus',
    source: 'https://journal.lok.computer/#32039318',
  },

  about: [
    "hi, i'm lok (or leon). i love wandering around the web and tinkering with things, digital or physical.",
    "along the way i've left bits of myself everywhere: posts, songs, movies, half-formed thoughts. i keep some of it here. feel free to poke around.",
  ],

  projects: [
    {
      id: 'exst',
      title: 'ex.st',
      description: 'My posts, songs, movies and half-formed thoughts from around the web, on one timeline.',
      url: 'https://ex.st',
      repo: 'https://github.com/l3ony2k/exst',
      image: 'images/projects/exst.png',
    },
    {
      id: 'lok-computer',
      title: 'lok.computer',
      description: 'A mini desktop with modular apps: an are.na browser, weather and more.',
      url: 'https://lok.computer',
      repo: 'https://github.com/l3ony2k/lok.computer',
      image: 'images/projects/lok-computer.png',
    },
    {
      id: 'blocks-canvas',
      title: 'are.na blocks canvas',
      description: 'Explore are.na blocks spatially, on an open canvas.',
      url: 'https://abc.lok.computer',
      repo: 'https://github.com/l3ony2k/are.na-blocks-canvas',
      image: 'images/projects/blocks-canvas.png',
    },
    {
      id: 'blocks-new-tab',
      title: 'are.na blocks new tab',
      description: 'Replaces the new tab page with blocks from your channels.',
      url: 'https://abnt.lok.computer',
      repo: 'https://github.com/l3ony2k/are.na-blocks-new-tab',
      image: 'images/projects/blocks-new-tab.png',
    },
    {
      id: 'blocks-feed',
      title: 'are.na blocks feed',
      description: 'A thoughts feed built from one are.na channel.',
      url: 'https://journal.lok.computer',
      repo: 'https://github.com/l3ony2k/are.na-blocks-feed',
      image: 'images/projects/blocks-feed.png',
    },
  ],

  elsewhere: [
    {
      handle: '@lok',
      links: [
        { text: 'are.na', url: 'https://are.na/lok' },
        { text: 'fediverse', url: 'https://rex.cat/@lok' },
        { text: 'bsky', url: 'https://lok.on.computer' },
        { text: 'neodb', url: 'https://neodb.social/users/lok' },
        { text: 'status.cafe', url: 'https://status.cafe/users/lok' },
        { text: 'special.fish', url: 'https://special.fish/lok' },
        { text: 'sr.ht', url: 'https://sr.ht/~lok' },
        { text: 'codeburg', url: 'https://codeburg.com/lok' },
        { text: 'nekoweb', url: 'https://lok.nekoweb.org' },
        { text: 'signal', url: 'https://signal.me/#eu/8Q-JFgLhjGbsPSfgMHep65NmUJNKxTr1uyO-arsGq6AUf2ZaxrtPHY4WLiLrwm9D' },
        { text: 'matrix', url: 'https://matrix.to/#/@lok:mtx.owu.one' },
        { text: 'xmpp', url: 'https://xmpp.link/#lok@xmpp.is' },
      ],
    },
    {
      handle: '@l3on_y2k',
      links: [
        { text: 'github', url: 'https://github.com/l3ony2k' },
        { text: 'instagram', url: 'https://instagram.com/l3on_y2k' },
        { text: 'telegram', url: 'https://t.me/l3on_y2k' },
        { text: 'twitter', url: 'https://twitter.com/l3on_y2k' },
        { text: 'reddit', url: 'https://reddit.com/user/l3on_y2k' },
        { text: 'letterboxd', url: 'https://letterboxd.com/l3on_y2k/' },
      ],
    },
  ],

  // Two ways to write: letterbird (the anonymous form, first choice) or email.
  // The address is stored in two parts and only joined when someone points at
  // or clicks the link (see mail.js), so it never appears whole in the page.
  letter: { letterbird: 'https://letterbird.co/lok', email: ['leon', 'leonwong.xyz'] },

  // Human-facing pages for the live cards. The feeds themselves are fetched by the Worker.
  pages: {
    status: 'https://status.cafe/users/lok',
    blog: 'https://l3on.site/archive',
    journal: 'https://journal.lok.computer',
    music: 'https://listenbrainz.org/user/lok/',
  },
};

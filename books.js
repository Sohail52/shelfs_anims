// Everything project-specific that isn't an animation.
// thick: spine width as a fraction of page width. tall: height on the shelf, 0..1.
// emblem and motif are the stamps on the spine, on 24x24 and 40x110 grids.
// Steps are [second it becomes current, text] and follow the 15s scene on the left page.
const GH = 'https://github.com/Sohail52/';
const BOOKS = [
  {
    id: 'nextask', title: 'NexTask', thick: .2, tall: .94, spine: 1.75,
    font: '600 1em "Geist", sans-serif',
    cloth: '#2a3344', foil: '#eef2f7', plate: '#1b2230', room: '#141922', accent: '#2a3344',
    emblem: '<path d="M13 3 5 13.500h6L10 21l9-11h-6z"/>',
    motif: '<path d="M10 30h20v14H10zM10 50h20v14H10zM10 70h20v14H10z"/><path d="m15 77 4 4 7-8M15 57l4 4 7-8M15 37l4 4 7-8"/>',
    blurb: 'Projects, tasks and personal todos in one workspace, private to each user.',
    steps: [[0, 'Start a project'], [1.9, 'Break it into tasks'], [4.2, 'Move each one along'], [11.2, 'See it all add up']],
    stack: 'Next.js, PostgreSQL, Prisma, Auth.js',
    live: 'https://nex-task-phi.vercel.app', repo: GH + 'NexTask',
  },
  {
    id: 'docbot', title: 'DocBot', thick: .16, tall: .84, spine: 1.6,
    font: '500 1em "Geist Mono", monospace',
    cloth: '#e9e7f2', foil: '#4338ca', plate: '#e4e2f4', room: '#2b2960', accent: '#4338ca',
    emblem: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h4"/>',
    motif: '<circle cx="20" cy="60" r="4" fill="currentColor"/><path d="M20 60 10 36M20 60l11-14M20 60 9 78M20 60l10 26"/><circle cx="10" cy="34" r="2.500"/><circle cx="32" cy="44" r="2.500"/><circle cx="8" cy="80" r="2.500"/><circle cx="31" cy="88" r="2.500"/>',
    blurb: 'Ask a PDF a question and get an answer drawn from its own pages.',
    steps: [[0, 'Drop in a PDF'], [1.6, 'It’s split up and indexed'], [6, 'Ask it something'], [9, 'The closest passages answer']],
    stack: 'Next.js, LangChain, Gemini, Qdrant, BullMQ',
    repo: GH + 'Docbot',
  },
  {
    id: 'masyncai', title: 'MasyncAI', thick: .23, tall: .97, spine: 2,
    font: '600 1em "Geist", sans-serif',
    cloth: '#1f5fe0', foil: '#ffffff', plate: '#0b1020', room: '#0c1d4a', accent: '#1652cf',
    emblem: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.500 4l-3 16"/>',
    motif: '<path d="M7 32h15M26 32h7M12 42h18M12 52h9M25 52h8M17 62h14M12 72h20M7 82h11" stroke-width="3"/>',
    blurb: 'Describe a website in a sentence. It writes the code and runs it in your browser.',
    steps: [[0, 'Say what you want'], [3, 'Watch the code arrive'], [6.8, 'See it running, then tweak it'], [11.4, 'Take the source home']],
    stack: 'React, Express, Gemini, WebContainer',
    repo: GH + 'MasyncAI',
  },
  {
    id: 'valeo', title: 'Valeo', thick: .14, tall: .8, spine: 1.75,
    font: '600 1em "Space Grotesk", sans-serif',
    cloth: '#bc6c25', foil: '#fefae0', plate: '#fefae0', room: '#43260c', accent: '#a0560f',
    emblem: '<path d="M4 4h8l8.500 8.500-8 8L4 12zM8.500 8.500h.01"/>',
    motif: '<path d="M4 34h9v10h8V30h7v54h8"/><path d="M4 70h32" stroke-dasharray="2 3"/>',
    blurb: 'Watches Amazon prices, so you don’t have to keep checking.',
    steps: [[0, 'Paste a product link'], [3.2, 'It keeps an eye on the price'], [8.2, 'The price drops'], [10, 'You get an email']],
    stack: 'Next.js, Bright Data, Cheerio, Nodemailer',
    live: 'https://valeo-roan.vercel.app', repo: GH + 'Valeo',
  },
  {
    id: 'twiggy', title: 'Twiggy Genie', thick: .25, tall: 1, spine: 2.1,
    font: '600 1em "Baloo 2", sans-serif',
    cloth: '#c93408', foil: '#ffd27a', plate: '#ffb627', room: '#3a1220', accent: '#b92f07',
    emblem: '<path d="M3 12h18a9 9 0 0 1-18 0zM9 8c-1.500-1.500 1.500-2.500 0-4.500M14.500 8c-1.500-1.500 1.500-2.500 0-4.500"/>',
    motif: '<path d="M20 92C2 78 38 66 20 50S8 34 20 24" stroke-dasharray="1 5" stroke-width="3" stroke-linecap="round"/><path d="M12 18 20 10l8 8v10H12z" fill="currentColor"/><circle cx="20" cy="96" r="4" fill="currentColor"/>',
    blurb: 'Order food by chatting, here or from any AI assistant over MCP.',
    steps: [[0, 'Say what you feel like'], [3.2, 'Unsafe dishes are ruled out'], [6, 'Nothing is ordered without a yes'], [8.6, 'Follow it to the door']],
    stack: 'Next.js, MCP, Gemini, PostgreSQL',
    live: 'https://twiggy-genie-opal-mu.vercel.app', repo: GH + 'twiggy-genie',
  },
  {
    id: 'url', title: 'URL Shortener', thick: .13, tall: .87, spine: 1.35,
    font: '500 1em "Geist Mono", monospace',
    cloth: '#6a4c9c', foil: '#f1ebff', plate: '#5a3f96', room: '#291b46', accent: '#6a4c9c',
    emblem: '<path d="M10 14a4 4 0 0 0 6 0l3.500-3.500a4 4 0 0 0-6-6L12 6M14 10a4 4 0 0 0-6 0l-3.500 3.500a4 4 0 0 0 6 6L12 18"/>',
    motif: '<rect x="14" y="18" width="12" height="24" rx="6"/><rect x="14" y="36" width="12" height="24" rx="6"/><rect x="14" y="54" width="12" height="24" rx="6"/><rect x="14" y="72" width="12" height="24" rx="6"/>',
    blurb: 'Long links in, short links out, running serverless on AWS.',
    steps: [[0, 'Paste a long link'], [4, 'Get an eight-character key'], [7.8, 'Someone clicks; the key is looked up'], [10.2, 'They land on the page']],
    stack: 'React, Spring Boot, Lambda, DynamoDB',
    live: 'https://url-steel.vercel.app', repo: GH + 'url',
  },
  // Whatever comes next. Give it a title, a scene and the fields above when it's ready.
  {
    id: 'next', blank: true, title: '', thick: .12, tall: .77, spine: 1.5, font: '500 1em "Literata", serif',
    cloth: '#c9b793', foil: '#5d4f35', plate: '#fbfaf7', room: '#37301f', accent: '#5d4f35',
    emblem: '', motif: '', steps: [], line: 'Still writing this one.',
  },
];

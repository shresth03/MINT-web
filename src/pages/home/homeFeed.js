// Sample posts: a mix of local events, memes and news, with real photos from
// the MINT feed. Numbers are made up.
export const FEED = [
  { id: 'market', user: 'citybites', time: '12m', body: "Weekend market is on at Quincy Market 🍜🎶 Food stalls and live music till late. Who's coming?", img: '/home/market.jpg', alt: 'Quincy Market at night', region: 'Quincy Market', tag: 'events', likes: 248, comments: 36, reposts: 19 },
  { id: 'stocks', user: 'markets_now', time: '18m', news: true, body: 'Stocks slide: major indexes are down more than 2% as oil jumps on new tensions in the Middle East. Tech and airlines hit hardest.', art: 'chart', tag: 'markets', likes: 412, comments: 97, reposts: 188 },
  { id: 'lights', user: 'lights.guide', time: '40m', body: '🎄 Where to see Christmas lights this week:\n1. Main Street, the big string-light canopy\n2. City Hall square, tree lighting at 6pm\n3. Riverside Park light trail\n4. Old Town trolley rides, every 20 min\nSave this for later ✨', img: '/home/lights.jpg', alt: 'String lights over a street with a lit-up trolley', region: 'Downtown', tag: 'christmas', likes: 1206, comments: 88, reposts: 342 },
  { id: 'metro', user: 'citytransit', time: '1h', news: true, body: 'Red Line trains are running up to 20 minutes late after a signal fault downtown. Plan extra time tonight.', img: '/home/metro.jpg', alt: 'An evening train platform with a Red Line sign', region: 'Red Line', tag: 'transport', likes: 512, comments: 48, reposts: 131 },
  { id: 'meme', user: 'dailymemes', time: '1h', body: 'every group chat right now 😂', art: 'meme', tag: 'memes', likes: 1840, comments: 122, reposts: 406 },
  { id: 'moon', user: 'arjun.k', time: '2h', body: 'Full moon is huge tonight 🌕 go outside!', img: '/home/moon.jpg', alt: 'A full moon in a dark sky', tag: 'local', likes: 932, comments: 54, reposts: 77 },
  { id: 'drivein', user: 'skywatch', time: '3h', body: 'Drive-in movie night is back 🍿 first show starts at 8.', img: '/home/drivein.jpg', alt: 'Popcorn in front of a drive-in movie screen', region: 'Riverside', tag: 'events', likes: 301, comments: 29, reposts: 64 },
]

export const NEW_POSTS = [
  { id: 'n1', user: 'meera_osint', time: 'now', news: true, body: 'Metro line 2 is down between Central and Park St. Bus 14 is running instead.', region: 'Central', tag: 'transport', likes: 12, comments: 3, reposts: 8 },
  { id: 'n2', user: 'arjun.k', time: 'now', body: 'Free concert in the park this Sunday at 5 🎸 bring a blanket', region: 'City Park', tag: 'events', likes: 4, comments: 1, reposts: 2 },
]

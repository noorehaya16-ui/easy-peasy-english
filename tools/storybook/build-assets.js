// Builds stickers.js, dictionary.js and the fonts of the Story Book plugin.
// Usage: npm i @iconify-json/fluent-emoji-flat @lobehub/fluent-emoji-3d @fontsource/{baloo-2,nunito,lora,patrick-hand,atkinson-hyperlegible,noto-nastaliq-urdu}
//        NODE_MODULES=/path/node_modules node tools/storybook/build-assets.js
const fs = require('fs'), path = require('path');
const NM = process.env.NODE_MODULES, ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'plugins/easy-peasy-storybook/assets');
const set = JSON.parse(fs.readFileSync(NM + '/@iconify-json/fluent-emoji-flat/icons.json'));
// No pigs, no alcohol, no emoji faces, no real people: people are drawn by the app itself (art.js).
const cats = {
  'Animals': 'cat black-cat dog poodle guide-dog rabbit hamster mouse rat hedgehog squirrel=chipmunk fox wolf bear polar-bear panda koala lion tiger leopard elephant mammoth giraffe zebra horse unicorn camel two-hump-camel goat ewe ram cow ox water-buffalo deer moose bison monkey gorilla orangutan kangaroo sloth otter badger llama donkey rhinoceros hippopotamus crocodile snake lizard frog turtle snail bat raccoon',
  'Birds And Sea': 'bird blackbird baby-chick hatching-chick front-facing-baby-chick chicken rooster duck goose swan owl eagle parrot peacock flamingo penguin dove dodo nest-with-eggs feather fish tropical-fish blowfish shark whale spouting-whale dolphin seal octopus squid jellyfish crab lobster shrimp spiral-shell coral',
  'Insects': 'butterfly honeybee lady-beetle ant bug beetle cricket spider spider-web worm fly mosquito scorpion',
  'Nature': 'deciduous-tree evergreen-tree palm-tree cactus potted-plant seedling herb four-leaf-clover leaf-fluttering-in-wind fallen-leaf maple-leaf mushroom sunflower rose tulip hibiscus cherry-blossom blossom hyacinth lotus bouquet wilted-flower wood rock mountain snow-capped-mountain volcano water-wave fire droplet',
  'Sky And Weather': 'sun cloud sun-behind-cloud cloud-with-rain cloud-with-snow tornado rainbow snowflake snowman-without-snow high-voltage umbrella full-moon crescent-moon star glowing-star shooting-star ringed-planet comet globe-showing-asia-australia dashing-away',
  'Places': 'house house-with-garden houses derelict-house hut castle japanese-castle mosque school hospital bank hotel factory office-building convenience-store stadium tent camping fountain ferris-wheel carousel-horse roller-coaster playground-slide circus-tent bridge-at-night classical-building brick door window ladder',
  'Travel': 'automobile sport-utility-vehicle taxi bus minibus trolleybus police-car ambulance fire-engine delivery-truck tractor racing-car auto-rickshaw motorcycle motor-scooter bicycle kick-scooter train locomotive high-speed-train airplane small-airplane helicopter parachute rocket flying-saucer satellite sailboat canoe speedboat passenger-ship ship anchor ring-buoy luggage world-map compass',
  'Food': 'red-apple green-apple banana grapes watermelon mango lemon tangerine strawberry cherries peach pear pineapple coconut kiwi-fruit blueberries tomato carrot ear-of-corn potato onion eggplant cucumber hot-pepper broccoli garlic bread flatbread croissant pancakes cheese-wedge egg cooking curry-rice cooked-rice pot-of-food steaming-bowl spaghetti pizza hamburger french-fries sandwich popcorn poultry-leg birthday-cake cupcake shortcake cookie doughnut chocolate-bar candy lollipop soft-ice-cream ice-cream honey-pot glass-of-milk hot-beverage teapot salt fork-and-knife-with-plate',
  'Things': 'key old-key locked unlocked treasure=money-bag coin gem-stone crown ring magic-wand crystal-ball candle diya-lamp flashlight light-bulb lantern=red-paper-lantern books open-book closed-book notebook-with-decorative-cover scroll newspaper page-with-curl love-letter envelope pencil crayon paintbrush fountain-pen artist-palette backpack briefcase basket bucket broom hammer axe wrench toolbox screwdriver scissors magnifying-glass-tilted-left telescope microscope magnet camera radio television laptop mobile-phone telephone alarm-clock watch hourglass-not-done mantelpiece-clock mirror bed chair couch-and-lamp bathtub toothbrush soap wrapped-gift balloon party-popper teddy-bear puzzle-piece kite game-die yo-yo robot trophy sports-medal shield crossed-swords dagger bow-and-arrow map-pin=round-pushpin footprints bone knot',
  'Clothes And Sport': 't-shirt dress jeans coat scarf gloves socks running-shoe flat-shoe hiking-boot top-hat billed-cap womans-hat glasses sunglasses handbag purse umbrella-with-rain-drops cricket-game soccer-ball basketball tennis volleyball badminton ping-pong boxing-glove goal-net fishing-pole skateboard roller-skate sled',
  'Music And Signs': 'guitar violin drum long-drum trumpet saxophone flute musical-keyboard microphone headphone bell musical-notes red-heart yellow-heart green-heart blue-heart purple-heart broken-heart sparkles collision speech-balloon thought-balloon red-question-mark red-exclamation-mark zzz check-mark-button cross-mark stop-sign',
  'Fantasy': 'dragon dragon-face sauropod t-rex ghost alien alien-monster jack-o-lantern skull crocodile genie-lamp=diya-lamp castle phoenix-bird'
};
const chars = {}; for (const [c, n] of Object.entries(JSON.parse(fs.readFileSync(NM + '/@iconify-json/fluent-emoji-flat/chars.json')))) (chars[n] = chars[n] || []).push(c);
const D3 = NM + '/@lobehub/fluent-emoji-3d/assets/', SO = OUT + '/stickers/'; fs.rmSync(SO, { recursive: true, force: true }); fs.mkdirSync(SO, { recursive: true });
const get = id => { let i = set.icons[id]; if (i) return i; const a = set.aliases && set.aliases[id]; return a && set.icons[a.parent]; };
const groups = []; let miss = [];
for (const [n, list] of Object.entries(cats)) {
  const ids = [];
  for (const e of list.split(' ')) {
    const [name, src] = e.split('='), a = (set.aliases || {})[src || name], cs = [...(chars[src || name] || []), ...(a ? chars[a.parent] || [] : [])];
    const f = cs.flatMap(c => [c, c + '-fe0f', c.replace(/-fe0f/g, ''), c.replace(/^([^-]+)/, '$1-fe0f')]).map(c => D3 + c + '.webp').find(x => fs.existsSync(x));
    if (!f) { miss.push(e); continue; }
    if (!ids.includes(name)) ids.push(name); fs.copyFileSync(f, SO + name + '.webp');
  }
  groups.push([n, ids]);
}
console.log('missing', miss.join(' '));
fs.writeFileSync(OUT + '/stickers.js', '/* 3D picture stickers in stickers/: Fluent Emoji 3D by Microsoft, MIT licence (see LICENSE-fluentui-emoji.txt). Made by tools/storybook/build-assets.js */\nwindow.EPSB_STICKERS=' + JSON.stringify({ groups }) + ';\n');

// Dictionary: words of WordPower (our own meanings, Urdu and examples)
const lv = b => b <= 10 ? 'A1' : b <= 20 ? 'A2' : b <= 40 ? 'B1' : b <= 80 ? 'B2' : 'C1';
const rows = [...fs.readdirSync(ROOT + '/wordpower-data').filter(f => /json$/.test(f)).map(f => JSON.parse(fs.readFileSync(ROOT + '/wordpower-data/' + f)).words), JSON.parse(fs.readFileSync(ROOT + '/plugins/easy-peasy-wordpower/data/seed.json'))].flat();
const seen = new Set(), dict = [];
for (const r of rows) { const k = r.word + '|' + r.pos; if (seen.has(k)) continue; seen.add(k); dict.push([r.word, r.track === 'kids' ? 'PreA1' : r.batch ? lv(r.batch) : '', r.meaning, r.urdu, r.example].map(x => String(x || '').replace(/[|\n]/g, ' ')).join('|')); }
fs.writeFileSync(OUT + '/dictionary.js', '/* Words, meanings, Urdu and examples written by Easy Peasy English (WordPower). */\nwindow.EPSB_DICT=' + JSON.stringify(dict.join('\n')) + ';\n');
console.log('stickers', fs.readdirSync(SO).length, 'dictionary', dict.length);

const fonts = { 'baloo-2': ['latin-600-normal', 'latin-700-normal'], nunito: ['latin-400-normal', 'latin-400-italic', 'latin-700-normal'], lora: ['latin-400-normal', 'latin-400-italic', 'latin-700-normal'], 'patrick-hand': ['latin-400-normal'], 'atkinson-hyperlegible': ['latin-400-normal', 'latin-400-italic', 'latin-700-normal'], 'noto-nastaliq-urdu': ['arabic-400-normal'] };
for (const f in fonts) for (const v of fonts[f]) fs.copyFileSync(`${NM}/@fontsource/${f}/files/${f}-${v}.woff2`, `${OUT}/fonts/${f}-${v}.woff2`);

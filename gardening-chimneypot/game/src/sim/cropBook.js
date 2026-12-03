// The crop book: every crop the roof can grow. days = days from sowing to first pick; regrow = days to
// pick again after a harvest (0 = one pick, the cell empties). sun = hours of direct sun it wants
// [least that still grows it, best]. water = soil moisture it likes [low, high] in 0..1.
// feed = what it does to the bed's nitrogen per day (-2 hungry … +2 fixes nitrogen).
// seasons = the seasons it may be sown in. tender = a frost kills it.

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_DAYS = 28;

export const STAGES = ['Sown', 'Sprout', 'Leafing', 'Budding', 'Ripe'];

export const CROPS = [
  { id: 'radish', name: 'Radish', family: 'Brassica', days: 4, regrow: 0, sun: [3, 5], water: [0.4, 0.75], price: 9, seed: 2, feed: -0.5, yield: 3, seasons: [0, 1, 2], tender: false, stageNames: ['Sown', 'Seed leaves', 'Rosette', 'Shoulders up', 'Ripe'], note: 'Four days, any light. The quick coin between slow crops.' },
  { id: 'lettuce', name: 'Butterhead', family: 'Daisy', days: 6, regrow: 4, sun: [3, 5], water: [0.5, 0.8], price: 14, seed: 3, feed: -0.5, yield: 1, seasons: [0, 1, 2], tender: false, stageNames: ['Sown', 'Sprout', 'Loose leaves', 'Hearting', 'Ripe head'], note: 'Bolts in full sun past 8 h. Loves the tower\'s shade.' },
  { id: 'spinach', name: 'Spinach', family: 'Goosefoot', days: 5, regrow: 3, sun: [2, 4], water: [0.5, 0.85], price: 11, seed: 2, feed: -0.5, yield: 2, seasons: [0, 2, 3], tender: false, stageNames: ['Sown', 'Sprout', 'Leaves', 'Full', 'Ripe'], note: 'Shade crop. Cut and it comes again.' },
  { id: 'carrot', name: 'Carrot', family: 'Umbel', days: 9, regrow: 0, sun: [5, 7], water: [0.35, 0.65], price: 18, seed: 3, feed: -0.5, yield: 4, seasons: [0, 1, 2], tender: false, stageNames: ['Sown', 'Threads', 'Fronds', 'Shoulders', 'Ripe'], note: 'Frost-hardy. Sweeter after a cold night.' },
  { id: 'beetroot', name: 'Beetroot', family: 'Goosefoot', days: 8, regrow: 0, sun: [4, 6], water: [0.4, 0.7], price: 16, seed: 3, feed: -0.5, yield: 3, seasons: [0, 1, 2], tender: false, stageNames: ['Sown', 'Red stems', 'Leaves', 'Swelling', 'Ripe'], note: 'The café pickles them. Steady in part shade.' },
  { id: 'scallion', name: 'Spring onion', family: 'Allium', days: 5, regrow: 0, sun: [4, 6], water: [0.4, 0.7], price: 10, seed: 2, feed: 0, yield: 4, seasons: [0, 1, 2, 3], tender: false, stageNames: ['Sown', 'Hairs', 'Blades', 'Thickening', 'Ripe'], note: 'Tuck between slow crops. Keeps carrot fly off.' },
  { id: 'garlic', name: 'Garlic', family: 'Allium', days: 16, regrow: 0, sun: [5, 8], water: [0.3, 0.6], price: 46, seed: 8, feed: -0.5, yield: 2, seasons: [2, 3], tender: false, stageNames: ['Clove in', 'Green tip', 'Blades', 'Scapes', 'Ripe bulbs'], note: 'Plant in autumn, lift in spring. The long bet.' },
  { id: 'pea', name: 'Sugar pea', family: 'Legume', days: 9, regrow: 3, sun: [4, 7], water: [0.45, 0.75], price: 17, seed: 3, feed: 1.5, yield: 4, seasons: [0, 2], tender: false, stageNames: ['Sown', 'Hook', 'Tendrils', 'Flowering', 'Pods'], note: 'Climbs the canes. Feeds the bed for the next crop.' },
  { id: 'runnerbean', name: 'Runner bean', family: 'Legume', days: 11, regrow: 3, sun: [7.5, 9], water: [0.5, 0.8], price: 21, seed: 4, feed: 1.5, yield: 5, seasons: [1], tender: true, stageNames: ['Sown', 'Hook', 'Twining', 'Scarlet flowers', 'Pods'], note: 'Scarlet flowers bring the bees to the whole roof.' },
  { id: 'tomato', name: 'Tomato', family: 'Nightshade', days: 12, regrow: 3, sun: [8, 9.5], water: [0.45, 0.7], price: 28, seed: 5, feed: -1.5, yield: 4, seasons: [1], tender: true, stageNames: ['Sown', 'Seedling', 'Staked', 'Yellow flowers', 'Red trusses'], note: 'Wants every hour of sun. Picks every 3 days once red.' },
  { id: 'chilli', name: 'Chilli', family: 'Nightshade', days: 11, regrow: 3, sun: [8, 9.5], water: [0.35, 0.6], price: 24, seed: 4, feed: -1, yield: 5, seasons: [1], tender: true, stageNames: ['Sown', 'Seedling', 'Bush', 'White flowers', 'Red pods'], note: 'Likes it dry and hot. Water it less than you think.' },
  { id: 'aubergine', name: 'Aubergine', family: 'Nightshade', days: 14, regrow: 4, sun: [8.5, 9.75], water: [0.5, 0.75], price: 34, seed: 6, feed: -1.5, yield: 2, seasons: [1], tender: true, stageNames: ['Sown', 'Seedling', 'Bush', 'Violet flowers', 'Glossy fruit'], note: 'Only the sunniest cell on the roof will do.' },
  { id: 'courgette', name: 'Courgette', family: 'Squash', days: 8, regrow: 2, sun: [7.5, 9], water: [0.55, 0.85], price: 19, seed: 4, feed: -1, yield: 2, seasons: [1], tender: true, stageNames: ['Sown', 'Seed leaves', 'Big leaves', 'Gold flowers', 'Fruiting'], note: 'Thirsty. Pick every other day or they turn to marrows.' },
  { id: 'pumpkin', name: 'Pumpkin', family: 'Squash', days: 18, regrow: 0, sun: [8, 9.5], water: [0.55, 0.85], price: 92, seed: 9, feed: -2, yield: 1, seasons: [1], tender: true, stageNames: ['Sown', 'Seed leaves', 'Vine', 'Gold flower', 'Ripe'], note: 'Sown by day 10 of summer it ripens for the Harvest Fair.' },
  { id: 'strawberry', name: 'Strawberry', family: 'Rose', days: 10, regrow: 2, sun: [7.5, 9], water: [0.45, 0.75], price: 22, seed: 6, feed: -0.5, yield: 4, seasons: [0, 1], tender: false, stageNames: ['Runner set', 'Crown', 'Leaves', 'White flowers', 'Berries'], note: 'Slow to start, then berries every other day all summer.' },
  { id: 'sunflower', name: 'Sunflower', family: 'Daisy', days: 13, regrow: 0, sun: [8, 9.5], water: [0.4, 0.7], price: 30, seed: 3, feed: -1, yield: 1, seasons: [0, 1], tender: true, stageNames: ['Sown', 'Seedling', 'Stalk', 'Bud', 'Full head'], note: 'Turns to the tower clock. Seeds for the pigeons, heads for the florist.' },
  { id: 'marigold', name: 'Marigold', family: 'Daisy', days: 6, regrow: 3, sun: [5, 8], water: [0.35, 0.7], price: 8, seed: 2, feed: 0, yield: 3, seasons: [0, 1, 2], tender: true, stageNames: ['Sown', 'Sprout', 'Bushy', 'Buds', 'In bloom'], note: 'Beside tomatoes it keeps whitefly off: +10% growth.' },
  { id: 'basil', name: 'Basil', family: 'Mint', days: 5, regrow: 2, sun: [7.5, 9], water: [0.4, 0.7], price: 12, seed: 2, feed: -0.5, yield: 2, seasons: [1], tender: true, stageNames: ['Sown', 'Seed leaves', 'Pairs', 'Bushy', 'Ripe'], note: 'Café Ondine takes all you grow on pesto Fridays.' },
  { id: 'chard', name: 'Rainbow chard', family: 'Goosefoot', days: 7, regrow: 3, sun: [3, 6], water: [0.45, 0.8], price: 13, seed: 3, feed: -0.5, yield: 3, seasons: [0, 1, 2, 3], tender: false, stageNames: ['Sown', 'Sprout', 'Coloured stems', 'Full', 'Ripe'], note: 'Every colour of stem. Shrugs off shade and frost.' },
  { id: 'cabbage', name: 'Cabbage', family: 'Brassica', days: 15, regrow: 0, sun: [4, 7], water: [0.5, 0.8], price: 38, seed: 4, feed: -1.5, yield: 1, seasons: [0, 2], tender: false, stageNames: ['Sown', 'Seedling', 'Wrapper leaves', 'Heading', 'Firm head'], note: 'Slow and hungry. Follow a pea crop.' },
  { id: 'kale', name: 'Curly kale', family: 'Brassica', days: 9, regrow: 3, sun: [3, 6], water: [0.45, 0.8], price: 15, seed: 3, feed: -1, yield: 3, seasons: [2, 3], tender: false, stageNames: ['Sown', 'Seedling', 'Curls', 'Tall', 'Ripe'], note: 'Winter\'s one sure crop. Frost sweetens it.' },
  { id: 'sweetcorn', name: 'Sweetcorn', family: 'Grass', days: 15, regrow: 0, sun: [8.5, 9.5], water: [0.5, 0.8], price: 36, seed: 4, feed: -1.5, yield: 2, seasons: [1], tender: true, stageNames: ['Sown', 'Spike', 'Knee high', 'Tassels', 'Cobs'], note: 'Tall: it shades the cell north of it.' },
  { id: 'mint', name: 'Mint', family: 'Mint', days: 6, regrow: 2, sun: [2, 6], water: [0.5, 0.9], price: 10, seed: 2, feed: 0, yield: 2, seasons: [0, 1, 2], tender: false, stageNames: ['Cutting in', 'Shoots', 'Spreading', 'Lush', 'Ripe'], note: 'Keep it in a chimney pot or it eats the bed.' },
  { id: 'nasturtium', name: 'Nasturtium', family: 'Cress', days: 7, regrow: 3, sun: [4, 8], water: [0.3, 0.65], price: 9, seed: 2, feed: 0, yield: 3, seasons: [0, 1, 2], tender: true, stageNames: ['Sown', 'Round leaves', 'Trailing', 'Buds', 'Flowers'], note: 'Draws the aphids off your beans. Flowers for the café salads.' },
];

export const cropById = Object.fromEntries(CROPS.map((c) => [c.id, c]));

/** Stage index 0..4 from growth progress in days. */
export function stageOf(crop, grown) {
  if (grown >= crop.days) return 4;
  const f = grown / crop.days;
  return f < 0.12 ? 0 : f < 0.4 ? 1 : f < 0.72 ? 2 : 3;
}

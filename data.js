// Teachers you can pick from.
// To add a teacher later, copy a line and change the text.
// color = main color, color2 = light color (used for the card).
const TEACHERS = [
  { id: "mrs-k", name: "Mrs. K", color: "#ff8a3d", color2: "#ffd166" },
];

// 100 monsters for the notebook.
// Each monster has a rarity: common, rare, ultra, or legendary,
// and a body type: blob, round, tall, egg, ghost, bunny, cat, frog, bird, octopus, dino, robot.
// RARITY_WEIGHTS below shows the chance to get each rarity when a question is right.
// topper: "horns", "antennae" or "ears".
// fact: a short fun fact, shown in the notebook when you tap a monster you own.
const MONSTERS = [
  { id: "m001", type: "blob", name: "Blu", rarity: "common", color: "#4aa8ff", belly: "#cfe8ff", dark: "#1f6fb8", topper: "horns", fact: "Blobs can squeeze through gaps as thin as a pencil." },
  { id: "m002", type: "round", name: "Mango", rarity: "common", color: "#ffb347", belly: "#ffe8bd", dark: "#c9761a", topper: "antennae", fact: "Round monsters roll downhill for fun." },
  { id: "m003", type: "tall", name: "Zuzu", rarity: "common", color: "#b98cff", belly: "#e8dbff", dark: "#7a4fd0", topper: "ears", fact: "Tall monsters can see over the whole playground." },
  { id: "m004", type: "egg", name: "Tilly", rarity: "common", color: "#ff7aa8", belly: "#ffd6e3", dark: "#cf3d74", topper: "horns", fact: "Egg monsters were born inside giant eggs, just like the ones you crack." },
  { id: "m005", type: "ghost", name: "Nori", rarity: "common", color: "#4fd6b8", belly: "#c9f5ea", dark: "#1b9a80", topper: "antennae", fact: "Ghost monsters can float through doors." },
  { id: "m006", type: "bunny", name: "Pip", rarity: "common", color: "#ffd93d", belly: "#fff3bf", dark: "#c9950f", topper: "ears", fact: "Bunny monsters can hop higher than their own ears." },
  { id: "m007", type: "cat", name: "Bubbles", rarity: "common", color: "#ff8a5c", belly: "#ffd9c7", dark: "#c9542a", topper: "horns", fact: "Cat monsters purr when they are happy." },
  { id: "m008", type: "frog", name: "Peaches", rarity: "common", color: "#6fdc5c", belly: "#d6f7cf", dark: "#3a9a2c", topper: "antennae", fact: "Frog monsters can jump ten times their own length." },
  { id: "m009", type: "bird", name: "Sprout", rarity: "common", color: "#5cc9e8", belly: "#cdf1fa", dark: "#1f8aa8", topper: "ears", fact: "Bird monsters can sing two notes at the same time." },
  { id: "m010", type: "octopus", name: "Mochi", rarity: "common", color: "#e58cff", belly: "#f3d6ff", dark: "#a94fd0", topper: "horns", fact: "Octopus monsters have eight arms for hugging." },
  { id: "m011", type: "dino", name: "Coco", rarity: "common", color: "#ff6b6b", belly: "#ffd1d1", dark: "#c93a3a", topper: "antennae", fact: "Dino monsters have spiky backs that keep them safe." },
  { id: "m012", type: "robot", name: "Ziggy", rarity: "common", color: "#8fd18f", belly: "#dcf2dc", dark: "#4f9a4f", topper: "ears", fact: "Robot monsters can remember a thousand numbers." },
  { id: "m013", type: "blob", name: "Luna", rarity: "common", color: "#7fa8ff", belly: "#d9e4ff", dark: "#3f66c9", topper: "horns", fact: "A blob's belly glows a little when it is happy." },
  { id: "m014", type: "round", name: "Pebble", rarity: "common", color: "#ffa0d0", belly: "#ffe0f0", dark: "#c9568f", topper: "antennae", fact: "A round monster has the widest smile in the monster world." },
  { id: "m015", type: "tall", name: "Sunny", rarity: "common", color: "#c9a86b", belly: "#f0e3c4", dark: "#8f6f36", topper: "ears", fact: "Tall monsters stretch in the morning and grow a tiny bit." },
  { id: "m016", type: "egg", name: "Minty", rarity: "common", color: "#57d1c9", belly: "#c9f5f2", dark: "#249a93", topper: "horns", fact: "Egg monsters paint patterns on their own shells." },
  { id: "m017", type: "ghost", name: "Puff", rarity: "common", color: "#f2a25c", belly: "#ffe3c7", dark: "#b56a2a", topper: "antennae", fact: "Ghost monsters glow faintly in the dark." },
  { id: "m018", type: "bunny", name: "Doodle", rarity: "common", color: "#d18cff", belly: "#efd6ff", dark: "#8f4fd0", topper: "ears", fact: "Bunny monsters wiggle their noses when they are excited." },
  { id: "m019", type: "cat", name: "Waffles", rarity: "common", color: "#9fd65c", belly: "#e6f7c9", dark: "#5f9a1f", topper: "horns", fact: "Cat monsters land on their feet every time." },
  { id: "m020", type: "frog", name: "Pickle", rarity: "common", color: "#ff9a76", belly: "#ffe0d1", dark: "#c95a36", topper: "antennae", fact: "Frog monsters can breathe through their skin." },
  { id: "m021", type: "bird", name: "Noodle", rarity: "common", color: "#4aa8ff", belly: "#cfe8ff", dark: "#1f6fb8", topper: "ears", fact: "Bird monsters can fly backwards for a short time." },
  { id: "m022", type: "octopus", name: "Bean", rarity: "common", color: "#ffb347", belly: "#ffe8bd", dark: "#c9761a", topper: "horns", fact: "Octopus monsters can taste with their arms." },
  { id: "m023", type: "dino", name: "Biscuit", rarity: "common", color: "#b98cff", belly: "#e8dbff", dark: "#7a4fd0", topper: "antennae", fact: "Dino monsters stomp loud enough to shake a puddle." },
  { id: "m024", type: "robot", name: "Clover", rarity: "common", color: "#ff7aa8", belly: "#ffd6e3", dark: "#cf3d74", topper: "ears", fact: "Robot monsters beep when they are happy." },
  { id: "m025", type: "blob", name: "Daisy", rarity: "common", color: "#4fd6b8", belly: "#c9f5ea", dark: "#1b9a80", topper: "horns", fact: "Blobs love to bounce on rainy days." },
  { id: "m026", type: "round", name: "Dot", rarity: "common", color: "#ffd93d", belly: "#fff3bf", dark: "#c9950f", topper: "antennae", fact: "Round monsters bounce when they laugh." },
  { id: "m027", type: "tall", name: "Ember", rarity: "common", color: "#ff8a5c", belly: "#ffd9c7", dark: "#c9542a", topper: "ears", fact: "Tall monsters give the longest hugs." },
  { id: "m028", type: "egg", name: "Fizz", rarity: "common", color: "#6fdc5c", belly: "#d6f7cf", dark: "#3a9a2c", topper: "horns", fact: "Egg monsters are ticklish on their bellies." },
  { id: "m029", type: "ghost", name: "Gizmo", rarity: "common", color: "#5cc9e8", belly: "#cdf1fa", dark: "#1f8aa8", topper: "antennae", fact: "Ghost monsters tell gentle spooky stories." },
  { id: "m030", type: "bunny", name: "Honey", rarity: "common", color: "#e58cff", belly: "#f3d6ff", dark: "#a94fd0", topper: "ears", fact: "Bunny monsters love crunchy carrots." },
  { id: "m031", type: "cat", name: "Iggy", rarity: "common", color: "#ff6b6b", belly: "#ffd1d1", dark: "#c93a3a", topper: "horns", fact: "Cat monsters like to nap in warm places." },
  { id: "m032", type: "frog", name: "Jelly", rarity: "common", color: "#8fd18f", belly: "#dcf2dc", dark: "#4f9a4f", topper: "antennae", fact: "Frog monsters sing together after the rain." },
  { id: "m033", type: "bird", name: "Kiki", rarity: "common", color: "#7fa8ff", belly: "#d9e4ff", dark: "#3f66c9", topper: "ears", fact: "Bird monsters build nests out of soft paper." },
  { id: "m034", type: "octopus", name: "Lolli", rarity: "common", color: "#ffa0d0", belly: "#ffe0f0", dark: "#c9568f", topper: "horns", fact: "Octopus monsters can change color to hide." },
  { id: "m035", type: "dino", name: "Momo", rarity: "common", color: "#c9a86b", belly: "#f0e3c4", dark: "#8f6f36", topper: "antennae", fact: "Dino monsters love to eat leafy greens." },
  { id: "m036", type: "robot", name: "Nugget", rarity: "common", color: "#57d1c9", belly: "#c9f5f2", dark: "#249a93", topper: "ears", fact: "Robot monsters can count faster than anyone." },
  { id: "m037", type: "blob", name: "Ollie", rarity: "common", color: "#f2a25c", belly: "#ffe3c7", dark: "#b56a2a", topper: "horns", fact: "Blobs keep small shiny rocks in their pockets." },
  { id: "m038", type: "round", name: "Pippin", rarity: "common", color: "#d18cff", belly: "#efd6ff", dark: "#8f4fd0", topper: "antennae", fact: "Round monsters can balance an egg on their head." },
  { id: "m039", type: "tall", name: "Quill", rarity: "common", color: "#9fd65c", belly: "#e6f7c9", dark: "#5f9a1f", topper: "ears", fact: "Tall monsters can reach the top shelf for you." },
  { id: "m040", type: "egg", name: "Rolo", rarity: "common", color: "#ff9a76", belly: "#ffe0d1", dark: "#c95a36", topper: "horns", fact: "Egg monsters keep their friends warm by sitting close." },
  { id: "m041", type: "ghost", name: "Suki", rarity: "common", color: "#4aa8ff", belly: "#cfe8ff", dark: "#1f6fb8", topper: "antennae", fact: "Ghost monsters blow cool air from their cheeks." },
  { id: "m042", type: "bunny", name: "Taco", rarity: "common", color: "#ffb347", belly: "#ffe8bd", dark: "#c9761a", topper: "ears", fact: "Bunny monsters have very soft tails." },
  { id: "m043", type: "cat", name: "Umi", rarity: "common", color: "#b98cff", belly: "#e8dbff", dark: "#7a4fd0", topper: "horns", fact: "Cat monsters can see very well in the dark." },
  { id: "m044", type: "frog", name: "Vivi", rarity: "common", color: "#ff7aa8", belly: "#ffd6e3", dark: "#cf3d74", topper: "antennae", fact: "Frog monsters have long sticky tongues for catching flies." },
  { id: "m045", type: "bird", name: "Wiggles", rarity: "common", color: "#4fd6b8", belly: "#c9f5ea", dark: "#1b9a80", topper: "ears", fact: "Bird monsters see colors that people cannot see." },
  { id: "m046", type: "octopus", name: "Yuzu", rarity: "common", color: "#ffd93d", belly: "#fff3bf", dark: "#c9950f", topper: "horns", fact: "Octopus monsters are very good at opening jars." },
  { id: "m047", type: "dino", name: "Zippy", rarity: "common", color: "#ff8a5c", belly: "#ffd9c7", dark: "#c9542a", topper: "antennae", fact: "Dino monsters have long tails for balance." },
  { id: "m048", type: "robot", name: "Acorn", rarity: "common", color: "#6fdc5c", belly: "#d6f7cf", dark: "#3a9a2c", topper: "ears", fact: "Robot monsters never forget a friend's name." },
  { id: "m049", type: "blob", name: "Bingo", rarity: "common", color: "#5cc9e8", belly: "#cdf1fa", dark: "#1f8aa8", topper: "horns", fact: "Blobs sleep in warm piles, like pancakes." },
  { id: "m050", type: "round", name: "Cuddles", rarity: "common", color: "#e58cff", belly: "#f3d6ff", dark: "#a94fd0", topper: "antennae", fact: "Round monsters like to collect buttons." },
  { id: "m051", type: "tall", name: "Dizzy", rarity: "common", color: "#ff6b6b", belly: "#ffd1d1", dark: "#c93a3a", topper: "ears", fact: "Tall monsters sway like trees in the wind." },
  { id: "m052", type: "egg", name: "Echo", rarity: "common", color: "#8fd18f", belly: "#dcf2dc", dark: "#4f9a4f", topper: "horns", fact: "Egg monsters can spin on the spot like a top." },
  { id: "m053", type: "ghost", name: "Fluffy", rarity: "common", color: "#7fa8ff", belly: "#d9e4ff", dark: "#3f66c9", topper: "antennae", fact: "Ghost monsters wave their small arms to say hello." },
  { id: "m054", type: "bunny", name: "Giggle", rarity: "common", color: "#ffa0d0", belly: "#ffe0f0", dark: "#c9568f", topper: "ears", fact: "Bunny monsters can hear a whisper from far away." },
  { id: "m055", type: "cat", name: "Happy", rarity: "common", color: "#c9a86b", belly: "#f0e3c4", dark: "#8f6f36", topper: "horns", fact: "Cat monsters use their tails to show how they feel." },
  { id: "m056", type: "frog", name: "Ink", rarity: "common", color: "#57d1c9", belly: "#c9f5f2", dark: "#249a93", topper: "antennae", fact: "Frog monsters can see almost all the way around." },
  { id: "m057", type: "bird", name: "Jolly", rarity: "common", color: "#f2a25c", belly: "#ffe3c7", dark: "#b56a2a", topper: "ears", fact: "Bird monsters like to dance to music." },
  { id: "m058", type: "octopus", name: "Kip", rarity: "common", color: "#d18cff", belly: "#efd6ff", dark: "#8f4fd0", topper: "horns", fact: "Octopus monsters squirt water when they play." },
  { id: "m059", type: "dino", name: "Lulu", rarity: "common", color: "#9fd65c", belly: "#e6f7c9", dark: "#5f9a1f", topper: "antennae", fact: "Dino monsters roar to say hello." },
  { id: "m060", type: "robot", name: "Marshmallow", rarity: "common", color: "#ff9a76", belly: "#ffe0d1", dark: "#c95a36", topper: "ears", fact: "Robot monsters light up their eyes in the dark." },
  { id: "m061", type: "blob", name: "Nibbles", rarity: "rare", color: "#4aa8ff", belly: "#cfe8ff", dark: "#1f6fb8", topper: "horns", fact: "Blobs can taste colors, and blue tastes like mint." },
  { id: "m062", type: "round", name: "Octo", rarity: "rare", color: "#ffb347", belly: "#ffe8bd", dark: "#c9761a", topper: "antennae", fact: "Round monsters make a soft boing sound when they jump." },
  { id: "m063", type: "tall", name: "Puddles", rarity: "rare", color: "#b98cff", belly: "#e8dbff", dark: "#7a4fd0", topper: "ears", fact: "Tall monsters have the deepest voices of all the monsters." },
  { id: "m064", type: "egg", name: "Quackers", rarity: "rare", color: "#ff7aa8", belly: "#ffd6e3", dark: "#cf3d74", topper: "horns", fact: "Egg monsters wake up very early." },
  { id: "m065", type: "ghost", name: "Rosie", rarity: "rare", color: "#4fd6b8", belly: "#c9f5ea", dark: "#1b9a80", topper: "antennae", fact: "Ghost monsters are shy, but they love a good party." },
  { id: "m066", type: "bunny", name: "Snickers", rarity: "rare", color: "#ffd93d", belly: "#fff3bf", dark: "#c9950f", topper: "ears", fact: "Bunny monsters thump the ground to call their friends." },
  { id: "m067", type: "cat", name: "Twinkle", rarity: "rare", color: "#ff8a5c", belly: "#ffd9c7", dark: "#c9542a", topper: "horns", fact: "Cat monsters chase floating leaves for fun." },
  { id: "m068", type: "frog", name: "Uno", rarity: "rare", color: "#6fdc5c", belly: "#d6f7cf", dark: "#3a9a2c", topper: "antennae", fact: "Frog monsters like to sit on lily pads." },
  { id: "m069", type: "bird", name: "Velvet", rarity: "rare", color: "#5cc9e8", belly: "#cdf1fa", dark: "#1f8aa8", topper: "ears", fact: "Bird monsters can copy sounds they hear." },
  { id: "m070", type: "octopus", name: "Whiskers", rarity: "rare", color: "#e58cff", belly: "#f3d6ff", dark: "#a94fd0", topper: "horns", fact: "Octopus monsters have three hearts." },
  { id: "m071", type: "dino", name: "Yawny", rarity: "rare", color: "#ff6b6b", belly: "#ffd1d1", dark: "#c93a3a", topper: "antennae", fact: "Dino monsters can run on two legs very fast." },
  { id: "m072", type: "robot", name: "Zesty", rarity: "rare", color: "#8fd18f", belly: "#dcf2dc", dark: "#4f9a4f", topper: "ears", fact: "Robot monsters love to solve puzzles." },
  { id: "m073", type: "blob", name: "Almond", rarity: "rare", color: "#7fa8ff", belly: "#d9e4ff", dark: "#3f66c9", topper: "horns", fact: "A blob's favorite game is hide and seek." },
  { id: "m074", type: "round", name: "Blueberry", rarity: "rare", color: "#ffa0d0", belly: "#ffe0f0", dark: "#c9568f", topper: "antennae", fact: "Round monsters brush their horns every morning." },
  { id: "m075", type: "tall", name: "Chestnut", rarity: "rare", color: "#c9a86b", belly: "#f0e3c4", dark: "#8f6f36", topper: "ears", fact: "Tall monsters like to count stars at night." },
  { id: "m076", type: "egg", name: "Dumpling", rarity: "rare", color: "#57d1c9", belly: "#c9f5f2", dark: "#249a93", topper: "horns", fact: "Egg monsters love warm baths." },
  { id: "m077", type: "ghost", name: "Eggy", rarity: "rare", color: "#f2a25c", belly: "#ffe3c7", dark: "#b56a2a", topper: "antennae", fact: "Ghost monsters can hide in a shadow." },
  { id: "m078", type: "bunny", name: "Fudge", rarity: "rare", color: "#d18cff", belly: "#efd6ff", dark: "#8f4fd0", topper: "ears", fact: "Bunny monsters like to nap in sunny spots." },
  { id: "m079", type: "cat", name: "Gumdrop", rarity: "rare", color: "#9fd65c", belly: "#e6f7c9", dark: "#5f9a1f", topper: "horns", fact: "Cat monsters can squeeze into small boxes." },
  { id: "m080", type: "frog", name: "Hazelnut", rarity: "rare", color: "#ff9a76", belly: "#ffe0d1", dark: "#c95a36", topper: "antennae", fact: "Frog monsters keep their eyes open when they sleep." },
  { id: "m081", type: "bird", name: "Icee", rarity: "rare", color: "#4aa8ff", belly: "#cfe8ff", dark: "#1f6fb8", topper: "ears", fact: "Bird monsters fluff up their feathers when they are cold." },
  { id: "m082", type: "octopus", name: "Jujube", rarity: "rare", color: "#ffb347", belly: "#ffe8bd", dark: "#c9761a", topper: "horns", fact: "Octopus monsters can untangle any knot." },
  { id: "m083", type: "dino", name: "Kiwi", rarity: "rare", color: "#b98cff", belly: "#e8dbff", dark: "#7a4fd0", topper: "antennae", fact: "Dino monsters keep growing for their whole lives." },
  { id: "m084", type: "robot", name: "Lemon", rarity: "rare", color: "#ff7aa8", belly: "#ffd6e3", dark: "#cf3d74", topper: "ears", fact: "Robot monsters recharge by napping in the sun." },
  { id: "m085", type: "blob", name: "Muffin", rarity: "rare", color: "#4fd6b8", belly: "#c9f5ea", dark: "#1b9a80", topper: "horns", fact: "Blobs hum softly when they are thinking." },
  { id: "m086", type: "round", name: "Nacho", rarity: "ultra", color: "#ffd93d", belly: "#fff3bf", dark: "#c9950f", topper: "antennae", fact: "Round monsters stay warm in winter because of their shape." },
  { id: "m087", type: "tall", name: "Olive", rarity: "ultra", color: "#ff8a5c", belly: "#ffd9c7", dark: "#c9542a", topper: "ears", fact: "Tall monsters keep their heads in the clouds, and they like it." },
  { id: "m088", type: "egg", name: "Pumpkin", rarity: "ultra", color: "#6fdc5c", belly: "#d6f7cf", dark: "#3a9a2c", topper: "horns", fact: "Egg monsters are great at rolling down small hills." },
  { id: "m089", type: "ghost", name: "Quartz", rarity: "ultra", color: "#5cc9e8", belly: "#cdf1fa", dark: "#1f8aa8", topper: "antennae", fact: "Ghost monsters never get cold." },
  { id: "m090", type: "bunny", name: "Rainbow", rarity: "ultra", color: "#e58cff", belly: "#f3d6ff", dark: "#a94fd0", topper: "ears", fact: "Bunny monsters turn their ears to listen better." },
  { id: "m091", type: "cat", name: "Sparkle", rarity: "ultra", color: "#ff6b6b", belly: "#ffd1d1", dark: "#c93a3a", topper: "horns", fact: "Cat monsters groom their fur every day." },
  { id: "m092", type: "frog", name: "Tofu", rarity: "ultra", color: "#8fd18f", belly: "#dcf2dc", dark: "#4f9a4f", topper: "antennae", fact: "Frog monsters puff up when they are surprised." },
  { id: "m093", type: "bird", name: "Umbra", rarity: "ultra", color: "#7fa8ff", belly: "#d9e4ff", dark: "#3f66c9", topper: "ears", fact: "Bird monsters love shiny things." },
  { id: "m094", type: "octopus", name: "Vanilla", rarity: "ultra", color: "#ffa0d0", belly: "#ffe0f0", dark: "#c9568f", topper: "horns", fact: "Octopus monsters wave all eight arms at once." },
  { id: "m095", type: "dino", name: "Willow", rarity: "ultra", color: "#c9a86b", belly: "#f0e3c4", dark: "#8f6f36", topper: "antennae", fact: "Dino monsters hide snacks under their spikes." },
  { id: "m096", type: "robot", name: "Xylo", rarity: "ultra", color: "#57d1c9", belly: "#c9f5f2", dark: "#249a93", topper: "ears", fact: "Robot monsters have a tiny bell inside that rings when they walk." },
  { id: "m097", type: "blob", name: "Yogurt", rarity: "ultra", color: "#f2a25c", belly: "#ffe3c7", dark: "#b56a2a", topper: "horns", fact: "Blobs have no teeth, so they never lose one." },
  { id: "m098", type: "round", name: "Zinnia", rarity: "legendary", color: "#d18cff", belly: "#efd6ff", dark: "#8f4fd0", topper: "antennae", fact: "Round monsters always share their snacks." },
  { id: "m099", type: "tall", name: "Comet", rarity: "legendary", color: "#9fd65c", belly: "#e6f7c9", dark: "#5f9a1f", topper: "ears", fact: "Tall monsters walk slowly, so they never miss a thing." },
  { id: "m100", type: "egg", name: "Blossom", rarity: "legendary", color: "#ff9a76", belly: "#ffe0d1", dark: "#c95a36", topper: "horns", fact: "Egg monsters say a good breakfast is the best start." },
];

// Chance to pick each rarity after a correct answer. Must add up to 100.
const RARITY_WEIGHTS = { common: 60, rare: 25, ultra: 12, legendary: 3 };

// How many eggs a player can crack (monsters collect) per day. 0 = no daily limit.
// 5 per day: the 121-circle road takes about 25 play days, about 5 school weeks.
// A failed question does not count. Practice does not count. Trades do not count.
// Set to 0 for testing (no daily limit). Change back to 5 for class play.
const DAILY_LIMIT = 0;

// Streak reward: every N days in a row, the next monster you collect gives 1 extra copy.
// 7 days: a full week in a row (school days plus the weekend) earns a bonus copy.
const STREAK_BONUS_DAYS = 7;

// Questions grouped by difficulty: easy, medium and hard.
// The game starts with easy questions. As you move down the map the questions get harder:
// circles 1-43 = easy, circles 44-85 = medium, circles 86-121 = hard.
// Questions in the same group are shuffled, so the order changes every time you play.
// "answer" is the index of the right choice (starts at 0).
// "hint" shows after one wrong try. "topic" lets a class pick which topics to use (see TOPIC_LABEL).

const TOPIC_LABEL = {
  "one-step": "One-step equations",
  "brackets": "Brackets",
  "both-sides": "x on both sides",
  "substitution": "Substitution (y = ...)",
  "fractions": "Fractions",
  "like-terms": "Like terms",
  "inequalities": "Inequalities",
};

const QUESTIONS = [
  // Easy
  { difficulty: "easy", topic: "one-step", question: "2x + 5 = 13. What is x?", options: ["x = 2", "x = 4", "x = 8", "x = 9"], answer: 1, hint: "First take 5 away from both sides." },
  { difficulty: "easy", topic: "one-step", question: "x / 4 = 7. What is x?", options: ["x = 28", "x = 11", "x = 3", "x = 24"], answer: 0, hint: "Multiply both sides by 4." },
  { difficulty: "easy", topic: "one-step", question: "5x = 45. What is x?", options: ["x = 5", "x = 40", "x = 9", "x = 50"], answer: 2, hint: "Divide both sides by 5." },
  { difficulty: "easy", topic: "one-step", question: "Simplify: 4x + 2x - 3", options: ["6x + 3", "8x - 3", "6x - 3", "5x - 3"], answer: 2, hint: "Add the x terms first: 4x + 2x." },
  { difficulty: "easy", topic: "one-step", question: "x + 9 = 16. What is x?", options: ["x = 7", "x = 9", "x = 25", "x = 5"], answer: 0, hint: "Take 9 away from both sides." },
  { difficulty: "easy", topic: "one-step", question: "3x = 21. What is x?", options: ["x = 3", "x = 7", "x = 18", "x = 24"], answer: 1, hint: "Divide both sides by 3." },
  { difficulty: "easy", topic: "one-step", question: "10 - x = 4. What is x?", options: ["x = 6", "x = 14", "x = 4", "x = 2"], answer: 0, hint: "Think: what number plus 4 makes 10?" },
  { difficulty: "easy", topic: "one-step", question: "2x - 1 = 9. What is x?", options: ["x = 4", "x = 5", "x = 10", "x = 8"], answer: 1, hint: "Add 1 to both sides first." },

  // Medium
  { difficulty: "medium", topic: "brackets", question: "Which choice is the same as 3(x + 4)?", options: ["3x + 4", "x + 12", "3x + 12", "3x + 7"], answer: 2, hint: "Multiply the 3 by the x and by the 4." },
  { difficulty: "medium", topic: "substitution", question: "y = 3x - 2. If x = 5, what is y?", options: ["y = 11", "y = 13", "y = 17", "y = 15"], answer: 1, hint: "Put 5 in place of x: 3 x 5 - 2." },
  { difficulty: "medium", topic: "brackets", question: "2(x - 3) = 10. What is x?", options: ["x = 5", "x = 8", "x = 2", "x = 11"], answer: 1, hint: "Divide both sides by 2 first." },
  { difficulty: "medium", topic: "both-sides", question: "7x + 4 = 4x + 19. What is x?", options: ["x = 3", "x = 5", "x = 15", "x = 4"], answer: 1, hint: "Take 4x from both sides, then take 4 away." },
  { difficulty: "medium", topic: "one-step", question: "x / 3 + 2 = 6. What is x?", options: ["x = 8", "x = 12", "x = 6", "x = 18"], answer: 1, hint: "Take 2 away from both sides first." },
  { difficulty: "medium", topic: "brackets", question: "Simplify: 5(x + 2) - 3x", options: ["2x + 10", "8x + 10", "2x + 2", "5x + 10"], answer: 0, hint: "Multiply out the bracket first: 5x + 10." },
  { difficulty: "medium", topic: "both-sides", question: "3x - 5 = x + 9. What is x?", options: ["x = 2", "x = 4", "x = 7", "x = 14"], answer: 2, hint: "Take x from both sides, then add 5." },
  { difficulty: "medium", topic: "substitution", question: "y = -2x + 10. If x = 3, what is y?", options: ["y = 4", "y = 16", "y = -4", "y = 6"], answer: 0, hint: "Put 3 in place of x: -2 x 3 + 10." },

  // Hard
  { difficulty: "hard", topic: "brackets", question: "Simplify: 4(x - 2) - 3(x + 1)", options: ["x - 11", "x - 5", "x + 11", "7x - 11"], answer: 0, hint: "Multiply out both brackets, then collect the x terms." },
  { difficulty: "hard", topic: "both-sides", question: "2(3x + 1) = 5x + 12. What is x?", options: ["x = 2", "x = 10", "x = 14", "x = 7"], answer: 1, hint: "Multiply out the bracket: 6x + 2 = 5x + 12." },
  { difficulty: "hard", topic: "both-sides", question: "5x - 3 = 2(x + 6). What is x?", options: ["x = 3", "x = 5", "x = 15", "x = 9"], answer: 1, hint: "Multiply out the bracket first: 5x - 3 = 2x + 12." },
  { difficulty: "hard", topic: "fractions", question: "x / 4 + x / 2 = 9. What is x?", options: ["x = 6", "x = 9", "x = 12", "x = 36"], answer: 2, hint: "Write x / 2 as 2x / 4 so both parts have 4 on the bottom." },
  { difficulty: "hard", topic: "brackets", question: "3(x + 2) - 2(x - 5) = 21. What is x?", options: ["x = 5", "x = 9", "x = 11", "x = 13"], answer: 0, hint: "Multiply out both brackets. Watch the minus before 2(x - 5)." },
  { difficulty: "hard", topic: "substitution", question: "2y + 3 = 15 and y = x - 2. What is x?", options: ["x = 4", "x = 6", "x = 8", "x = 10"], answer: 2, hint: "Find y first, then put y into y = x - 2." },
  { difficulty: "hard", topic: "brackets", question: "7 - 2(x - 1) = 3. What is x?", options: ["x = 2", "x = 3", "x = 5", "x = 7"], answer: 1, hint: "Multiply out the bracket: 7 - 2x + 2 = 3." },
  { difficulty: "hard", topic: "both-sides", question: "6(x - 1) = 4(x + 2). What is x?", options: ["x = 3", "x = 5", "x = 7", "x = 14"], answer: 2, hint: "Multiply out both brackets: 6x - 6 = 4x + 8." },

  // More easy
  { difficulty: "easy", topic: "one-step", question: "x + 12 = 20. What is x?", options: ["x = 8", "x = 32", "x = 12", "x = 2"], answer: 0, hint: "Take 12 away from both sides." },
  { difficulty: "easy", topic: "one-step", question: "4x = 28. What is x?", options: ["x = 4", "x = 7", "x = 24", "x = 32"], answer: 1, hint: "Divide both sides by 4." },
  { difficulty: "easy", topic: "one-step", question: "x / 5 = 6. What is x?", options: ["x = 1", "x = 11", "x = 30", "x = 25"], answer: 2, hint: "Multiply both sides by 5." },
  { difficulty: "easy", topic: "one-step", question: "x - 7 = 5. What is x?", options: ["x = 2", "x = 12", "x = 35", "x = 13"], answer: 1, hint: "Add 7 to both sides." },
  { difficulty: "easy", topic: "one-step", question: "15 - x = 9. What is x?", options: ["x = 6", "x = 24", "x = 9", "x = 4"], answer: 0, hint: "Think: what number plus 9 makes 15?" },
  { difficulty: "easy", topic: "like-terms", question: "Simplify: 3x + 5x", options: ["8x", "15x", "8 + x", "2x"], answer: 0, hint: "Add the numbers in front of x: 3 + 5." },
  { difficulty: "easy", topic: "like-terms", question: "Simplify: 7a - 2a", options: ["5a", "9a", "5", "a5"], answer: 0, hint: "Take 2 away from 7." },
  { difficulty: "easy", topic: "like-terms", question: "Simplify: 2x + 3 + 4x", options: ["6x + 3", "9x", "6x + 7", "5x + 3"], answer: 0, hint: "Add the x terms: 2x + 4x. Keep the + 3." },
  { difficulty: "easy", topic: "brackets", question: "Which choice is the same as 2(x + 5)?", options: ["2x + 5", "2x + 10", "x + 10", "2x + 7"], answer: 1, hint: "Multiply the 2 by the x and by the 5." },
  { difficulty: "easy", topic: "brackets", question: "Which choice is the same as 4(x - 1)?", options: ["4x - 1", "4x - 4", "4x + 4", "x - 4"], answer: 1, hint: "Multiply the 4 by the x and by the -1." },
  { difficulty: "easy", topic: "substitution", question: "y = 2x + 1. If x = 4, what is y?", options: ["y = 7", "y = 9", "y = 8", "y = 10"], answer: 1, hint: "Put 4 in place of x: 2 x 4 + 1." },
  { difficulty: "easy", topic: "substitution", question: "y = 10 - x. If x = 3, what is y?", options: ["y = 7", "y = 13", "y = 30", "y = 3"], answer: 0, hint: "Put 3 in place of x: 10 - 3." },
  { difficulty: "easy", topic: "inequalities", question: "Which numbers make x + 2 > 5 true?", options: ["x = 4", "x = 3", "x = 2", "x = 1"], answer: 0, hint: "Take 2 away from both sides: x > 3. Pick the number bigger than 3." },
  { difficulty: "easy", topic: "inequalities", question: "Which numbers make x - 1 < 4 true?", options: ["x = 3", "x = 5", "x = 6", "x = 7"], answer: 0, hint: "Add 1 to both sides: x < 5. Pick the number smaller than 5." },

  // More medium
  { difficulty: "medium", topic: "brackets", question: "Simplify: 3(x + 2) + x", options: ["4x + 6", "3x + 6", "4x + 2", "3x + 8"], answer: 0, hint: "Multiply out: 3x + 6. Then add x." },
  { difficulty: "medium", topic: "brackets", question: "Which choice is the same as 5(x - 2)?", options: ["5x - 2", "5x - 10", "5x + 10", "x - 10"], answer: 1, hint: "Multiply the 5 by the x and by the -2." },
  { difficulty: "medium", topic: "brackets", question: "2(x + 3) = 14. What is x?", options: ["x = 4", "x = 7", "x = 5", "x = 8"], answer: 0, hint: "Divide both sides by 2 first." },
  { difficulty: "medium", topic: "both-sides", question: "5x + 2 = 3x + 10. What is x?", options: ["x = 2", "x = 4", "x = 6", "x = 12"], answer: 1, hint: "Take 3x from both sides, then take 2 away." },
  { difficulty: "medium", topic: "both-sides", question: "4x - 3 = x + 12. What is x?", options: ["x = 3", "x = 5", "x = 15", "x = 9"], answer: 1, hint: "Take x from both sides, then add 3." },
  { difficulty: "medium", topic: "one-step", question: "x / 2 - 3 = 5. What is x?", options: ["x = 4", "x = 8", "x = 16", "x = 13"], answer: 2, hint: "Add 3 to both sides first." },
  { difficulty: "medium", topic: "one-step", question: "3x + 4 = 19. What is x?", options: ["x = 5", "x = 7", "x = 15", "x = 3"], answer: 0, hint: "Take 4 away from both sides first." },
  { difficulty: "medium", topic: "fractions", question: "x / 2 + x / 4 = 6. What is x?", options: ["x = 4", "x = 8", "x = 12", "x = 24"], answer: 1, hint: "Write x / 2 as 2x / 4. Then add: 3x / 4 = 6." },
  { difficulty: "medium", topic: "fractions", question: "x / 3 = x / 6 + 2. What is x?", options: ["x = 6", "x = 12", "x = 18", "x = 4"], answer: 1, hint: "Write x / 3 as 2x / 6, then take x / 6 from both sides." },
  { difficulty: "medium", topic: "substitution", question: "y = 4x. If x = 3, what is y?", options: ["y = 7", "y = 12", "y = 34", "y = 43"], answer: 1, hint: "Put 3 in place of x: 4 x 3." },
  { difficulty: "medium", topic: "like-terms", question: "Simplify: 5x - 2 + 3x + 7", options: ["8x + 5", "8x + 9", "2x + 5", "8x - 5"], answer: 0, hint: "Collect the x terms, then the numbers." },
  { difficulty: "medium", topic: "like-terms", question: "Simplify: 6a + 4b - 2a - b", options: ["4a + 3b", "4a + 5b", "8a + 3b", "4a + 3"], answer: 0, hint: "Collect the a terms, then the b terms." },
  { difficulty: "medium", topic: "inequalities", question: "Which numbers make 2x > 8 true?", options: ["x = 2", "x = 4", "x = 5", "x = 1"], answer: 2, hint: "Divide both sides by 2: x > 4. Pick the number bigger than 4." },
  { difficulty: "medium", topic: "inequalities", question: "Which numbers make x + 3 \u2265 6 true?", options: ["x = 3", "x = 2", "x = 1", "x = 0"], answer: 0, hint: "Take 3 away from both sides: x \u2265 3. The number 3 itself counts." },

  // More hard
  { difficulty: "hard", topic: "brackets", question: "Simplify: 3(x + 4) - 2(x + 1)", options: ["x + 10", "x + 14", "5x + 10", "x + 2"], answer: 0, hint: "Multiply out both brackets: 3x + 12 - 2x - 2." },
  { difficulty: "hard", topic: "brackets", question: "2(x - 3) = 3(x - 5). What is x?", options: ["x = 6", "x = 9", "x = 21", "x = 3"], answer: 1, hint: "Multiply out: 2x - 6 = 3x - 15." },
  { difficulty: "hard", topic: "both-sides", question: "4(x + 1) = 2x + 14. What is x?", options: ["x = 3", "x = 5", "x = 9", "x = 7"], answer: 1, hint: "Multiply out the bracket first: 4x + 4 = 2x + 14." },
  { difficulty: "hard", topic: "both-sides", question: "7x - 4 = 3x + 16. What is x?", options: ["x = 3", "x = 4", "x = 5", "x = 6"], answer: 2, hint: "Take 3x from both sides, then add 4." },
  { difficulty: "hard", topic: "fractions", question: "x / 2 + 3 = x - 2. What is x?", options: ["x = 5", "x = 10", "x = 6", "x = 2"], answer: 1, hint: "Take x / 2 from both sides, then add 2: 5 = x / 2." },
  { difficulty: "hard", topic: "fractions", question: "2x / 3 = x / 2 + 1. What is x?", options: ["x = 2", "x = 3", "x = 6", "x = 12"], answer: 2, hint: "Use 6 on the bottom: 4x / 6 = 3x / 6 + 1." },
  { difficulty: "hard", topic: "fractions", question: "x / 4 + x / 3 = 7. What is x?", options: ["x = 7", "x = 12", "x = 14", "x = 21"], answer: 1, hint: "Use 12 on the bottom: 3x / 12 + 4x / 12 = 7." },
  { difficulty: "hard", topic: "substitution", question: "y = 2x + 3 and y = 11. What is x?", options: ["x = 4", "x = 7", "x = 5", "x = 8"], answer: 0, hint: "Put 11 in place of y: 11 = 2x + 3." },
  { difficulty: "hard", topic: "substitution", question: "y = x / 2 + 1. If y = 6, what is x?", options: ["x = 10", "x = 12", "x = 6", "x = 5"], answer: 0, hint: "Put 6 in place of y: 6 = x / 2 + 1." },
  { difficulty: "hard", topic: "like-terms", question: "Simplify: 3(2x + 1) - (x - 4)", options: ["5x + 7", "5x - 1", "7x + 7", "5x + 1"], answer: 0, hint: "Multiply out: 6x + 3 - x + 4." },
  { difficulty: "hard", topic: "like-terms", question: "Simplify: 4x - 3 + 2(x - 5)", options: ["6x - 13", "6x - 8", "4x - 13", "6x + 13"], answer: 0, hint: "Multiply out: 4x - 3 + 2x - 10." },
  { difficulty: "hard", topic: "inequalities", question: "Which numbers make 3x - 1 < 8 true?", options: ["x = 2", "x = 3", "x = 4", "x = 5"], answer: 0, hint: "Add 1 to both sides, then divide by 3: x < 3." },
  { difficulty: "hard", topic: "inequalities", question: "Which numbers make 2x + 5 \u2265 11 true?", options: ["x = 3", "x = 2", "x = 1", "x = 0"], answer: 0, hint: "Take 5 away from both sides, then divide by 2." },
];

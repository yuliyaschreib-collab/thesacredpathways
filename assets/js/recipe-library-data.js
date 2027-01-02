// Index of the twenty public recipe pages. Amounts are for one full batch.
// Each ingredient is [name, quantity or range, unit, note]. A null quantity is unmeasured.
export const recipes = [
  {
    id: 'apple-cranberry-vegetarian-stuffing', name: 'Apple & Cranberry Vegetarian Stuffing',
    country: 'United States', kind: 'Side', method: 'Baked', time: 'About 1 hour 25 minutes', serves: 'About 10 portions',
    vegan: 'No. Butter.', ekadashi: 'No. Bread.', prasad: 'Check the sausage and the stock for garlic and onion.',
    ingredients: [
      ['Bread cubes',450,'g','dry'], ['Vegetarian sausage',[800,900],'g'], ['Celery',4,'stalk'], ['Apples',2],
      ['Cranberries',[180,200],'g'], ['Butter',100,'g'], ['Vegetable stock',[350,450],'g'],
      ['Sage'], ['Thyme'], ['Salt'], ['Black pepper']
    ]
  },
  {
    id: 'autumn-vegetable-wellington', name: 'Autumn Vegetable Wellington',
    country: 'England', kind: 'Main course', method: 'Baked', time: 'About 1 hour 35 minutes', serves: '3 logs, 10 to 12 portions',
    vegan: 'Choose vegan pastry, vegan mince, oil and plant milk.', ekadashi: 'No. Puff pastry and vegetarian mince.', prasad: 'No. Mushrooms.',
    ingredients: [
      ['Mushrooms',1000,'g'], ['Sweet potatoes',600,'g'], ['Vegetarian mince',[500,600],'g'],
      ['Chestnuts',300,'g','cooked'], ['Puff pastry',3,'sheet'], ['Sage'], ['Thyme'], ['Nutmeg',null,'','a pinch'],
      ['Butter',null,'','or oil for cooking'], ['Milk',null,'','or plant milk for brushing'], ['Salt'], ['Black pepper']
    ]
  },
  {
    id: 'besan-ki-burfi', name: 'Besan Ki Burfi', sweet: true,
    country: 'India', kind: 'Dessert', method: 'Stovetop', time: 'About 51 minutes, plus 4 hours in the fridge', serves: 'About 34 pieces',
    vegan: 'No. Ghee and condensed milk.', ekadashi: 'No. Chickpea flour and semolina.', prasad: 'Yes.',
    ingredients: [
      ['Chickpea flour',300,'g'], ['Condensed milk',370,'g'], ['Ghee',200,'g'], ['Almond flour',100,'g'],
      ['Semolina',2,'tbsp'], ['Ground cardamom',3,'tsp'], ['Pistachios',null,'','to decorate']
    ]
  },
  {
    id: 'chickpea-flour-french-toast', name: 'Chickpea Flour French Toast', sweet: true,
    kind: 'Breakfast', method: 'Pan fried', time: 'About 20 minutes', quick: true, serves: '2 servings, 2 slices each',
    vegan: 'Yes.', ekadashi: 'No. Bread and chickpea flour.', prasad: 'Check the bread and other ingredients. Best eaten hot.',
    ingredients: [
      ['Vegan bread',4,'slice'], ['Almond milk',180,'ml'], ['Chickpea flour',22,'g'], ['Vegan butter',1,'tbsp'],
      ['Vanilla',1,'tsp'], ['Ground cinnamon',0.5,'tsp'], ['Salt',null,'','a pinch'],
      ['Berries',null,'','or banana, to serve'], ['Maple syrup',null,'','to serve'], ['Plant yogurt',null,'','to serve']
    ]
  },
  {
    id: 'chocolate-chip-cookies', name: 'Chocolate Chip Cookies', sweet: true,
    country: 'United States', kind: 'Dessert', method: 'Baked', time: 'About 1 hour 15 minutes, including chilling', serves: '24 medium or 30 small cookies',
    vegan: 'No. Butter and yogurt.', ekadashi: 'No. Whole wheat flour.', prasad: 'Yes.',
    ingredients: [
      ['Whole wheat flour',210,'g'], ['Sugar',150,'g'], ['Butter',140,'g'], ['Dark chocolate chips',120,'g'],
      ['Yogurt',45,'g'], ['Vanilla',0.5,'tsp'], ['Baking powder',0.5,'tsp'], ['Baking soda',0.25,'tsp'], ['Salt',0.25,'tsp']
    ]
  },
  {
    id: 'coconut-ladoo', name: 'Coconut Ladoo', sweet: true,
    country: 'India', kind: 'Dessert', method: 'Stovetop', time: 'About 30 minutes', quick: true, serves: 'About 36 small ladoos',
    vegan: 'No. Milk, milk powder and ghee.', ekadashi: 'Yes. Check the milk powder for starch.', prasad: 'Yes.',
    ingredients: [
      ['Desiccated coconut',400,'g','including 50 g for coating'], ['Milk powder',180,'g'], ['Sugar',150,'g'],
      ['Milk',250,'g'], ['Ghee',30,'g'], ['Ground cardamom',0.5,'tsp']
    ]
  },
  {
    id: 'eggless-corn-souffle', name: 'Eggless Corn Soufflé',
    country: 'United States', kind: 'Side', method: 'Baked', time: 'About 1 hour 10 minutes', serves: 'About 10 portions',
    vegan: 'No. Butter.', ekadashi: 'No. Corn, cornmeal and flour.', prasad: 'Yes.',
    ingredients: [
      ['Cream style corn',2,'can','425 g each'], ['Sweet corn',2,'can','425 g each'], ['Butter',226,'g'],
      ['Plain flour',160,'g'], ['Cornmeal',150,'g'], ['Sugar',76,'g'], ['Baking powder',24,'g'], ['Salt',3,'g']
    ]
  },
  {
    id: 'eggless-pumpkin-pie', name: 'Eggless Pumpkin Pie', sweet: true,
    country: 'United States', kind: 'Dessert', method: 'Baked', time: 'About 1 hour 40 minutes, plus time to chill', serves: 'One 28 cm pie',
    vegan: 'No. Condensed milk.', ekadashi: 'No. Pie crust and cornstarch.', prasad: 'Yes.',
    ingredients: [
      ['Pie crust',1,'','28 cm'], ['Pumpkin purée',425,'g'], ['Condensed milk',320,'g'], ['Cornstarch',21,'g'],
      ['Water',28,'g'], ['Brown sugar',13,'g'], ['Pumpkin pie spice',10,'g'], ['Vanilla',1,'tsp'], ['Salt',0.25,'tsp']
    ]
  },
  {
    id: 'farinata', name: 'Farinata',
    country: 'Italy', kind: 'Main course, Appetizer', method: 'Baked', time: 'About 45 minutes, plus 8 to 12 hours of rest', serves: '4 light meals or 8 appetizers',
    vegan: 'Yes. Choose pesto without cheese and a vegan ham.', ekadashi: 'No. Chickpea flour.', prasad: 'Check the pesto and ham for garlic and onion.',
    ingredients: [
      ['Chickpea flour',150,'g'], ['Water',450,'g'], ['Olive oil',30,'g','plus some for the pan'], ['Salt',3,'g'],
      ['Pesto',null,'','to serve'], ['Vegan ham',null,'','to serve'], ['Basil',null,'','to serve']
    ]
  },
  {
    id: 'homemade-condensed-milk', name: 'Homemade Condensed Milk', sweet: true,
    kind: 'Basics', method: 'Stovetop', time: 'About 12 minutes, plus time to cool', serves: 'One small jar',
    vegan: 'No. Milk powder and butter.', ekadashi: 'Yes. Check the milk powder for starch.', prasad: 'It is a base for other sweets.',
    ingredients: [['Milk powder',110,'g'], ['Sugar',180,'g'], ['Water',125,'g'], ['Butter',40,'g'], ['Salt',null,'','a pinch']]
  },
  {
    id: 'kimchi-cheese-sourdough-toast', name: 'Kimchi & Cheese Sourdough Toast',
    country: 'Korea', kind: 'Breakfast', method: 'Pan fried', time: 'About 15 minutes', quick: true, serves: '2 servings, 2 toasts each',
    vegan: 'No. Mozzarella.', ekadashi: 'No. Sourdough bread.', prasad: 'No. The kimchi contains garlic.',
    ingredients: [
      ['Sourdough bread',4,'slice'], ['Vegan kimchi',120,'g'], ['Mozzarella',100,'g'], ['Za’atar',2,'tsp'],
      ['Olive oil',2,'tsp'], ['Green salad',null,'','to serve']
    ]
  },
  {
    id: 'lime-pistachio-bars', name: 'Lime and Pistachio Bars', sweet: true,
    kind: 'Dessert', method: 'No cook', time: '20 minutes, plus about 2 hours in the fridge', serves: '8 bars or 12 small pieces',
    vegan: 'Yes.', ekadashi: 'Yes. Check the white chocolate for soy and grain.', prasad: 'Matcha is a tea, and some temples avoid tea.',
    ingredients: [
      ['Medjool dates',220,'g'], ['Pistachios',100,'g','including 10 g for the topping'], ['Vegan white chocolate',80,'g'],
      ['Almonds',35,'g'], ['Walnuts',30,'g'], ['Cashews',25,'g'], ['Limes',2,'','zest and juice'],
      ['Matcha powder',1,'tsp'], ['Raspberry powder',4,'g'], ['Coconut oil',0.5,'tsp'], ['Salt',null,'','a pinch']
    ]
  },
  {
    id: 'maple-sugar-pie', name: 'Maple Sugar Pie', sweet: true,
    country: 'Canada', kind: 'Dessert', method: 'Baked', time: 'About 1 hour', serves: 'One 28 cm pie',
    vegan: 'No. Cream.', ekadashi: 'No. Pie crust, flour and cornstarch.', prasad: 'Yes.',
    ingredients: [
      ['Pie crust',1,'','28 cm'], ['Whipping cream',375,'g'], ['Brown sugar',210,'g'], ['Maple syrup',165,'g'],
      ['Plain flour',40,'g'], ['Cornstarch',16,'g'], ['Salt',null,'','a pinch']
    ]
  },
  {
    id: 'mauritian-napolitaines', name: 'Mauritian Napolitaines', sweet: true,
    country: 'Mauritius', kind: 'Dessert', method: 'Baked', time: '25 to 30 minutes to prepare, 16 minutes per batch, 30 minutes to cool and 2 to 3 hours for the icing to set', serves: 'The number of cookies depends on the size of your cutter.',
    vegan: 'No. Butter.', ekadashi: 'No. Whole wheat flour.', prasad: 'Yes.',
    ingredients: [
      ['Whole wheat flour',300,'g'], ['Sugar',300,'g'], ['Butter',210,'g'], ['Strawberry jam',75,'g'],
      ['Water',52.5,'g'], ['Pink food coloring',[7,8],'drop']
    ]
  },
  {
    id: 'olivye', name: 'Olivye (Russian Salad)', aliases: 'Olivier',
    country: 'Russia', kind: 'Salad', method: 'Boiled', time: 'About 1 hour, plus time to cool', serves: '6 to 8 side servings',
    vegan: 'Yes.', ekadashi: 'No. Green peas and vegan sausage.', prasad: 'Check the vegan sausage for garlic and onion.',
    ingredients: [
      ['Potatoes',400,'g'], ['Carrots',150,'g'], ['Vegan sausage',300,'g'], ['Pickles',[200,250],'g'],
      ['Green peas',[200,250],'g'], ['Vegan mayonnaise',[120,200],'g'], ['Mustard',1,'tsp','optional'], ['Dill'], ['Salt'], ['Black pepper']
    ]
  },
  {
    id: 'pod-shuboy', name: 'Pod Shuboy (Layered Salad)', aliases: 'aubergine beetroot',
    country: 'Russia', kind: 'Salad', method: 'Boiled, Pan fried', time: 'About 1 hour, plus at least 2 hours in the fridge', serves: '6 side servings',
    vegan: 'Yes.', ekadashi: 'No. Soy sauce and tofu.', prasad: 'Yes.',
    ingredients: [
      ['Eggplant',[300,400],'g'], ['Potatoes',3,'medium'], ['Carrots',2,'medium'], ['Beets',[300,400],'g'],
      ['Vegan mayonnaise',[200,250],'g'], ['Nori',2,'sheet'], ['Soy sauce',3,'tbsp'], ['Lemon juice',2,'tbsp'],
      ['Vegetable oil',[1,2],'tbsp'], ['Firm tofu',[60,80],'g','optional'], ['Saffron',null,'','a few threads, optional'],
      ['Water',1,'tsp','for the optional topping'], ['Salt'], ['Black pepper']
    ]
  },
  {
    id: 'savory-black-chia-caviar', name: 'Savory Black Chia Caviar', aliases: 'tamari',
    kind: 'Appetizer', method: 'No cook', time: '10 minutes, then 2 to 4 hours in the fridge', serves: 'About 20 small portions',
    vegan: 'Yes.', ekadashi: 'No. Soy sauce.', prasad: 'Yes.',
    ingredients: [
      ['Black chia seeds',110,'g'], ['Water',330,'g'], ['Soy sauce',55,'g'], ['Lemon juice',18,'g'], ['Olive oil',18,'g'],
      ['Nori',[1.5,2],'tsp','crushed, optional'], ['Smoked paprika',0.5,'tsp','optional'], ['Black pepper',null,'','a pinch']
    ]
  },
  {
    id: 'smoky-mexican-tortilla-soup', name: 'Smoky Mexican Tortilla Soup',
    country: 'Mexico', kind: 'Soup', method: 'Stovetop', time: 'About 30 to 45 minutes', serves: '4 to 6 portions',
    vegan: 'No. Mozzarella and sour cream.', ekadashi: 'No. Black beans, sweet corn and tortillas.', prasad: 'No. Garlic.',
    ingredients: [
      ['Canned tomatoes',800,'g'], ['Vegetable stock',250,'ml'], ['Water',500,'ml'], ['Black beans',1,'can'],
      ['Sweet corn',1,'can'], ['Jalapeños',0.25,'can'], ['Mozzarella',140,'g'], ['Avocado',1], ['Limes',1],
      ['Chipotle chili powder',[1,1.5],'tsp'], ['Ground cumin',[0.5,1],'tsp'], ['Garlic powder',0.5,'tsp'], ['Vegetable oil',15,'g'],
      ['Sour cream',null,'','to serve'], ['Cilantro',null,'','to serve'], ['Tortillas',null,'','to serve'], ['Salt']
    ]
  },
  {
    id: 'vegan-echpochmak', name: 'Vegan Echpochmak', aliases: 'courgette',
    country: 'Tatarstan', kind: 'Main course', method: 'Baked', time: 'About 2 to 2½ hours', serves: '24 medium pies',
    vegan: 'Yes.', ekadashi: 'No. Wheat flour.', prasad: 'No. Mushrooms.',
    ingredients: [
      ['Plain flour',800,'g'], ['Potatoes',700,'g'], ['Mushrooms',600,'g'], ['Zucchini',360,'g'], ['Plant yogurt',400,'g'],
      ['Vegan butter',180,'g','plus some for brushing'], ['Almond milk',100,'g'], ['Vegetable stock',[0,120],'ml'],
      ['Sunflower oil',2,'tbsp'], ['Baking powder',12,'g'], ['Salt',18,'g'], ['Sugar',2,'tsp'],
      ['Black pepper',1,'tsp'], ['Khmeli suneli'], ['Ground cumin']
    ]
  },
  {
    id: 'vegetarian-raclette', name: 'Vegetarian Raclette', aliases: 'courgette Swiss',
    country: 'Switzerland', kind: 'Main course', method: 'Boiled, Grilled', time: 'About 40 minutes, then the cheese melts at the table', serves: '2 generous servings',
    vegan: 'No. Raclette cheese.', ekadashi: 'No. Sourdough bread.', prasad: 'No. Mushrooms.',
    ingredients: [
      ['Raclette cheese',400,'g'], ['Potatoes',400,'g'], ['Mushrooms',200,'g'], ['Zucchini',150,'g'], ['Sourdough bread',100,'g'],
      ['Pickles',80,'g'], ['Bell pepper',1,'small'], ['Olive oil',1,'tbsp'], ['Thyme'], ['Smoked paprika'], ['Salt'], ['Black pepper']
    ]
  }
];

export const rules = {vegan:'Vegan', ekadashi:'Ekadashi', prasad:'Prasad', quick:'30 minutes or less'};
export const matchesRule = (r,rule) => rule === 'quick' ? !!r.quick : r[rule].startsWith('Yes.');
export const collections = ['Savory Vegetarian','Sweets & Festive Treats'];
export const slug = r => '../food/' + (r.sweet ? 'sweets-and-festive-treats/' : 'savory-vegetarian/') + r.id + '.html';
export const picture = r => r.id === 'chocolate-chip-cookies'
  ? '../food/sweets-and-festive-treats/assets/chocolate-chip-cookies.webp'
  : '../assets/img/food/illustrations/' + r.id + '.webp';
export const book = r => collections[Number(!!r.sweet)];
const normalize = str => str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'').replace(/[-&]/g,' ');
export function matches(r,query) {
  const index = normalize([r.name, r.country, book(r), r.kind, r.method, r.aliases,
    ...r.ingredients.map(i => i[0])].join(' '));
  return normalize(query).trim().split(/\s+/).every(w => index.includes(w));
}

// Use local calendar days throughout, including across daylight saving changes.
export function dayKey(d) {
  const pad = n => String(n).padStart(2,'0');
  return [String(d.getFullYear()).padStart(4,'0'), pad(d.getMonth()+1), pad(d.getDate())].join('-');
}
export function dateOf(day) { return new Date(day+'T12:00:00'); }
export function after(day,n) {
  const d = dateOf(day);
  d.setDate(d.getDate()+n);
  return dayKey(d);
}
export function calendar(month) {
  const day = month.slice(0,7)+'-01';
  const offset = (dateOf(day).getDay()+6)%7;
  const next = dateOf(day);
  next.setMonth(next.getMonth()+1,0);
  const size = Math.ceil((offset+next.getDate())/7)*7;
  return Array.from({length:size},(_,i) => after(day,i-offset));
}
export const meals = ['Breakfast','Lunch','Dinner'];
export function sample(today) {
  const plan = [];
  function add(offset, meal, ...items) {
    for (const item of items) {
      const recipe = recipes.find(r=>r.id===item);
      plan.push({day:after(today,offset),meal,recipe,name:recipe?.name || item});
    }
  }
  add(-3,0,'chickpea-flour-french-toast');
  add(0,2,'smoky-mexican-tortilla-soup');
  add(1,0,'kimchi-cheese-sourdough-toast');
  add(1,1,'Rice and dal');
  add(3,2,'vegetarian-raclette');
  add(5,1,'farinata','Tomato salad','coconut-ladoo');
  add(7,0,'chickpea-flour-french-toast');
  add(8,2,'Vegetable curry');
  add(9,1,'vegan-echpochmak','pod-shuboy');
  add(11,2,'smoky-mexican-tortilla-soup');
  add(14,1,'autumn-vegetable-wellington','apple-cranberry-vegetarian-stuffing');
  add(16,2,'farinata');
  add(18,1,'Rice and dal');
  add(20,1,'lime-pistachio-bars');
  add(22,2,'vegetarian-raclette');
  return {plan,skipped:new Set([after(today,2)]),fasts:new Set()};
}

const groups = {
  'Vegetables, fruit and herbs': 'Celery|Apples|Cranberries|Sage|Thyme|Mushrooms|Sweet potatoes|Chestnuts|Berries|Basil|Green salad|Limes|Potatoes|Carrots|Dill|Eggplant|Beets|Lemon juice|Avocado|Cilantro|Zucchini|Bell pepper',
  'Chilled': 'Butter|Vegetarian sausage|Vegetarian mince|Puff pastry|Milk|Ghee|Almond milk|Vegan butter|Plant yogurt|Yogurt|Pie crust|Vegan kimchi|Mozzarella|Whipping cream|Vegan sausage|Firm tofu|Sour cream|Raclette cheese|Vegan ham',
  'Bread': 'Bread cubes|Vegan bread|Sourdough bread|Tortillas',
  'Flour, sugar and baking': 'Chickpea flour|Almond flour|Semolina|Whole wheat flour|Sugar|Dark chocolate chips|Baking powder|Baking soda|Desiccated coconut|Milk powder|Plain flour|Cornmeal|Cornstarch|Brown sugar|Vanilla|Raspberry powder|Vegan white chocolate|Pink food coloring',
  'Cans, jars and cartons': 'Vegetable stock|Condensed milk|Maple syrup|Cream style corn|Sweet corn|Pumpkin purée|Pesto|Strawberry jam|Pickles|Green peas|Vegan mayonnaise|Mustard|Canned tomatoes|Black beans|Jalapeños|Nori',
  'Nuts, seeds and dried fruit': 'Almonds|Walnuts|Cashews|Medjool dates|Pistachios|Black chia seeds',
  'Oils and sauces': 'Olive oil|Sunflower oil|Vegetable oil|Coconut oil|Soy sauce',
  'Spices': 'Nutmeg|Ground cardamom|Ground cinnamon|Pumpkin pie spice|Za’atar|Matcha powder|Saffron|Smoked paprika|Ground cumin|Chipotle chili powder|Garlic powder|Khmeli suneli',
  'You may have these at home': 'Water|Salt|Black pepper'
};
export const aisles = Object.keys(groups);
const aisleOf = new Map(aisles.flatMap(k=>groups[k].split('|').map(name=>[name,k])));

function number(n) {
  const fraction = {0.25:'¼',0.5:'½',0.75:'¾'}[n%1];
  return fraction ? (Math.floor(n)||'')+fraction : String(n);
}
function quantity(min,max,unit) {
  const value = min === max ? number(min) : (min === 0 ? 'up to ' : number(min)+' to ')+number(max);
  if (['can','sheet','slice','stalk','drop'].includes(unit) && max>1) unit+='s';
  return (value+' '+unit).trim();
}
export function amount([,q,unit='',note]) {
  if (q == null) return note || 'to taste';
  const [lo,hi]=Array.isArray(q)?q:[q,q];
  const label=unit==='g' && lo===hi && hi===1000 ? '1 kg' : quantity(lo,hi,unit);
  return note ? label+', '+note : label;
}

// Only combine matching units. A spoonful of salt is never added to grams.
export function groceries(state, today, week) {
  const items = new Map(), custom = new Set();
  let batches=0;
  const end=after(today,7);
  for (const {day,recipe,name} of state.plan) {
    if (state.skipped.has(day) || day<today || (week && day>=end)) continue;
    if (!recipe) {custom.add(name);continue;}
    batches++;
    for (const [food,q,unit='',note] of recipe.ingredients) {
      if (!items.has(food)) items.set(food,{food,aisle:aisleOf.get(food)||'Other',units:new Map(),notes:new Set(),dishes:new Set()});
      const row = items.get(food);
      row.dishes.add(name);
      if (q==null) { row.notes.add(note||'to taste');continue; }
      const [low,high] = Array.isArray(q)?q:[q,q];
      const [a,b] = row.units.get(unit)||[0,0];
      row.units.set(unit,[a+low,b+high]);
    }
  }
  const rows = [...items.values()].map(({food,aisle,units,notes,dishes})=>{
    const parts=[...units].map(([u,[a,b]]) => quantity(a,b,u));
    const total=[parts.join(' + '),...notes].filter(Boolean).join(', ');
    return {food,aisle,total,dishes:[...dishes],key:food+'|'+total};
  });
  return {rows,batches,custom:[...custom]};
}

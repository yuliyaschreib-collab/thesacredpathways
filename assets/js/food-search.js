/* On-page recipe search, shared by all Food category and recipe pages.
   Static index: only existing published recipes. No tracking or external services. */
(() => {
  "use strict";
  const recipes = [
    {"title": "Vegetarian Raclette", "url": "food/savory-vegetarian/vegetarian-raclette.html", "category": "Savory Vegetarian", "keywords": "raclette Swiss cheese vegetarian potatoes potato sourdough pickles cornichons mushrooms zucchini courgette bell pepper asparagus cherry tomatoes tabletop grill non-animal microbial rennet"},
    {"title": "Lime and Pistachio Bars with Raspberry White Chocolate", "url": "food/sweets-and-festive-treats/lime-pistachio-bars.html", "category": "Sweets & Festive Treats", "keywords": "dates Medjool pistachios almonds walnuts cashews mixed nuts lime matcha raspberry white chocolate vegan no-bake bars balls"},
    {"title": "Vegan Echpochmak", "url": "food/savory-vegetarian/vegan-echpochmak.html", "category": "Savory Vegetarian", "keywords": "echpochmak echpochmack etchpochmak ochpochmak өчпочмак эчпочмак vegan Tatar triangle pies triangular pastry potato mushroom mushrooms zucchini courgette courgettes khmeli-suneli cumin yogurt yoghurt Thermomix hand"},
    {"title": "Olivye (Russian Salad)", "url": "food/savory-vegetarian/olivye.html", "category": "Savory Vegetarian", "keywords": "olivier olive olivie olivye olivje салат оливье русский салат vegan Russian salad potatoes carrots green peas dill pickles vegan kolbasa sausage smoked tofu plant yogurt mayonnaise sour cream"},
    {"title": "Pod Shuboy (Vegan Russian Layered Salad)", "url": "food/savory-vegetarian/pod-shuboy.html", "category": "Savory Vegetarian", "keywords": "pod shuboi shuboy shuboj shuba seledka selyodka под шубой шуба селёдка селедка vegan Russian layered beet salad herring aubergine eggplant nori beetroot saffron tofu"},
    {"title": "Chickpea Flour French Toast", "url": "food/sweets-and-festive-treats/chickpea-flour-french-toast.html", "category": "Sweets & Festive Treats", "keywords": "vegan eggless breakfast brunch gram flour besan almond milk cinnamon vanilla berries banana maple syrup sourdough"},
    {
      title: "Kimchi and Cheese Sourdough Toast with Za'atar",
      url: "food/savory-vegetarian/kimchi-cheese-sourdough-toast.html",
      category: "Savory Vegetarian",
      keywords: "kimchi cheese sourdough toast zaatar za’atar vegetarian mozzarella vegan fermented Korean Middle Eastern savory breakfast air fryer pan salad"
    },
    {
      title: "Farinata",
      url: "food/savory-vegetarian/farinata.html",
      category: "Savory Vegetarian",
      keywords: "Italian Ligurian chickpea flatbread pesto vegan ham fresh basil farinata cecina torta di ceci gluten-free oven Thermomix"
    },
    {
      title: "Smoky Mexican Tortilla Soup",
      url: "food/savory-vegetarian/smoky-mexican-tortilla-soup.html",
      category: "Savory Vegetarian",
      keywords: "vegetarian Mexican tortilla soup tomato black beans corn chipotle cumin jalapeno avocado mozzarella sour cream no onion Thermomix"
    },
    {
      title: "Savory Black Chia Caviar",
      url: "food/savory-vegetarian/savory-black-chia-caviar.html",
      category: "Savory Vegetarian",
      keywords: "vegetarian caviar chia seeds black savory appetizer blini tamari soy sauce nori lemon vegan"
    },
    {
      title: "Mauritian Napolitaines",
      url: "food/sweets-and-festive-treats/mauritian-napolitaines.html",
      category: "Sweets & Festive Treats",
      keywords: "Mauritius Mauritian Napolitaines napolitaine whole wheat atta strawberry jam pink icing sugar shortbread butter cookies sandwich Thermomix eggless"
    },
    {
      title: "Coconut Ladoo",
      url: "food/sweets-and-festive-treats/coconut-ladoo.html",
      category: "Sweets & Festive Treats",
      keywords: "coconut ladoos laddoo festive indian dessert prasad milk powder cardamom thermomix"
    },
    {
      title: "Besan Ki Burfi",
      url: "food/sweets-and-festive-treats/besan-ki-burfi.html",
      category: "Sweets & Festive Treats",
      keywords: "besan barfi burfi chickpea flour ghee pistachio indian dessert sweet thermomix"
    },
    {
      title: "Homemade Condensed Milk",
      url: "food/sweets-and-festive-treats/homemade-condensed-milk.html",
      category: "Sweets & Festive Treats",
      keywords: "sweetened condensed milk powdered milk kitchen basics sugar diabliss thermomix"
    },
    {
      title: "Chocolate Chip Cookies",
      url: "food/sweets-and-festive-treats/chocolate-chip-cookies.html",
      category: "Sweets & Festive Treats",
      keywords: "eggless chocolate chip cookies oven baking wheat flour butter dessert sweet"
    }
  ];
  const normalize = s => (s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").trim();
  const search = raw => {
    const terms = normalize(raw).split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return recipes.map(item => {
      const hay = normalize(item.title+" "+item.category+" "+item.keywords);
      const matched = terms.every(term => hay.includes(term));
      const score = terms.reduce((n,t)=>n+(normalize(item.title).includes(t)?3:0),0);
      return {item,matched,score};
    }).filter(x=>x.matched).sort((a,b)=>b.score-a.score).map(x=>x.item);
  };
  document.querySelectorAll("form.food-search").forEach(form => {
    const input=form.querySelector('input[type="search"]');
    const results=form.querySelector(".food-search__results");
    const root=form.getAttribute("data-root") || "../";
    if(!input || !results) return;
    const label=form.querySelector("label.food-search__label");
    if(label)label.setAttribute("for",input.id);
    const draw=() => {
      const q=input.value.trim();
      results.replaceChildren();
      if(!q){results.hidden=true;form.classList.remove("is-open");return [];}
      const matched=search(q);
      const heading=document.createElement("div");
      heading.className="food-search__count";
      heading.textContent=matched.length===0 ? "No matching recipes yet." : (matched.length===1?"1 recipe":" "+matched.length+" recipes");
      results.append(heading);
      for(const r of matched){
        const a=document.createElement("a");
        a.href=root+r.url;
        a.className="food-search__match";
        const title=document.createElement("strong");title.textContent=r.title;
        const category=document.createElement("span");category.textContent=r.category;
        a.append(title,category);results.append(a);
      }
      results.hidden=false;form.classList.add("is-open");
      return matched;
    };
    input.addEventListener("input",draw);
    form.addEventListener("submit",event => {
      event.preventDefault();
      const matches=draw();
      if(matches.length)window.location.assign(root+matches[0].url);
      else input.focus();
    });
    input.addEventListener("keydown",event => {
      if(event.key==="Escape"){input.value="";draw();input.blur();}
    });
    document.addEventListener("click",event => {
      if(!form.contains(event.target)){results.hidden=true;form.classList.remove("is-open");}
    });
  });
})();
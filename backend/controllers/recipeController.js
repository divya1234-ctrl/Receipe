import Groq from "groq-sdk";
import { GoogleGenAI } from "@google/genai";

export const buildRecipeFromIngredients = (ingredients) => {
  const items = ingredients
    .split(/[,\n]/)
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  if (items.length === 0) {
    return "Please enter at least one ingredient to generate a recipe.";
  }

  const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);
  const formattedItems = items.map(capitalize);
  const mainIngredient = formattedItems[0];
  const list = formattedItems.join(", ");

  const lower = items.join(" ");
  const hasEgg = lower.includes("egg");
  const hasRice = lower.includes("rice");
  const hasPasta = lower.includes("pasta") || lower.includes("noodle") || lower.includes("maggie") || lower.includes("maggi");
  const hasChicken = lower.includes("chicken");
  const hasGarlic = lower.includes("garlic");

  // Pick random themes and variations every time function is invoked
  const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const styles = [
    {
      prefix: "Tuscan Garlic Butter",
      suffix: "Sauté",
      desc: "An aromatic Italian-inspired dish infused with rich garlic, golden butter, and herbs.",
      prep: "8 mins",
      cook: "12 mins",
      extraTip: "Finish with a squeeze of fresh lemon juice or a pinch of parmesan cheese."
    },
    {
      prefix: "Smoky Street-Style",
      suffix: "Toss",
      desc: "A bold, high-heat pan-tossed creation bursting with smoky aromas and savory seasonings.",
      prep: "5 mins",
      cook: "10 mins",
      extraTip: "A splash of soy sauce or hot chili oil adds a brilliant depth of flavor."
    },
    {
      prefix: "Creamy Velvet",
      suffix: "Skillet",
      desc: "A rich, mouthwatering meal prepared with gentle heat and velvety texture.",
      prep: "10 mins",
      cook: "15 mins",
      extraTip: "Deglaze the pan with a splash of milk, broth, or cream for extra richness."
    },
    {
      prefix: "Herb-Infused Rustic",
      suffix: "Delight",
      desc: "A hearty, cozy recipe celebrating fresh aromatics and natural ingredients.",
      prep: "7 mins",
      cook: "14 mins",
      extraTip: "Pair with toasted crusty bread or garlic toast to soak up the delicious pan sauce."
    },
    {
      prefix: "Golden Pan-Seared",
      suffix: "Medley",
      desc: "Crisped to perfection over medium-high heat with a vibrant flavor balance.",
      prep: "6 mins",
      cook: "11 mins",
      extraTip: "Do not overcrowd the skillet so every ingredient sears evenly."
    }
  ];

  const chosenStyle = getRandom(styles);

  let recipeName = `${chosenStyle.prefix} ${mainIngredient} ${chosenStyle.suffix}`;
  let prepTime = chosenStyle.prep;
  let cookTime = chosenStyle.cook;
  let servings = `${getRandom([2, 3])} servings`;

  let ingredientLines = formattedItems.map(item => `- 1 portion of fresh ${item}`);
  ingredientLines.push("- 2 tbsp Butter or Extra Virgin Olive Oil");
  ingredientLines.push("- 1/2 tsp Sea Salt & freshly cracked Black Pepper");
  ingredientLines.push("- 2-3 cloves Garlic, finely minced");
  ingredientLines.push("- 1/2 tsp Mixed Italian Herbs or Chili Flakes");

  let stepVariations = [
    [
      `Thoroughly prep your ingredients by washing, drying, and chopping ${list}.`,
      "Melt 2 tablespoons of butter (or oil) in a heavy-bottom skillet over medium heat until gently bubbling.",
      `Add ${formattedItems.slice(0, 2).join(" and ")} to the pan first. Sauté for 3-4 minutes until golden and fragrant.`,
      `Fold in the remaining ingredients (${formattedItems.slice(2).join(", ") || "seasonings"}), tossing gently for 3-5 minutes.`,
      "Season with salt, pepper, garlic, and herbs. Adjust heat to low and simmer briefly for all flavors to meld together.",
      "Remove from heat and serve warm on a plate."
    ],
    [
      `Clean and slice ${list} into uniform bite-sized pieces for optimal cooking.`,
      "Heat olive oil or butter in a wok or deep frying pan over high heat.",
      `Toss in garlic and ${formattedItems[0]} first to create an aromatic flavor base. Stir-fry briskly for 2 minutes.`,
      `Add ${formattedItems.slice(1).join(", ") || "your favorite spices"} into the pan. Keep tossing continuously so ingredients stay crisp and vibrant.`,
      "Season generously with black pepper, sea salt, and a pinch of chili flakes or paprika.",
      "Garnish with herbs or scallions and serve hot immediately!"
    ],
    [
      `Prepare all ingredients carefully: measure out ${list}.`,
      "Heat a pan over medium-low heat and coat with butter or oil.",
      `Add ${list} gently, cooking slowly to draw out the natural juices and caramelized depth.`,
      "Season carefully with salt, pepper, minced garlic, and a pinch of dried oregano or thyme.",
      "Cover with a lid for 2 minutes to let the steam infuse all flavors evenly.",
      "Uncover, check seasoning, and plate up fresh!"
    ]
  ];

  let selectedSteps = getRandom(stepVariations);

  if (hasPasta) {
    recipeName = `${getRandom(["Creamy Garlic Butter", "Chef's Artisanal", "Rustic Pan-Tossed"])} ${mainIngredient} Pasta`;
    selectedSteps = [
      "Bring a pot of well-salted water to a rolling boil.",
      "Cook the pasta/noodles until al dente. Reserve 1/4 cup of starchy pasta water before draining.",
      "In a skillet, melt 2 tbsp butter over medium heat. Sauté minced garlic until fragrant (approx. 1 min).",
      `Add ${formattedItems.filter(i => !i.toLowerCase().includes("pasta") && !i.toLowerCase().includes("maggie") && !i.toLowerCase().includes("maggi")).join(", ") || "vegetables"} and cook for 3-4 minutes.`,
      "Toss in the cooked pasta and reserved pasta water, stirring vigorously to create a silky, glossy sauce.",
      "Garnish with freshly ground pepper and grated cheese if available. Serve hot!"
    ];
  } else if (hasEgg && hasRice) {
    recipeName = `${getRandom(["Classic Wok-Fired", "Golden Chef-Style", "Garlic Butter"])} ${mainIngredient} Fried Rice`;
    selectedSteps = [
      "Heat 1 tbsp oil in a large wok or skillet over high heat.",
      "Whisk eggs lightly with a pinch of salt. Pour into the wok and scramble into soft ribbons, then transfer to a plate.",
      `Add another tablespoon of oil to the pan and toss in ${formattedItems.filter(i => !i.toLowerCase().includes("rice") && !i.toLowerCase().includes("egg")).join(", ") || "aromatics"}. Cook for 2-3 minutes.`,
      "Add cold cooked rice, breaking up any clumps with a spatula.",
      "Return scrambled eggs to the wok, season with soy sauce, garlic, and pepper, and stir-fry for 2 minutes.",
      "Serve steaming hot!"
    ];
  }

  const beverages = ["Chilled Sparkling Water with Lemon", "Iced Green Tea", "Crisp White Wine or Fresh Lemonade", "Aromatic Jasmine Tea"];

  return `# ${recipeName}

*${chosenStyle.desc}*

**Prep Time:** ${prepTime} | **Cook Time:** ${cookTime} | **Servings:** ${servings}

### 🛒 Ingredients
${ingredientLines.join("\n")}

### 🍳 Step-by-Step Instructions
${selectedSteps.map((step, idx) => `${idx + 1}. ${step}`).join("\n")}

### 👨‍🍳 Chef's Pro Tips
- **Heat Management:** Sauté aromatics on medium heat so garlic turns golden rather than burnt.
- **Flavor Enhancement:** ${chosenStyle.extraTip}
- **Suggested Pairing:** Perfect accompanied by ${getRandom(beverages)}.`;
};

export const generateRecipe = async (req, res) => {
  try {
    const { ingredients, dietary } = req.body;

    if (!ingredients || typeof ingredients !== "string") {
      return res.status(400).json({ error: "Please enter at least one ingredient." });
    }

    const cleanIngredients = ingredients.trim();

    if (!cleanIngredients) {
      return res.status(400).json({ error: "Please enter at least one ingredient." });
    }

    const dietaryInfo = dietary && typeof dietary === "string" && dietary.trim() ? ` (Dietary Preference: ${dietary.trim()})` : "";
    const promptIngredients = `${cleanIngredients}${dietaryInfo}`;

    // 1. Try Gemini AI if API key is provided
    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    if (geminiKey && !geminiKey.includes("your_")) {
      const ai = new GoogleGenAI({
        apiKey: geminiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const candidateModels = ["gemini-flash-latest", "gemini-3.1-flash-lite"];
      for (const modelName of candidateModels) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: `Ingredients available: ${promptIngredients}. Generate a unique, mouthwatering recipe now.`,
            config: {
              temperature: 0.8,
              systemInstruction: "You are a world-class professional chef. Create a highly creative, unique, delicious, and well-structured recipe based on the user's ingredients and dietary requests (you may assume basic pantry staples are available). Every time you are asked, craft a distinct recipe variation. Format your response in beautiful Markdown with these exact sections:\n\n# [Recipe Name]\n\n*[Appetizing description]*\n\n**Prep Time:** ... | **Cook Time:** ... | **Servings:** ...\n\n### 🛒 Ingredients\n- [Precise measurements and ingredients]\n\n### 🍳 Instructions\n1. [Step-by-step instructions]\n\n### 👨‍🍳 Chef's Tips\n- [Pro tips & variations]",
            },
          });

          const recipeText = response.text?.trim();
          if (recipeText) {
            return res.json({
              recipe: recipeText,
              source: `Gemini AI (${modelName})`,
            });
          }
        } catch (geminiError) {
          console.log(`Gemini model ${modelName} notice:`, geminiError.message || geminiError);
          if (geminiError.message?.includes("429") || geminiError.message?.includes("RESOURCE_EXHAUSTED")) {
            console.log("Gemini API quota reached. Falling back to next available engine.");
            break;
          }
        }
      }
    }

    // 2. Try Groq AI if API key is provided
    const groqKey = process.env.GROQ_API_KEY?.trim();
    if (groqKey && !groqKey.includes("your_")) {
      const groqModels = ["llama-3.1-8b-instant", "llama-3.3-70b-versatile", "llama3-70b-8192", "mixtral-8x7b-32768"];
      for (const modelName of groqModels) {
        try {
          const groq = new Groq({ apiKey: groqKey });
          const completion = await groq.chat.completions.create({
            model: modelName,
            temperature: 0.8,
            messages: [
              {
                role: "system",
                content: "You are a world-class professional chef. Create a highly creative, unique, delicious, and well-structured recipe based on the user's ingredients. Format your response in Markdown with clear sections (# Name, Description, Prep/Cook time, Ingredients, Instructions, Chef's Tips)."
              },
              {
                role: "user",
                content: `Ingredients available: ${promptIngredients}`,
              },
            ],
          });

          const recipeText = completion?.choices?.[0]?.message?.content?.trim();
          if (recipeText) {
            return res.json({
              recipe: recipeText,
              source: `Groq AI (${modelName})`,
            });
          }
        } catch (groqError) {
          console.error(`Groq model ${modelName} failed:`, groqError.message);
        }
      }
    }

    // 3. Fallback to smart local chef engine with dynamic randomized variations
    return res.json({
      recipe: buildRecipeFromIngredients(promptIngredients),
      source: "Smart Local Chef Engine",
    });
  } catch (error) {
    console.error("Recipe generation error:", error);
    return res.status(500).json({
      error: "Something went wrong while generating the recipe.",
      details: error.message,
    });
  }
};

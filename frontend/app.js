const API_URL = "/api/recipe/generate";

// ── State variables ───────────────────────────────────────
let selectedDietary = "";
let currentRecipeRaw = "";
let currentSource = "";

// ── DOM refs ──────────────────────────────────────────────
const input          = document.getElementById("ingredientsInput");
const generateBtn    = document.getElementById("generateBtn");
const loadingCard    = document.getElementById("loadingCard");
const recipeCard     = document.getElementById("recipeCard");
const errorCard      = document.getElementById("errorCard");
const recipeContent  = document.getElementById("recipeContent");
const errorMessage   = document.getElementById("errorMessage");
const savedModal     = document.getElementById("savedModal");
const savedList      = document.getElementById("savedList");
const savedCountEl   = document.getElementById("savedCount");

// ── Dietary selection ─────────────────────────────────────
function selectDiet(buttonEl, dietValue) {
  selectedDietary = dietValue;
  document.querySelectorAll(".dietary-chip").forEach(chip => {
    chip.classList.remove("active");
  });
  buttonEl.classList.add("active");
}

// ── Chip fill ─────────────────────────────────────────────
function addChip(value) {
  input.value = value;
  input.focus();
}

// ── Generate Recipe ───────────────────────────────────────
async function generateRecipe() {
  const ingredients = input.value.trim();

  if (!ingredients) {
    shakingInput();
    return;
  }

  showState("loading");

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ingredients, dietary: selectedDietary }),
    });

    let data = {};
    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (!response.ok) {
      throw new Error(data.error || "Server returned an error");
    }

    currentRecipeRaw = data.recipe || "No recipe was returned.";
    currentSource = data.source || "AI Chef";

    displayRecipe(currentRecipeRaw, currentSource);
    updateSaveButtonState();
    showState("recipe");

  } catch (err) {
    if (err.message === "Failed to fetch") {
      errorMessage.textContent = "Cannot reach the backend server. Please try again in a moment.";
    } else {
      errorMessage.textContent = err.message;
    }
    showState("error");
  }
}

// ── Display recipe with markdown rendering ─────────
function displayRecipe(text, source) {
  const sourceTag = document.getElementById("sourceTag");
  const badgeTag  = document.getElementById("badgeTag");

  if (sourceTag) {
    sourceTag.textContent = source ? `⚡ ${source}` : "⚡ AI Chef";
  }
  if (badgeTag) {
    if (source && source.includes("Local")) {
      badgeTag.textContent = "👨‍🍳 Smart Chef Engine";
    } else {
      badgeTag.textContent = "🤖 AI Generated";
    }
  }

  if (typeof marked !== "undefined") {
    recipeContent.innerHTML = marked.parse(text);
  } else {
    // Fallback if marked didn't load
    const escaped = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    
    let html = escaped
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<strong>$1</strong>")
      .replace(/^#{1,3}\s+(.+)$/gm, "<strong>$1</strong>")
      .replace(/^Steps:/gm, "<strong>Steps:</strong>")
      .replace(/^Ingredients:/gm, "<strong>Ingredients:</strong>")
      .replace(/\n/g, "<br/>");
    recipeContent.innerHTML = html;
  }
}

// ── Saved Recipes Storage ─────────────────────────────────
function getSavedRecipes() {
  try {
    return JSON.parse(localStorage.getItem("saved_recipes") || "[]");
  } catch {
    return [];
  }
}

function updateSavedCount() {
  const saved = getSavedRecipes();
  if (savedCountEl) {
    savedCountEl.textContent = saved.length;
  }
}

function updateSaveButtonState() {
  const saveBtn = document.getElementById("saveBtn");
  if (!saveBtn) return;
  const saved = getSavedRecipes();
  const exists = saved.some(item => item.recipe === currentRecipeRaw);
  if (exists) {
    saveBtn.textContent = "❤️ Saved";
    saveBtn.classList.add("saved-active");
  } else {
    saveBtn.textContent = "❤️ Save";
    saveBtn.classList.remove("saved-active");
  }
}

function saveCurrentRecipe() {
  if (!currentRecipeRaw) return;
  let saved = getSavedRecipes();
  const existingIdx = saved.findIndex(item => item.recipe === currentRecipeRaw);

  const saveBtn = document.getElementById("saveBtn");

  if (existingIdx >= 0) {
    // Remove if already saved
    saved.splice(existingIdx, 1);
    if (saveBtn) {
      saveBtn.textContent = "❤️ Save";
      saveBtn.classList.remove("saved-active");
    }
  } else {
    // Extract title from recipe raw or default
    const titleMatch = currentRecipeRaw.match(/^#\s+(.+)$/m);
    const title = titleMatch ? titleMatch[1].trim() : "Saved Recipe";

    saved.unshift({
      id: Date.now().toString(),
      title,
      recipe: currentRecipeRaw,
      source: currentSource,
      date: new Date().toLocaleDateString()
    });

    if (saveBtn) {
      saveBtn.textContent = "❤️ Saved!";
      saveBtn.classList.add("saved-active");
    }
  }

  localStorage.setItem("saved_recipes", JSON.stringify(saved));
  updateSavedCount();
}

function deleteSavedRecipe(id) {
  let saved = getSavedRecipes();
  saved = saved.filter(item => item.id !== id);
  localStorage.setItem("saved_recipes", JSON.stringify(saved));
  updateSavedCount();
  renderSavedRecipes();
  updateSaveButtonState();
}

function viewSavedRecipe(id) {
  const saved = getSavedRecipes();
  const item = saved.find(i => i.id === id);
  if (item) {
    currentRecipeRaw = item.recipe;
    currentSource = item.source;
    displayRecipe(currentRecipeRaw, currentSource);
    updateSaveButtonState();
    showState("recipe");
    toggleSavedModal();
  }
}

function renderSavedRecipes() {
  const saved = getSavedRecipes();
  if (saved.length === 0) {
    savedList.innerHTML = `<div class="empty-saved">No saved recipes yet. Click ❤️ Save on any recipe you love!</div>`;
    return;
  }

  savedList.innerHTML = saved.map(item => `
    <div class="saved-item">
      <div class="saved-item-header" onclick="viewSavedRecipe('${item.id}')">
        <h3>${escapeHtml(item.title)}</h3>
        <span class="saved-item-date">${escapeHtml(item.date)}</span>
      </div>
      <div class="saved-item-actions">
        <button class="small-btn" onclick="viewSavedRecipe('${item.id}')">👁️ View</button>
        <button class="small-btn delete-btn" onclick="deleteSavedRecipe('${item.id}')">🗑️ Delete</button>
      </div>
    </div>
  `).join("");
}

function toggleSavedModal() {
  if (savedModal.classList.contains("hidden")) {
    renderSavedRecipes();
    savedModal.classList.remove("hidden");
  } else {
    savedModal.classList.add("hidden");
  }
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// ── Print Recipe ──────────────────────────────────────────
function printRecipe() {
  const printWindow = window.open("", "_blank");
  if (!printWindow) return;
  const contentHtml = recipeContent.innerHTML;
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>RecipeAI - Printed Recipe</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #111; line-height: 1.6; }
          h1 { color: #d9381e; margin-bottom: 8px; }
          h2, h3 { color: #333; margin-top: 24px; border-bottom: 2px solid #eee; padding-bottom: 6px; }
          ul, ol { padding-left: 20px; }
          li { margin-bottom: 6px; }
          strong { color: #d9381e; }
        </style>
      </head>
      <body>
        ${contentHtml}
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}

// ── UI States ─────────────────────────────────────────────
function showState(state) {
  loadingCard.classList.add("hidden");
  recipeCard.classList.add("hidden");
  errorCard.classList.add("hidden");

  if (state === "loading") {
    generateBtn.disabled = true;
    loadingCard.classList.remove("hidden");
  } else if (state === "recipe") {
    generateBtn.disabled = false;
    recipeCard.classList.remove("hidden");
  } else if (state === "error") {
    generateBtn.disabled = false;
    errorCard.classList.remove("hidden");
  } else {
    generateBtn.disabled = false;
  }
}

// ── Copy to clipboard ─────────────────────────────────────
function copyRecipe() {
  const text = recipeContent.innerText;
  navigator.clipboard.writeText(text).then(() => {
    const btn = document.getElementById("copyBtn");
    btn.textContent = "✅ Copied!";
    setTimeout(() => { btn.textContent = "📋 Copy"; }, 2000);
  });
}

// ── Try Again ─────────────────────────────────────────────
function tryAgain() {
  showState("none");
  input.focus();
}

// ── Shake input on empty submit ───────────────────────────
function shakingInput() {
  const wrapper = document.querySelector(".input-wrapper");
  wrapper.style.animation = "shake 0.4s ease";
  wrapper.style.borderColor = "#ff6b6b";
  setTimeout(() => {
    wrapper.style.animation = "";
    wrapper.style.borderColor = "";
  }, 500);
}

// Inject shake keyframe dynamically
const shakeStyle = document.createElement("style");
shakeStyle.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    20%       { transform: translateX(-8px); }
    40%       { transform: translateX(8px); }
    60%       { transform: translateX(-5px); }
    80%       { transform: translateX(5px); }
  }
`;
document.head.appendChild(shakeStyle);

// Init count on page load
updateSavedCount();

// ── Enter key support ─────────────────────────────────────
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    generateRecipe();
  }
});

generateBtn.addEventListener("click", generateRecipe);

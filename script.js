const ingredientInput = document.getElementById('ingredient-input');
const suggestionsBox = document.getElementById('suggestions');
const searchBtn = document.getElementById('search-btn');
const randomBtn = document.getElementById('random-btn');
const heroRandomBtn = document.querySelector('.hero-random');
const recipesList = document.getElementById('recipes-list');
const favoritesList = document.getElementById('favorites-list');
const modal = document.getElementById('modal');
const modalContent = document.getElementById('modal-content');
const closeModalBtn = document.getElementById('close-modal');
const toggleDark = document.getElementById('toggle-dark');
const commonIngredients = [
  "chicken", "beef", "egg", "cheese", "rice", "milk", "onion", "carrot", "pepper",
  "pizza", "burger", "pasta", "flour", "pepperoni", "basil", "mozzarella",
  "lettuce", "garlic", "olive oil", "curry", "naan", "ghee", "tandoori",
  "biryani", "dal", "lentils", "chickpea", "spinach", "paneer", "yogurt",
  "fish", "shrimp", "salmon", "tuna", "crab", "butter", "cream", "bread",
  "tomato sauce", "oregano", "thyme", "rosemary", "ginger", "cumin", "coriander",
  "turmeric", "chili", "soy sauce", "ginger", "sesame", "honey", "lemon",
  "lime", "vinegar", "saffron", "cardamom", "nutmeg", "cinnamon", "clove",
  "bean", "pea", "corn", "broccoli", "cauliflower", "mushroom", "zucchini",
  "bell pepper", "asparagus", "green beans", "cabbage", "kale", "lettuce"
];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
renderFavorites();
recipesList.innerHTML = '<em>Try a search or tap Surprise Me to load a recipe.</em>';
toggleDark.addEventListener('click', () => {
  document.body.classList.toggle('dark');
});
if (heroRandomBtn) {
  heroRandomBtn.addEventListener('click', () => randomBtn.click());
}
ingredientInput.addEventListener('input', () => {
  const val = ingredientInput.value.toLowerCase();
  suggestionsBox.innerHTML = '';
  if (val.length < 1) return;
  const filtered = commonIngredients.filter(ing => ing.startsWith(val));
  filtered.forEach(s => {
    const div = document.createElement('div');
    div.textContent = s;
    div.addEventListener('click', () => {
      ingredientInput.value = s;
      suggestionsBox.innerHTML = '';
    });
    suggestionsBox.appendChild(div);
  });
});
searchBtn.addEventListener('click', () => {
  let ingredient = ingredientInput.value.trim();
  suggestionsBox.innerHTML = '';
  if (!ingredient) {
    recipesList.innerHTML = `<em>Please enter an ingredient to search.</em>`;
    return;
  }
  fetchByIngredient(ingredient);
});
randomBtn.addEventListener('click', () => {
  recipesList.innerHTML = 'Loading random recipe...';
  fetch('https://www.themealdb.com/api/json/v1/1/random.php')
    .then(r => r.json())
    .then(data => renderRecipes(data.meals || []))
    .catch(() => {
      recipesList.innerHTML = 'Error loading recipe! Please try again.';
    });
});
closeModalBtn.addEventListener('click', () => {
  modal.classList.add('hidden');
});
modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.classList.add('hidden');
});
function fetchByIngredient(ingredient) {
  recipesList.innerHTML = 'Loading...';
  fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(ingredient)}`)
    .then(r => r.json())
    .then(data => {
      if (!data.meals) {
        recipesList.innerHTML = `No recipes found for "<b>${ingredient}</b>".`;
      } else {
        renderRecipes(data.meals);
      }
    })
    .catch(() => {
      recipesList.innerHTML = 'Error loading recipes! Please try again.';
    });
}
function renderRecipes(meals) {
  recipesList.innerHTML = '';
  if (!meals.length) {
    recipesList.innerHTML = '<em>No recipes found.</em>';
    return;
  }
  meals.forEach(meal => {
    const card = document.createElement('div');
    card.className = 'recipe-card';
    card.innerHTML = `
      <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
      <div class="recipe-info">
        <h3>${meal.strMeal}</h3>
        <p class="meal-category">${meal.strCategory || 'Recipe'}</p>
      </div>
      <div class="recipe-actions">
        <button data-id="${meal.idMeal}" class="view-btn">View Recipe</button>
        <button data-id="${meal.idMeal}" class="fav-btn">
          ${favorites.find(f => f.idMeal === meal.idMeal) ? '❤️' : '🤍'}
        </button>
      </div>
    `;
    card.querySelector('.view-btn').addEventListener('click', () => {
      showRecipeDetails(meal.idMeal);
    });
    card.querySelector('.fav-btn').addEventListener('click', (e) => {
      toggleFavorite(meal);
      e.target.textContent = favorites.find(f => f.idMeal === meal.idMeal) ? '❤️' : '🤍';
    });
    recipesList.appendChild(card);
  });
}
function toggleFavorite(meal) {
  if (!favorites.find(f => f.idMeal === meal.idMeal)) {
    favorites.push(meal);
  } else {
    favorites = favorites.filter(f => f.idMeal !== meal.idMeal);
  }
  localStorage.setItem('favorites', JSON.stringify(favorites));
  renderFavorites();
}
function renderFavorites() {
  favoritesList.innerHTML = '';
  if (favorites.length === 0) {
    favoritesList.innerHTML = '<em>No favorites yet!</em>';
    return;
  }
  favorites.forEach(meal => {
    const card = document.createElement('div');
    card.className = 'favorite-card';
    card.innerHTML = `
      <img src="${meal.strMealThumb}" alt="${meal.strMeal}" />
      <div class="recipe-info">
        <h4>${meal.strMeal}</h4>
        <p class="meal-category">${meal.strCategory || 'Recipe'}</p>
      </div>
      <div class="recipe-actions">
        <button data-id="${meal.idMeal}" class="view-btn">View Recipe</button>
        <button data-id="${meal.idMeal}" class="fav-btn">Remove</button>
      </div>
    `;
    card.querySelector('.view-btn').addEventListener('click', () => {
      showRecipeDetails(meal.idMeal);
    });
    card.querySelector('.fav-btn').addEventListener('click', () => {
      toggleFavorite(meal);
      renderFavorites();
    });
    favoritesList.appendChild(card);
  });
}
function showRecipeDetails(id) {
  modalContent.innerHTML = 'Loading...';
  modal.classList.remove('hidden');
  fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`)
    .then(r => r.json())
    .then(data => {
      if (!data.meals) {
        modalContent.innerHTML = '<em>Error loading recipe details.</em>';
        return;
      }
      const meal = data.meals[0];
      const ingredients = [];
      for (let i = 1; i <= 20; i++) {
        const name = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        if (name && name.trim() !== "") {
          ingredients.push(`<li><strong>${name}</strong> - ${measure}</li>`);
        }
      }
      modalContent.innerHTML = `
        <div class="recipe-detail">
          <h2>${meal.strMeal}</h2>
          <div class="recipe-meta">
            <span class="meta-badge">${meal.strCategory || "Recipe"}</span>
            <span class="meta-badge">${meal.strArea || "International"}</span>
          </div>
          <img src="${meal.strMealThumb}" style="width:100%;border-radius:12px;max-height:300px;object-fit:cover;margin: 1rem 0;">
          <div class="recipe-section">
            <h3>Ingredients:</h3>
            <ul style="columns: 2; gap: 1rem;">${ingredients.join('')}</ul>
          </div>
          <div class="recipe-section">
            <h3>Instructions:</h3>
            <p style="line-height: 1.8; text-align: justify;">${meal.strInstructions}</p>
          </div>
          ${meal.strYoutube ? `<div class="recipe-section"><a href="${meal.strYoutube}" target="_blank" class="youtube-link">📺 Watch Video Tutorial</a></div>` : ''}
        </div>
      `;
    })
    .catch(() => {
      modalContent.innerHTML = '<em>Error loading recipe details.</em>';
    });
}
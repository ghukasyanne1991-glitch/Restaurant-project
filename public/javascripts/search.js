const searchInput = document.getElementById('search-name');
const suggestionsDiv = document.getElementById('suggestions');

searchInput.addEventListener('input', async (e) => {
    const term = e.target.value.trim();

    if (term.length < 2) {
        suggestionsDiv.innerHTML = '';
        suggestionsDiv.style.display = 'none';
        return;
    }

    try {
        const lng = document.documentElement.lang || 'ru';
        const response = await fetch(`/search/suggest?term=${encodeURIComponent(term)}&lng=${lng}`);

        if (!response.ok) throw new Error('Loading error');

        const suggestions = await response.json();

        if (Array.isArray(suggestions) && suggestions.length > 0) {
            suggestionsDiv.style.display = 'block';
            suggestionsDiv.innerHTML = suggestions.map(s => `
                <div class="suggestion-item" onclick="window.location.href='/restaurant/${s.id}'" style="cursor: pointer;">
                    <img src="${s.image || '/images/default.png'}" width="30" height="30" style="object-fit: cover; border-radius: 4px;">
                    <div class="suggestion-info">
                        <span class="suggestion-name">${s.name}</span>
                        <small class="suggestion-cuisine">${s.cuisineType || ''}</small>
                    </div>
                </div>
            `).join('');
        } else {
            suggestionsDiv.innerHTML = '';
            suggestionsDiv.style.display = 'none';
        }
    } catch (err) {
        console.error("Ошибка загрузки подсказок:", err);
        suggestionsDiv.style.display = 'none';
    }
});

document.addEventListener('click', (e) => {
    if (!searchInput.contains(e.target) && !suggestionsDiv.contains(e.target)) {
        suggestionsDiv.style.display = 'none';
    }
});

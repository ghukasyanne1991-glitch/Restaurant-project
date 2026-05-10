const input = document.getElementById("search-name");
const suggestionsBox = document.getElementById('suggestions');

input.addEventListener('input', async() =>{
    const term = input.value.trim();

    if(!term){
        suggestionsBox.innerHTML = "";
        return;
    }

try{
    const res=await fetch(`/api/restaurants/suggest?term=${encodeURIComponent(term)}`);
    const suggestions = await res.json();

    suggestionsBox.innerHTML = suggestions
        .map(s => `<div class='suggestion-item' style="cursor:pointer; padding:5px; border-bottom:1px solid #eee;">${s}</div>`)
        .join('');
    
    document.querySelectorAll('.suggestion-item').forEach(item => {
            item.addEventListener('click', () => {
                input.value = item.textContent;
                suggestionsBox.innerHTML = "";
            });
        });
    } catch (err) {
        console.error("Error loading hints", err);
    }
});

document.addEventListener('click', (e) => {
    if (e.target !== input) suggestionsBox.innerHTML = "";
});

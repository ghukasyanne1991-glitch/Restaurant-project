let map;
const markers = {};

function initNearbyMap() {
    const startLat = (window.userCoords && window.userCoords.lat) || 40.1772;
    const startLng = (window.userCoords && window.userCoords.lng) || 44.5035;

    // 2. Инициализация Leaflet (БЕЗ Google Maps API)
    const mapContainer = document.getElementById('map');
    if (!mapContainer) return;

    map = L.map('map').setView([startLat, startLng], window.userCoords && window.userCoords.lat ? 14 : 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    // 3. Рисуем синий круг вокруг пользователя, если координаты есть
    if (window.userCoords && window.userCoords.lat) {
        L.circle([window.userCoords.lat, window.userCoords.lng], {
            radius: 300,
            color: 'blue',
            fillOpacity: 0.1
        }).addTo(map).bindPopup(window.translations.youAreHere || "You are here");
    }

    // 4. Добавляем маркеры ресторанов из переданных данных
    if (Array.isArray(window.restaurantsData)) {
        window.restaurantsData.forEach(r => {
            const lat = parseFloat(r.latitude);
            const lng = parseFloat(r.longitude);

            if (!isNaN(lat) && !isNaN(lng)) {
                const m = L.marker([lat, lng])
                    .addTo(map)
                    .bindPopup(`<b>${r.name}</b><br><a href="/restaurant/${r.id}">${window.translations.menu || 'Menu'}</a>`);
                markers[r.id] = m;
            }
        });
    }
}

// Глобальная функция для зума при клике на список
window.zoomToRestaurant = (id, lat, lng) => {
    if (map) {
        map.flyTo([lat, lng], 17);
        if (markers[id]) markers[id].openPopup();
    }
};

// Функция фильтрации
window.applyFilter = function(cuisine) {
    const coords = window.userCoords;
    if (coords && coords.lat) {
        window.location.href = `/nearby?latitude=${coords.lat}&longitude=${coords.lng}&radius=20&cuisineType=${cuisine}`;
    } else {
        alert(window.translations.needLocation || "Please determine your location first");
    }
};

// Функция определения позиции
window.getLocation = function(btn) {
    const originalText = btn.innerText;
    btn.innerText = window.translations.searching || "Searching...";

    if (!navigator.geolocation) {
        alert("Geolocation not supported");
        btn.innerText = originalText;
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const { latitude, longitude } = pos.coords;
            window.location.href = `/nearby?latitude=${latitude}&longitude=${longitude}`;
        },
        (err) => {
            alert("Error: " + err.message);
            btn.innerText = "📍";
        }
    );
};

// Запуск карты сразу после загрузки страницы
document.addEventListener('DOMContentLoaded', initNearbyMap);

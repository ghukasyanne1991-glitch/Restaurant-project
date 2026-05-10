document.addEventListener('DOMContentLoaded', () => {
    const usersCtx = document.getElementById('usersChart');
    if (usersCtx) {
        const rawData = usersCtx.getAttribute('data-stats');
        const usersData = JSON.parse(rawData);

        new Chart(usersCtx, {
            type: 'line',
            data: {
                labels: usersData.map(u => u.date),
                datasets: [{
                    label: 'New users',
                    data: usersData.map(u => u.users),
                    borderColor: '#0d6efd',
                    backgroundColor: 'rgba(13, 110, 253, 0.1)',
                    fill: true,
                    tension: 0.3
                }]
            }
        });
    }

    const restCtx = document.getElementById('restaurantsChart');
    if (restCtx) {
        const rawData = restCtx.getAttribute('data-stats');
        const restaurantsData = JSON.parse(rawData);

        new Chart(restCtx, {
            type: 'bar',
            data: {
                labels: restaurantsData.map(r => r.name),
                datasets: [{
                    label: 'Number of reviews',
                    data: restaurantsData.map(r => r.reviews_count),
                    backgroundColor: '#ffc107'
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }
});
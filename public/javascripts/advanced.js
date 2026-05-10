document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('mainChart');
    if (!canvas) return;

    const stats = {
        users: canvas.getAttribute('data-users'),
        restaurants: canvas.getAttribute('data-restaurants'),
        reviews: canvas.getAttribute('data-reviews')
    };

    new Chart(canvas, {
        type: 'bar',
        data: {
            labels: [
                'Пользователи',
                'Рестораны',
                'Отзывы'
            ],
            datasets: [{
                label: 'Количество',
                data: [
                    stats.users,
                    stats.restaurants,
                    stats.reviews
                ],
                backgroundColor: ['#0d6efd', '#198754', '#ffc107'],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            scales: { y: { beginAtZero: true } },
            plugins: { legend: { display: false } }
        }
    });
});
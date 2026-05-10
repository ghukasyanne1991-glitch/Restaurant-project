document.addEventListener('DOMContentLoaded', () => {
    const socket = io();
    const badge = document.getElementById('notif-badge');
    const userId = badge ? badge.getAttribute('data-user-id') : null;

    if ("Notification" in window && Notification.permission !== "granted" && Notification.permission !== "denied") {
        Notification.requestPermission();
    }

    if (userId) {
        socket.emit('join', userId);
        console.log('Connected to user room:', userId);
    }

    socket.on('new_notification', (data) => {
        if (badge) {
            const currentCount = parseInt(badge.innerText) || 0;
            badge.innerText = currentCount + 1;
            badge.style.display = 'inline-block';
        }

        if ("Notification" in window && Notification.permission === "granted") {
            new Notification("Restaurant App", {
                body: data.message,
                icon: '/favicon.ico'
            });
        }
        console.log("Сообщение:", data.message);
    });
});


let menuIdx = 0;

function nextMenu() {
    const slides = document.querySelectorAll('.menu-slide');
    if (slides.length <= 1) return;

    slides[menuIdx].style.display = 'none';
    menuIdx = (menuIdx + 1) % slides.length;
    slides[menuIdx].style.display = 'block';
}

function prevMenu() {
    const slides = document.querySelectorAll('.menu-slide');
    if (slides.length <= 1) return;

    slides[menuIdx].style.display = 'none';
    menuIdx = (menuIdx - 1 + slides.length) % slides.length;
    slides[menuIdx].style.display = 'block';
}

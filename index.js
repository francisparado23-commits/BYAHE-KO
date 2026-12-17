const menuButton = document.querySelector('.menu-btn');
const homeMenu = document.querySelector('.home-menu');
const menuOverlay = document.querySelector('.menu-overlay');
const menuClose = document.querySelector('.home-menu-close');

function setMenu(open) {
    homeMenu.classList.toggle('open', open);
    menuOverlay.classList.toggle('open', open);
    homeMenu.setAttribute('aria-hidden', String(!open));
    menuButton.setAttribute('aria-expanded', String(open));
}

menuButton.addEventListener('click', () => setMenu(true));
menuClose.addEventListener('click', () => setMenu(false));
menuOverlay.addEventListener('click', () => setMenu(false));

const travelForm = document.getElementById('travel-form');
const chatInput = document.querySelector('.chat-input');
const chatResponse = document.querySelector('.chat-response');

travelForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const question = chatInput.value.trim();
    if (!question) {
        chatResponse.textContent = 'Ask for a route between supported Bulacan towns, such as “Marilao to San Miguel”.';
        return;
    }

    window.location.href = `maps.html?q=${encodeURIComponent(question)}`;
});

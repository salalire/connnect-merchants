// Navbar scroll effect
const navbar = document.getElementById('mainNavbar');
if (navbar) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// Hamburger menu
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('open');
    });
}

// Auth-aware nav
async function updateNav() {
    try {
        const response = await apiRequest(API_ENDPOINTS.currentUser);
        if (response.ok) {
            const user = await response.json();
            const loginLink = document.getElementById('loginLink');
            const registerLink = document.getElementById('registerLink');
            const logoutLink = document.getElementById('logoutLink');
            const messagesLink = document.getElementById('messagesLink');
            const myListingsLink = document.getElementById('myListingsLink');

            if (loginLink) loginLink.style.display = 'none';
            if (registerLink) registerLink.style.display = 'none';
            if (logoutLink) {
                logoutLink.style.display = 'inline-flex';
                logoutLink.addEventListener('click', async (e) => {
                    e.preventDefault();
                    await apiRequest(API_ENDPOINTS.logout, { method: 'POST' });
                    window.location.href = 'index.html';
                });
            }
            if (messagesLink) messagesLink.style.display = 'inline';
            if (myListingsLink) myListingsLink.style.display = 'inline';
        }
    } catch (e) {}
}

updateNav();

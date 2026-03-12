async function checkAuth() {
    try {
        const response = await apiRequest(API_ENDPOINTS.currentUser);
        if (response.ok) {
            const user = await response.json();
            updateNavForLoggedInUser();
            return user;
        } else {
            updateNavForLoggedOutUser();
            return null;
        }
    } catch (error) {
        console.error('Auth check failed:', error);
        updateNavForLoggedOutUser();
        return null;
    }
}

function updateNavForLoggedInUser() {
    const loginLink = document.getElementById('loginLink');
    const registerLink = document.getElementById('registerLink');
    const logoutLink = document.getElementById('logoutLink');
    const messagesLink = document.getElementById('messagesLink');
    const myListingsLink = document.getElementById('myListingsLink');
    
    if (loginLink) loginLink.style.display = 'none';
    if (registerLink) registerLink.style.display = 'none';
    if (logoutLink) {
        logoutLink.style.display = 'inline';
        logoutLink.addEventListener('click', handleLogout);
    }
    if (messagesLink) messagesLink.style.display = 'inline';
    if (myListingsLink) myListingsLink.style.display = 'inline';
}

function updateNavForLoggedOutUser() {
    const loginLink = document.getElementById('loginLink');
    const registerLink = document.getElementById('registerLink');
    const logoutLink = document.getElementById('logoutLink');
    const messagesLink = document.getElementById('messagesLink');
    const myListingsLink = document.getElementById('myListingsLink');
    
    if (loginLink) loginLink.style.display = 'inline';
    if (registerLink) registerLink.style.display = 'inline';
    if (logoutLink) logoutLink.style.display = 'none';
    if (messagesLink) messagesLink.style.display = 'none';
    if (myListingsLink) myListingsLink.style.display = 'none';
}

async function handleLogout(e) {
    e.preventDefault();
    try {
        await apiRequest(API_ENDPOINTS.logout, { method: 'POST' });
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Logout failed:', error);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkAuth);
} else {
    checkAuth();
}

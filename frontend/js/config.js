const API_BASE_URL = 'http://localhost:8000/api';

const API_ENDPOINTS = {
    register: `${API_BASE_URL}/accounts/register/`,
    login: `${API_BASE_URL}/accounts/login/`,
    logout: `${API_BASE_URL}/accounts/logout/`,
    currentUser: `${API_BASE_URL}/accounts/me/`,
    listings: `${API_BASE_URL}/marketplace/listings/`,
    myListings: `${API_BASE_URL}/marketplace/my-listings/`,
    conversations: `${API_BASE_URL}/messaging/conversations/`,
    messages: (conversationId) => `${API_BASE_URL}/messaging/conversations/${conversationId}/messages/`,
};

function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

async function apiRequest(url, options = {}) {
    const defaultOptions = {
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCookie('csrftoken'),
        },
    };
    
    const response = await fetch(url, { ...defaultOptions, ...options });
    return response;
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.classList.remove('show');
    
    const formData = {
        username: document.getElementById('username').value,
        password: document.getElementById('password').value,
    };
    
    try {
        const response = await apiRequest(API_ENDPOINTS.login, {
            method: 'POST',
            body: JSON.stringify(formData),
        });
        
        if (response.ok) {
            window.location.href = 'marketplace.html';
        } else {
            errorMessage.textContent = 'Invalid username or password';
            errorMessage.classList.add('show');
        }
    } catch (error) {
        errorMessage.textContent = 'Login failed. Please try again.';
        errorMessage.classList.add('show');
    }
});

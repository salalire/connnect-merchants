document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.classList.remove('show');
    
    const formData = {
        username: document.getElementById('username').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
        merchant_type: document.getElementById('merchantType').value,
        business_name: document.getElementById('businessName').value,
        phone_number: document.getElementById('phoneNumber').value,
        location: document.getElementById('location').value,
        description: document.getElementById('description').value,
    };
    
    try {
        const response = await apiRequest(API_ENDPOINTS.register, {
            method: 'POST',
            body: JSON.stringify(formData),
        });
        
        if (response.ok) {
            alert('Registration successful! Please login.');
            window.location.href = 'login.html';
        } else {
            const data = await response.json();
            errorMessage.textContent = JSON.stringify(data);
            errorMessage.classList.add('show');
        }
    } catch (error) {
        errorMessage.textContent = 'Registration failed. Please try again.';
        errorMessage.classList.add('show');
    }
});

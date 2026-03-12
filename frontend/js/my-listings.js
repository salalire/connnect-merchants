let currentUser = null;

async function init() {
    currentUser = await checkAuth();
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    loadMyListings();
}

async function loadMyListings() {
    try {
        const response = await apiRequest(API_ENDPOINTS.myListings);
        const listings = await response.json();
        displayMyListings(listings);
    } catch (error) {
        console.error('Failed to load listings:', error);
    }
}

function displayMyListings(listings) {
    const container = document.getElementById('myListingsContainer');
    
    if (listings.length === 0) {
        container.innerHTML = '<p>You have no listings yet. <a href="marketplace.html">Create one</a></p>';
        return;
    }
    
    container.innerHTML = listings.map(listing => `
        <div class="listing-card">
            <span class="listing-badge badge-${listing.listing_type}">${listing.listing_type === 'available' ? 'Available' : 'Request'}</span>
            <h3>${listing.product_name}</h3>
            <p class="listing-info"><strong>Category:</strong> ${listing.category}</p>
            <p class="listing-info"><strong>Quantity:</strong> ${listing.quantity}</p>
            <p class="listing-info"><strong>Price:</strong> ${listing.price_range}</p>
            <p class="listing-info"><strong>Location:</strong> ${listing.location}</p>
            <p>${listing.description}</p>
            <p class="listing-info"><strong>Status:</strong> ${listing.is_active ? 'Active' : 'Inactive'}</p>
            <button class="btn btn-secondary" onclick="toggleListing(${listing.id}, ${!listing.is_active})">
                ${listing.is_active ? 'Deactivate' : 'Activate'}
            </button>
            <button class="btn btn-primary" onclick="deleteListing(${listing.id})">Delete</button>
        </div>
    `).join('');
}

async function toggleListing(id, isActive) {
    try {
        const response = await apiRequest(`${API_ENDPOINTS.listings}${id}/`, {
            method: 'PATCH',
            body: JSON.stringify({ is_active: isActive }),
        });
        
        if (response.ok) {
            loadMyListings();
        }
    } catch (error) {
        console.error('Failed to toggle listing:', error);
    }
}

async function deleteListing(id) {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    
    try {
        const response = await apiRequest(`${API_ENDPOINTS.listings}${id}/`, {
            method: 'DELETE',
        });
        
        if (response.ok) {
            loadMyListings();
        }
    } catch (error) {
        console.error('Failed to delete listing:', error);
    }
}

init();

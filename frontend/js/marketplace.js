let currentUser = null;

async function init() {
    currentUser = await checkAuth();
    if (currentUser) {
        document.getElementById('createListingBtn').style.display = 'block';
    }
    loadListings();
    setupEventListeners();
}

function setupEventListeners() {
    document.getElementById('createListingBtn').addEventListener('click', () => {
        document.getElementById('createListingModal').style.display = 'block';
    });
    
    document.querySelector('.close').addEventListener('click', () => {
        document.getElementById('createListingModal').style.display = 'none';
    });
    
    document.getElementById('createListingForm').addEventListener('submit', handleCreateListing);
    document.getElementById('filterBtn').addEventListener('click', loadListings);
}

async function loadListings() {
    const typeFilter = document.getElementById('typeFilter').value;
    const searchInput = document.getElementById('searchInput').value;
    const locationFilter = document.getElementById('locationFilter').value;
    
    let url = API_ENDPOINTS.listings;
    const params = new URLSearchParams();
    if (typeFilter) params.append('type', typeFilter);
    if (searchInput) params.append('search', searchInput);
    if (locationFilter) params.append('location', locationFilter);
    
    if (params.toString()) url += '?' + params.toString();
    
    try {
        const response = await apiRequest(url);
        const listings = await response.json();
        displayListings(listings);
    } catch (error) {
        console.error('Failed to load listings:', error);
    }
}

function displayListings(listings) {
    const container = document.getElementById('listingsContainer');
    
    if (listings.length === 0) {
        container.innerHTML = '<p>No listings found.</p>';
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
            <p class="listing-info"><strong>Posted by:</strong> ${listing.merchant_details.business_name}</p>
            ${currentUser && currentUser.id !== listing.merchant ? 
                `<button class="btn btn-primary" onclick="startConversation(${listing.merchant})">Contact Merchant</button>` : ''}
        </div>
    `).join('');
}

async function handleCreateListing(e) {
    e.preventDefault();
    
    const formData = {
        listing_type: document.getElementById('listingType').value,
        product_name: document.getElementById('productName').value,
        category: document.getElementById('category').value,
        quantity: document.getElementById('quantity').value,
        price_range: document.getElementById('priceRange').value,
        location: document.getElementById('listingLocation').value,
        description: document.getElementById('listingDescription').value,
    };
    
    try {
        const response = await apiRequest(API_ENDPOINTS.listings, {
            method: 'POST',
            body: JSON.stringify(formData),
        });
        
        if (response.ok) {
            document.getElementById('createListingModal').style.display = 'none';
            document.getElementById('createListingForm').reset();
            loadListings();
        } else {
            const error = await response.json();
            document.getElementById('modalError').textContent = JSON.stringify(error);
            document.getElementById('modalError').classList.add('show');
        }
    } catch (error) {
        console.error('Failed to create listing:', error);
    }
}

async function startConversation(merchantId) {
    try {
        const response = await apiRequest(API_ENDPOINTS.conversations, {
            method: 'POST',
            body: JSON.stringify({ other_user_id: merchantId }),
        });
        
        if (response.ok) {
            window.location.href = 'messages.html';
        }
    } catch (error) {
        console.error('Failed to start conversation:', error);
    }
}

init();

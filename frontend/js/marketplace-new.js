let currentUser = null;
let allListings = [];
let activeTab = '';

const categoryImages = {
    coffee:     'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=400&q=70',
    grains:     'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&q=70',
    vegetables: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&q=70',
    fruits:     'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=400&q=70',
    spices:     'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&q=70',
    livestock:  'https://images.unsplash.com/photo-1500595046743-cd271d694d30?w=400&q=70',
};

const categoryEmojis = {
    coffee: '☕', grains: '🌾', vegetables: '🥦',
    fruits: '🍎', spices: '🌶️', livestock: '🐄', other: '📦'
};

async function init() {
    currentUser = await getUser();
    if (currentUser) {
        document.getElementById('createListingBtn').style.display = 'inline-flex';
    }
    await loadListings();
}

async function getUser() {
    try {
        const res = await apiRequest(API_ENDPOINTS.currentUser);
        if (res.ok) return await res.json();
    } catch (e) {}
    return null;
}

async function loadListings() {
    try {
        const res = await apiRequest(API_ENDPOINTS.listings);
        if (res.ok) {
            allListings = await res.json();
            updateCounts();
            renderListings(allListings);
            document.getElementById('totalListings').textContent = allListings.length;
        }
    } catch (e) {
        document.getElementById('listingsContainer').innerHTML = `
            <div class="empty-state">
                <i class="fas fa-wifi"></i>
                <h3>Connection Error</h3>
                <p>Could not load listings. Make sure the backend server is running.</p>
            </div>`;
    }
}

function updateCounts() {
    document.getElementById('availableCount').textContent = allListings.filter(l => l.listing_type === 'available').length;
    document.getElementById('requestCount').textContent = allListings.filter(l => l.listing_type === 'request').length;
}

function renderListings(listings) {
    const container = document.getElementById('listingsContainer');
    document.getElementById('resultsCount').textContent = listings.length;

    if (listings.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-box-open"></i>
                <h3>No listings found</h3>
                <p>Try adjusting your filters or be the first to post a listing!</p>
            </div>`;
        return;
    }

    container.innerHTML = listings.map(listing => {
        const cat = (listing.category || '').toLowerCase();
        const imgUrl = categoryImages[cat] || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=70';
        const emoji = categoryEmojis[cat] || '📦';
        const initials = listing.merchant_details?.business_name?.charAt(0).toUpperCase() || 'M';
        const isOwn = currentUser && currentUser.id === listing.merchant;

        return `
        <div class="listing-card">
            <div class="listing-card-img">
                <img src="${imgUrl}" alt="${listing.product_name}" loading="lazy">
                <span class="listing-badge badge-${listing.listing_type}">
                    ${listing.listing_type === 'available' ? '✅ Available' : '🔍 Request'}
                </span>
            </div>
            <div class="listing-card-body">
                <div class="listing-card-title">${listing.product_name}</div>
                <div class="listing-card-meta">
                    <div class="listing-meta-item"><i class="fas fa-tag"></i> ${emoji} ${listing.category || 'General'}</div>
                    <div class="listing-meta-item"><i class="fas fa-weight-hanging"></i> ${listing.quantity}</div>
                    <div class="listing-meta-item"><i class="fas fa-map-marker-alt"></i> ${listing.location}</div>
                </div>
                <div class="listing-price">${listing.price_range}</div>
            </div>
            <div class="listing-card-footer">
                <div class="listing-merchant">
                    <div class="merchant-avatar">${initials}</div>
                    <span class="merchant-name">${listing.merchant_details?.business_name || 'Merchant'}</span>
                </div>
                ${!isOwn ? `<button class="btn-contact" onclick="contactMerchant(${listing.merchant})">
                    <i class="fas fa-comment"></i> Contact
                </button>` : `<span style="font-size:0.75rem;color:#94a3b8;">Your listing</span>`}
            </div>
        </div>`;
    }).join('');
}

function applyFilters() {
    const type = document.querySelector('input[name="typeFilter"]:checked')?.value || '';
    const cat = document.querySelector('input[name="catFilter"]:checked')?.value || '';
    const loc = document.getElementById('locationFilter').value.toLowerCase();
    const search = document.getElementById('heroSearch').value.toLowerCase();

    let filtered = allListings.filter(l => {
        if (type && l.listing_type !== type) return false;
        if (cat && !(l.category || '').toLowerCase().includes(cat)) return false;
        if (loc && !(l.location || '').toLowerCase().includes(loc)) return false;
        if (search && !(l.product_name || '').toLowerCase().includes(search)) return false;
        return true;
    });

    renderListings(filtered);
}

function applySearch() { applyFilters(); }

function setTab(btn, type) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeTab = type;
    const radio = document.querySelector(`input[name="typeFilter"][value="${type}"]`);
    if (radio) { radio.checked = true; }
    applyFilters();
}

function clearFilters() {
    document.querySelectorAll('input[name="typeFilter"]')[0].checked = true;
    document.querySelectorAll('input[name="catFilter"]')[0].checked = true;
    document.querySelectorAll('input[name="merchantFilter"]')[0].checked = true;
    document.getElementById('locationFilter').value = '';
    document.getElementById('heroSearch').value = '';
    document.querySelectorAll('.tab-btn').forEach((b, i) => b.classList.toggle('active', i === 0));
    renderListings(allListings);
}

function openModal() {
    if (!currentUser) { window.location.href = 'login.html'; return; }
    document.getElementById('createModal').classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    document.getElementById('createModal').classList.remove('open');
    document.body.style.overflow = '';
    document.getElementById('modalError').classList.remove('show');
}

async function submitListing() {
    const btn = document.getElementById('submitListingBtn');
    const txt = document.getElementById('submitListingText');
    const err = document.getElementById('modalError');
    err.classList.remove('show');

    const data = {
        listing_type: document.getElementById('listingType').value,
        product_name: document.getElementById('productName').value.trim(),
        category: document.getElementById('category').value,
        quantity: document.getElementById('quantity').value.trim(),
        price_range: document.getElementById('priceRange').value.trim(),
        location: document.getElementById('listingLocation').value.trim(),
        description: document.getElementById('listingDescription').value.trim(),
    };

    if (!data.product_name || !data.category || !data.quantity || !data.price_range || !data.location || !data.description) {
        document.getElementById('modalErrorText').textContent = 'Please fill in all required fields.';
        err.classList.add('show');
        return;
    }

    btn.disabled = true;
    txt.textContent = 'Posting...';

    try {
        const res = await apiRequest(API_ENDPOINTS.listings, { method: 'POST', body: JSON.stringify(data) });
        if (res.ok) {
            closeModal();
            document.getElementById('productName').value = '';
            document.getElementById('quantity').value = '';
            document.getElementById('priceRange').value = '';
            document.getElementById('listingLocation').value = '';
            document.getElementById('listingDescription').value = '';
            await loadListings();
        } else {
            const errData = await res.json();
            document.getElementById('modalErrorText').textContent = Object.values(errData).flat().join(' ') || 'Failed to post listing.';
            err.classList.add('show');
        }
    } catch (e) {
        document.getElementById('modalErrorText').textContent = 'Connection error. Please try again.';
        err.classList.add('show');
    }

    btn.disabled = false;
    txt.textContent = 'Post Listing';
}

async function contactMerchant(merchantId) {
    if (!currentUser) { window.location.href = 'login.html'; return; }
    try {
        const res = await apiRequest(API_ENDPOINTS.conversations, {
            method: 'POST',
            body: JSON.stringify({ other_user_id: merchantId }),
        });
        if (res.ok) window.location.href = 'messages.html';
    } catch (e) { alert('Could not start conversation. Please try again.'); }
}

// Close modal on overlay click
document.getElementById('createModal').addEventListener('click', function(e) {
    if (e.target === this) closeModal();
});

init();

// Global State
let currentUser = null;
let allListings = [];
let editingListingId = null;

// Feature 3: Saved Listings
let savedListings = [];

// Feature 2: Map instance
let mapInstance = null;

// Feature 8: Chart instance
let rentChartInstance = null;

// Feature 7: Featured Swiper instance
let featuredSwiper = null;

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    loadFromLocalStorage();
    updateUI();
    displayListings();
    populateLocationFilter();
    initializeFeaturedSlider();
    displayRentComparisonChart();
});

// Local Storage Functions
function loadFromLocalStorage() {
    const savedUser = localStorage.getItem('kutusUser');
    const savedListingsData = localStorage.getItem('kutusListings');
    const savedFavorites = localStorage.getItem('kutusSavedListings');
    
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
    }
    
    // Feature 3: Load saved listings
    if (savedFavorites) {
        savedListings = JSON.parse(savedFavorites);
    }
    
    if (savedListingsData) {
        allListings = JSON.parse(savedListingsData);
    } else {
        // Add sample data for demo with multiple images and verified status - Features 1 & 5
        allListings = [
            {
                id: Date.now(),
                title: 'Modern 2-Bedroom Apartment',
                estate: 'Kutus Town',
                rooms: '2',
                type: 'apartment',
                rent: '12000',
                phone: '0712345678',
                whatsapp: '0712345678',
                description: 'Spacious 2-bedroom apartment with modern fittings, close to town center. Water and electricity available 24/7.',
                landlordId: 1,
                status: 'approved',
                createdAt: new Date().toISOString(),
                images: ['data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 400 300%22%3E%3Crect fill=%22%23FFE5D9%22 width=%22400%22 height=%22300%22/%3E%3Ctext x=%22200%22 y=%22150%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%23C75328%22 font-size=%2232%22%3EModern Apartment%3C/text%3E%3C/svg%3E'],
                isFeatured: true,
                isVerified: true,
                latitude: -0.5,
                longitude: 37.5
            },
            {
                id: Date.now() + 1,
                title: 'Cozy Bedsitter',
                estate: 'Kiamutugu',
                rooms: '1',
                type: 'bedsitter',
                rent: '6000',
                phone: '0723456789',
                whatsapp: '0723456789',
                description: 'Clean and affordable bedsitter, perfect for a single person or couple. Good security and quiet neighborhood.',
                landlordId: 2,
                status: 'approved',
                createdAt: new Date().toISOString(),
                images: ['data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 400 300%22%3E%3Crect fill=%22%23FFECEB%22 width=%22400%22 height=%22300%22/%3E%3Ctext x=%22200%22 y=%22150%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%23C75328%22 font-size=%2232%22%3ECozy Bedsitter%3C/text%3E%3C/svg%3E'],
                isFeatured: false,
                isVerified: false,
                latitude: -0.48,
                longitude: 37.52
            },
            {
                id: Date.now() + 2,
                title: 'Spacious 3-Bedroom House',
                estate: 'Kianyaga',
                rooms: '3',
                type: 'house',
                rent: '18000',
                phone: '0734567890',
                whatsapp: '0734567890',
                description: 'Beautiful 3-bedroom standalone house with compound, parking space, and water tank. Family-friendly neighborhood.',
                landlordId: 3,
                status: 'approved',
                createdAt: new Date().toISOString(),
                images: ['data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 400 300%22%3E%3Crect fill=%22%23FFE5D9%22 width=%22400%22 height=%22300%22/%3E%3Ctext x=%22200%22 y=%22150%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%23C75328%22 font-size=%2232%22%3E3-Bedroom House%3C/text%3E%3C/svg%3E'],
                isFeatured: true,
                isVerified: true,
                latitude: -0.52,
                longitude: 37.48
            }
        ];
        saveToLocalStorage();
    }
}

function saveToLocalStorage() {
    localStorage.setItem('kutusListings', JSON.stringify(allListings));
    localStorage.setItem('kutusSavedListings', JSON.stringify(savedListings));
    if (currentUser) {
        localStorage.setItem('kutusUser', JSON.stringify(currentUser));
    }
}

// Page Navigation
function showPage(pageName) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Show selected page
    const pageId = pageName + 'Page';
    const page = document.getElementById(pageId);
    if (page) {
        page.classList.add('active');
    }
    
    // Update content based on page
    if (pageName === 'dashboard' && currentUser) {
        displayUserListings();
    } else if (pageName === 'home') {
        displayListings();
        initializeFeaturedSlider();
        displayRentComparisonChart();
    } else if (pageName === 'savedListings') {
        displaySavedListings(); // Feature 3
    } else if (pageName === 'map') {
        setTimeout(() => initializeMap(), 100); // Feature 2
    }
    
    // Scroll to top
    window.scrollTo(0, 0);
}

// Update UI based on auth state
function updateUI() {
    const authBtn = document.getElementById('authBtn');
    const listPropertyBtn = document.getElementById('listPropertyBtn');
    
    if (currentUser) {
        authBtn.textContent = 'My Dashboard';
        authBtn.onclick = () => showPage('dashboard');
        listPropertyBtn.style.display = 'inline-flex';
    } else {
        authBtn.textContent = 'Sign In';
        authBtn.onclick = () => showPage('login');
        listPropertyBtn.style.display = 'none';
    }
    
    // Update stats
    document.getElementById('statsListings').textContent = allListings.length;
    
    // Feature 3: Update saved listings count badge
    const badge = document.getElementById('savedCount');
    if (savedListings.length > 0) {
        badge.textContent = savedListings.length;
    } else {
        badge.textContent = '';
    }
}

// Authentication
function handleLogin(event) {
    event.preventDefault();
    
    const name = document.getElementById('loginName').value;
    const phone = document.getElementById('loginPhone').value;
    
    // Validate phone number
    if (!validatePhone(phone)) {
        alert('Please enter a valid phone number (e.g., 0712345678)');
        return;
    }
    
    // Create or login user
    currentUser = {
        id: Date.now(),
        name: name,
        phone: phone
    };
    
    saveToLocalStorage();
    updateUI();
    showPage('dashboard');
    
    // Reset form
    document.getElementById('loginForm').reset();
}

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        currentUser = null;
        localStorage.removeItem('kutusUser');
        updateUI();
        showPage('home');
    }
}

// Listings Management
function handleSubmitListing(event) {
    event.preventDefault();
    
    if (!currentUser) {
        alert('Please login first');
        showPage('login');
        return;
    }
    
    const title = document.getElementById('listingTitle').value;
    const estate = document.getElementById('listingEstate').value;
    const rooms = document.getElementById('listingRooms').value;
    const type = document.getElementById('listingType').value;
    const rent = document.getElementById('listingRent').value;
    const phone = document.getElementById('listingPhone').value;
    const whatsapp = document.getElementById('listingWhatsapp').value;
    const description = document.getElementById('listingDescription').value;
    const latitude = document.getElementById('listingLatitude').value ? parseFloat(document.getElementById('listingLatitude').value) : null;
    const longitude = document.getElementById('listingLongitude').value ? parseFloat(document.getElementById('listingLongitude').value) : null;
    
    // Validate
    if (!validatePhone(phone) || !validatePhone(whatsapp)) {
        alert('Please enter valid phone numbers');
        return;
    }
    
    // GPS coordinates validation
    if ((latitude && !longitude) || (!latitude && longitude)) {
        alert('Please enter both latitude and longitude, or leave both empty');
        return;
    }
    
    if (latitude && (latitude < -90 || latitude > 90)) {
        alert('Latitude must be between -90 and 90');
        return;
    }
    
    if (longitude && (longitude < -180 || longitude > 180)) {
        alert('Longitude must be between -180 and 180');
        return;
    }
    
    // Feature 1: Get uploaded images
    let images = [];
    const container = document.getElementById('imagePreviewContainer');
    const previewImages = container.querySelectorAll('img');
    previewImages.forEach(img => {
        images.push(img.src);
    });
    
    // Feature 5: Get verification status
    const isVerified = document.getElementById('listingVerified').checked;
    
    const listingData = {
        title,
        estate,
        rooms,
        type,
        rent,
        phone,
        whatsapp,
        description,
        latitude,
        longitude,
        landlordId: currentUser.id,
        status: 'approved',
        images: images.length > 0 ? images : [''],  // Feature 1: Store images
        isVerified: isVerified,  // Feature 5: Store verified status
        isFeatured: false
    };
    
    if (editingListingId) {
        // Update existing listing
        const index = allListings.findIndex(l => l.id === editingListingId);
        if (index !== -1) {
            allListings[index] = { ...allListings[index], ...listingData };
        }
        editingListingId = null;
    } else {
        // Create new listing
        listingData.id = Date.now();
        listingData.createdAt = new Date().toISOString();
        allListings.unshift(listingData);
    }
    
    saveToLocalStorage();
    updateUI();
    document.getElementById('listingForm').reset();
    document.getElementById('imagePreviewContainer').innerHTML = '';
    showPage('dashboard');
}

// Add image to preview
function addImageToPreview() {
    const fileInput = document.getElementById('listingImages');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('Please select an image first');
        return;
    }
    
    // Check if it's an image
    if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
    }
    
    // Check image limit (max 5)
    const container = document.getElementById('imagePreviewContainer');
    const currentImages = container.querySelectorAll('img');
    if (currentImages.length >= 5) {
        alert('Maximum 5 images allowed');
        return;
    }
    
    // Read and preview image
    const reader = new FileReader();
    reader.onload = function(e) {
        const imgWrapper = document.createElement('div');
        imgWrapper.className = 'image-preview-item';
        
        const img = document.createElement('img');
        img.src = e.target.result;
        img.alt = 'Preview';
        
        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'remove-image-btn';
        removeBtn.textContent = '✕';
        removeBtn.onclick = function(evt) {
            evt.preventDefault();
            imgWrapper.remove();
        };
        
        imgWrapper.appendChild(img);
        imgWrapper.appendChild(removeBtn);
        container.appendChild(imgWrapper);
        
        // Clear file input after adding
        fileInput.value = '';
    };
    reader.readAsDataURL(file);
}

function editListing(id) {
    const listing = allListings.find(l => l.id === id);
    if (!listing) return;
    
    // Populate form
    document.getElementById('listingTitle').value = listing.title;
    document.getElementById('listingEstate').value = listing.estate;
    document.getElementById('listingRooms').value = listing.rooms;
    document.getElementById('listingType').value = listing.type;
    document.getElementById('listingRent').value = listing.rent;
    document.getElementById('listingPhone').value = listing.phone;
    document.getElementById('listingWhatsapp').value = listing.whatsapp;
    document.getElementById('listingDescription').value = listing.description;
    document.getElementById('listingLatitude').value = listing.latitude || '';
    document.getElementById('listingLongitude').value = listing.longitude || '';
    document.getElementById('listingVerified').checked = listing.isVerified || false;
    
    // Populate images if they exist
    if (listing.images && listing.images.length > 0) {
        const container = document.getElementById('imagePreviewContainer');
        container.innerHTML = '';
        listing.images.forEach(imgSrc => {
            if (imgSrc) {
                const imgWrapper = document.createElement('div');
                imgWrapper.className = 'image-preview-item';
                
                const img = document.createElement('img');
                img.src = imgSrc;
                img.alt = 'Preview';
                
                const removeBtn = document.createElement('button');
                removeBtn.type = 'button';
                removeBtn.className = 'remove-image-btn';
                removeBtn.textContent = '✕';
                removeBtn.onclick = function(evt) {
                    evt.preventDefault();
                    imgWrapper.remove();
                };
                
                imgWrapper.appendChild(img);
                imgWrapper.appendChild(removeBtn);
                container.appendChild(imgWrapper);
            }
        });
    }
    
    editingListingId = id;
    document.getElementById('formTitle').textContent = 'Edit Listing';
    showPage('addListing');
}

function deleteListing(id) {
    if (confirm('Are you sure you want to delete this listing?')) {
        allListings = allListings.filter(l => l.id !== id);
        saveToLocalStorage();
        updateUI();
        displayUserListings();
    }
}

function cancelListing() {
    editingListingId = null;
    document.getElementById('listingForm').reset();
    document.getElementById('formTitle').textContent = 'Add New Listing';
    document.getElementById('imagePreviewContainer').innerHTML = '';
    showPage('dashboard');
}

// Feature 1: Image preview handler
document.addEventListener('DOMContentLoaded', function() {
    const imagesInput = document.getElementById('listingImages');
    if (imagesInput) {
        imagesInput.addEventListener('change', function(e) {
            const container = document.getElementById('imagePreviewContainer');
            container.innerHTML = '';
            Array.from(this.files).slice(0, 5).forEach((file, index) => {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const preview = document.createElement('div');
                    preview.className = 'image-preview';
                    preview.innerHTML = `
                        <img src="${e.target.result}" alt="Preview">
                        <button class="image-preview-remove" onclick="removeImagePreview(${index})">×</button>
                    `;
                    container.appendChild(preview);
                };
                reader.readAsDataURL(file);
            });
        });
    }
});

// Display Functions
function displayListings(listings = null) {
    const container = document.getElementById('listingsContainer');
    const noListings = document.getElementById('noListings');
    const listingsToShow = listings || allListings;
    
    if (listingsToShow.length === 0) {
        container.innerHTML = '';
        noListings.classList.add('show');
        return;
    }
    
    noListings.classList.remove('show');
    container.innerHTML = listingsToShow.map(listing => createListingCard(listing, false)).join('');
}

// Feature 3: Display saved listings page
function displaySavedListings() {
    const container = document.getElementById('savedListingsContainer');
    const noSaved = document.getElementById('noSavedListings');
    
    const savedItems = allListings.filter(l => savedListings.includes(l.id));
    
    if (savedItems.length === 0) {
        container.innerHTML = '';
        noSaved.style.display = 'block';
        return;
    }
    
    noSaved.style.display = 'none';
    container.innerHTML = savedItems.map(listing => createListingCard(listing, false)).join('');
}

function displayUserListings() {
    if (!currentUser) return;
    
    const container = document.getElementById('dashboardListings');
    const userListings = allListings.filter(l => l.landlordId === currentUser.id);
    
    if (userListings.length === 0) {
        container.innerHTML = `
            <div class="no-listings show">
                <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                    <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
                <h3>No listings yet</h3>
                <p>Add your first property to get started</p>
                <button class="btn-primary" onclick="showPage('addListing')">Add Listing</button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = userListings.map(listing => createListingCard(listing, true)).join('');
}

function createListingCard(listing, isOwner) {
    const typeDisplay = {
        'bedsitter': 'Bedsitter',
        'apartment': 'Apartment',
        'house': 'House',
        'studio': 'Studio'
    };
    
    // Feature 3: Check if listing is saved
    const isSaved = savedListings.includes(listing.id);
    const saveButtonClass = isSaved ? 'saved' : '';
    
    // Feature 5: Generate verified badge HTML
    const verifiedBadge = listing.isVerified ? `<span class="verified-badge"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>Verified</span>` : '';
    
    const actions = isOwner ? `
        <button class="btn-contact btn-edit" onclick="editListing(${listing.id})">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
            Edit
        </button>
        <button class="btn-contact btn-delete" onclick="event.stopPropagation(); deleteListing(${listing.id})">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
            Delete
        </button>
    ` : `
        <button class="listing-heart ${saveButtonClass}" onclick="toggleSaveListing(event, ${listing.id})" title="Save listing">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </button>
        <button class="btn-contact btn-call" onclick="callLandlord('${listing.phone}')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
            </svg>
            Call
        </button>
        <button class="btn-contact btn-whatsapp" onclick="whatsappLandlord('${listing.whatsapp}')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
            </svg>
            WhatsApp
        </button>
    `;
    
    return `
        <div class="listing-card" onclick="showListingDetail(${listing.id})">
            <div class="listing-image-carousel">
                ${listing.images && listing.images.length > 0 ? `<img src="${listing.images[0]}" style="width: 100%; height: 200px; object-fit: cover;">` : `
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                        <polyline points="9 22 9 12 15 12 15 22"></polyline>
                    </svg>
                `}
            </div>
            <div class="listing-content">
                <div class="listing-header">
                    <div style="flex: 1;">
                        <h3 class="listing-title">${listing.title}${verifiedBadge}</h3>
                        <div class="listing-location">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                                <circle cx="12" cy="10" r="3"></circle>
                            </svg>
                            ${listing.estate}
                        </div>
                    </div>
                    <div class="listing-rent">
                        KES ${formatNumber(listing.rent)}
                        <div class="listing-rent-label">/month</div>
                    </div>
                </div>
                <div class="listing-details">
                    <div class="listing-detail">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="9" y1="3" x2="9" y2="21"></line>
                        </svg>
                        ${listing.rooms} Room${listing.rooms > 1 ? 's' : ''}
                    </div>
                    <div class="listing-detail">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                        </svg>
                        ${typeDisplay[listing.type] || listing.type}
                    </div>
                </div>
                <p class="listing-description">${listing.description}</p>
                <div class="listing-actions" onclick="event.stopPropagation()">
                    ${actions}
                </div>
            </div>
        </div>
    `;
}

function showListingDetail(id) {
    const listing = allListings.find(l => l.id === id);
    if (!listing) return;
    
    const typeDisplay = {
        'bedsitter': 'Bedsitter',
        'apartment': 'Apartment',
        'house': 'House',
        'studio': 'Studio'
    };
    
    // Feature 5: Add verified badge to modal
    const verifiedBadge = listing.isVerified ? `<span class="verified-badge" style="margin-left: 0; margin-top: 8px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>Verified Landlord</span>` : '';
    
    // Feature 3: Check if saved
    const isSaved = savedListings.includes(listing.id);
    
    // Feature 1: Image carousel in modal
    const imagesHTML = listing.images && listing.images.length > 0 ? `
        <div class="swiper listingDetailSwiper" style="margin-bottom: 20px;">
            <div class="swiper-wrapper">
                ${listing.images.map(img => `<div class="swiper-slide"><img src="${img}" style="width: 100%; height: 300px; object-fit: cover; border-radius: 8px;"></div>`).join('')}
            </div>
            <div class="swiper-button-next"></div>
            <div class="swiper-button-prev"></div>
            <div class="swiper-pagination"></div>
        </div>
    ` : '';
    
    const modal = document.getElementById('detailModal');
    const modalBody = document.getElementById('modalBody');
    
    modalBody.innerHTML = `
        ${imagesHTML}
        <h2 class="modal-title">${listing.title}</h2>
        ${verifiedBadge}
        <div class="modal-location">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
            </svg>
            ${listing.estate}
        </div>
        <div class="modal-rent">KES ${formatNumber(listing.rent)}/month</div>
        <div class="modal-details">
            <div class="modal-detail">
                <div class="modal-detail-label">Rooms</div>
                <div class="modal-detail-value">${listing.rooms}</div>
            </div>
            <div class="modal-detail">
                <div class="modal-detail-label">Type</div>
                <div class="modal-detail-value">${typeDisplay[listing.type] || listing.type}</div>
            </div>
            <div class="modal-detail">
                <div class="modal-detail-label">Posted</div>
                <div class="modal-detail-value">${formatDate(listing.createdAt)}</div>
            </div>
        </div>
        <div class="modal-description">${listing.description}</div>
        ${listing.latitude && listing.longitude ? `
        <div class="gps-coordinates" style="padding: 12px; background: #f5f5f5; border-radius: 8px; margin-bottom: 16px; font-size: 13px;">
            <div style="font-weight: 600; margin-bottom: 4px;">📍 GPS Location</div>
            <div>Latitude: ${listing.latitude.toFixed(4)}</div>
            <div>Longitude: ${listing.longitude.toFixed(4)}</div>
        </div>
        ` : ''}
        <div style="display: flex; gap: 12px; margin-bottom: 16px;">
            <button class="listing-heart ${isSaved ? 'saved' : ''}" onclick="toggleSaveListing(event, ${listing.id})" style="flex: 0 0 auto; background: white; border: 2px solid #ddd; padding: 10px 16px; border-radius: 8px; cursor: pointer;" title="Save listing">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                ${isSaved ? 'Saved' : 'Save'}
            </button>
        </div>
        <div class="modal-contact">
            <button class="btn-contact btn-call" style="flex: 1" onclick="callLandlord('${listing.phone}')">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                </svg>
                Call ${listing.phone}
            </button>
            <button class="btn-contact btn-whatsapp" style="flex: 1" onclick="whatsappLandlord('${listing.whatsapp}')">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                </svg>
                WhatsApp
            </button>
        </div>
    `;
    
    modal.classList.add('show');
    
    // Feature 1: Initialize carousel in modal if images exist
    setTimeout(() => {
        if (listing.images && listing.images.length > 1) {
            new Swiper('.listingDetailSwiper', {
                loop: true,
                navigation: {
                    nextEl: '.listingDetailSwiper .swiper-button-next',
                    prevEl: '.listingDetailSwiper .swiper-button-prev',
                },
                pagination: {
                    el: '.listingDetailSwiper .swiper-pagination',
                    clickable: true,
                }
            });
        }
    }, 100);
}

function closeModal() {
    const modal = document.getElementById('detailModal');
    modal.classList.remove('show');
}

// ==================== FEATURE IMPLEMENTATIONS ====================

// Feature 3: Save/Unsave Listing
function toggleSaveListing(event, listingId) {
    event.stopPropagation();
    const index = savedListings.indexOf(listingId);
    if (index > -1) {
        savedListings.splice(index, 1);
    } else {
        savedListings.push(listingId);
    }
    saveToLocalStorage();
    updateUI();
    // Update visual state
    const buttons = document.querySelectorAll(`[onclick*="toggleSaveListing(event, ${listingId})"]`);
    buttons.forEach(btn => {
        btn.classList.toggle('saved');
        btn.textContent = savedListings.includes(listingId) ? 'Saved' : 'Save';
    });
}

// Feature 7: Initialize Featured Listings Slider
function initializeFeaturedSlider() {
    const featuredListings = allListings.filter(l => l.isFeatured);
    const section = document.getElementById('featuredSection');
    
    if (featuredListings.length === 0) {
        section.style.display = 'none';
        return;
    }
    
    section.style.display = 'block';
    const wrapper = document.getElementById('featuredWrapper');
    wrapper.innerHTML = featuredListings.map(listing => `
        <div class="swiper-slide">
            <div class="featured-card" onclick="showListingDetail(${listing.id})">
                <div style="position: relative; height: 250px; overflow: hidden; border-radius: 12px 12px 0 0;">
                    ${listing.images && listing.images.length > 0 ? 
                        `<img src="${listing.images[0]}" style="width: 100%; height: 100%; object-fit: cover;">` :
                        `<svg width="100%" height="100%" viewBox="0 0 400 250" fill="none"><rect fill="#FFE5D9" width="400" height="250"/></svg>`
                    }
                    <span class="featured-badge">Featured</span>
                </div>
                <div style="padding: 20px;">
                    <h3 class="listing-title">${listing.title}</h3>
                    <div class="listing-location" style="margin-bottom: 12px;">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                            <circle cx="12" cy="10" r="3"></circle>
                        </svg>
                        ${listing.estate}
                    </div>
                    <div class="listing-rent" style="margin-bottom: 12px;">KES ${formatNumber(listing.rent)}<span style="font-size: 12px;"> /month</span></div>
                    <p class="listing-description">${listing.description.substring(0, 80)}...</p>
                </div>
            </div>
        </div>
    `).join('');
    
    // Initialize or destroy previous instance
    if (featuredSwiper) {
        featuredSwiper.destroy();
    }
    
    featuredSwiper = new Swiper('.featuredSwiper', {
        loop: true,
        autoplay: {
            delay: 5000,
            disableOnInteraction: false,
        },
        pagination: {
            el: '.featuredSwiper .swiper-pagination',
            clickable: true,
        },
        navigation: {
            nextEl: '.featuredSwiper .swiper-button-next',
            prevEl: '.featuredSwiper .swiper-button-prev',
        },
        slidesPerView: 1,
        spaceBetween: 20,
        breakpoints: {
            768: {
                slidesPerView: 2,
            },
            1024: {
                slidesPerView: 3,
            }
        }
    });
}

// Feature 8: Display Rent Comparison Chart
function displayRentComparisonChart() {
    const section = document.getElementById('chartSection');
    if (allListings.length === 0) {
        section.style.display = 'none';
        return;
    }
    
    section.style.display = 'block';
    
    // Calculate average rent by estate
    const estateRents = {};
    allListings.forEach(listing => {
        if (!estateRents[listing.estate]) {
            estateRents[listing.estate] = [];
        }
        estateRents[listing.estate].push(parseInt(listing.rent));
    });
    
    const estates = Object.keys(estateRents);
    const averages = estates.map(estate => {
        const rents = estateRents[estate];
        return Math.round(rents.reduce((a, b) => a + b, 0) / rents.length);
    });
    
    const ctx = document.getElementById('rentChart');
    if (!ctx) return;
    
    // Destroy previous chart if exists
    if (rentChartInstance) {
        rentChartInstance.destroy();
    }
    
    rentChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: estates,
            datasets: [{
                label: 'Average Monthly Rent (KES)',
                data: averages,
                backgroundColor: '#C75328',
                borderColor: '#A94522',
                borderWidth: 1,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        font: {
                            size: 14,
                            family: "inherit"
                        },
                        color: '#666',
                        padding: 15
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: '#f0f0f0',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#666',
                        font: {
                            size: 12,
                            family: "inherit"
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#666',
                        font: {
                            size: 12,
                            family: "inherit"
                        }
                    }
                }
            }
        }
    });
}

// Feature 2: Initialize Map View
function initializeMap() {
    const mapContainer = document.getElementById('map');
    if (!mapContainer || mapContainer.classList.contains('map-initialized')) return;
    
    mapContainer.classList.add('map-initialized');
    
    // Initialize Leaflet map - center on Kutus
    mapInstance = L.map('map').setView([-0.5, 37.5], 13);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(mapInstance);
    
    // Add markers for each listing
    const markersPanel = document.getElementById('mapListings');
    markersPanel.innerHTML = '';
    
    allListings.forEach(listing => {
        const lat = listing.latitude || -0.5 + (Math.random() - 0.5) * 0.1;
        const lon = listing.longitude || 37.5 + (Math.random() - 0.5) * 0.1;
        
        // Update listing with coordinates if not set
        if (!listing.latitude || !listing.longitude) {
            listing.latitude = lat;
            listing.longitude = lon;
        }
        
        // Create marker with custom icon
        const marker = L.circleMarker([lat, lon], {
            radius: 8,
            fillColor: '#C75328',
            color: '#fff',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8
        }).addTo(mapInstance);
        
        // Popup with listing info
        const popupContent = `
            <div style="padding: 10px;">
                <h4 style="margin: 0 0 4px 0; font-weight: 600;">${listing.title}</h4>
                <p style="margin: 0 0 4px 0; color: #C75328; font-weight: 600;">KES ${formatNumber(listing.rent)}/month</p>
                <p style="margin: 0; font-size: 13px; color: #666;">${listing.estate}</p>
                <button onclick="showListingDetail(${listing.id})" style="margin-top: 8px; padding: 6px 12px; background: #C75328; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px;">View Details</button>
            </div>
        `;
        marker.bindPopup(popupContent);
        
        // Add to listings panel
        const item = document.createElement('div');
        item.className = 'map-listing-item';
        item.innerHTML = `
            <h4>${listing.title}</h4>
            <p>${listing.estate} • ${listing.rooms} room(s)</p>
            <p style="color: #C75328; font-weight: 600;">KES ${formatNumber(listing.rent)}/month</p>
            <button onclick="showListingDetail(${listing.id})" style="width: 100%; padding: 8px; background: #C75328; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 13px; margin-top: 8px;">View</button>
        `;
        markersPanel.appendChild(item);
    });
    
    // Resize map to fit container
    setTimeout(() => {
        mapInstance.invalidateSize();
    }, 100);
}

// Feature 6: Floating Widget Functions
function toggleFloatingWidget() {
    const content = document.querySelector('.widget-content');
    content.classList.toggle('show');
}

function openWhatsappWidget() {
    const phone = prompt('Enter landlord phone number (e.g., 0712345678):');
    if (phone) {
        whatsappLandlord(phone);
        toggleFloatingWidget();
    }
}

function openCallWidget() {
    const phone = prompt('Enter landlord phone number (e.g., 0712345678):');
    if (phone) {
        callLandlord(phone);
        toggleFloatingWidget();
    }
}

// Remove image preview helper
function removeImagePreview(index) {
    const input = document.getElementById('listingImages');
    const dt = new DataTransfer();
    Array.from(input.files).forEach((file, i) => {
        if (i !== index) {
            dt.items.add(file);
        }
    });
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
}

// Contact Functions
function callLandlord(phone) {
    window.location.href = `tel:${phone}`;
}

function whatsappLandlord(phone) {
    const message = encodeURIComponent('Hi, I saw your property listing on Kutus Rentals and I\'m interested.');
    window.open(`https://wa.me/${phone.replace(/^0/, '254')}?text=${message}`, '_blank');
}

// Filter Functions
function populateLocationFilter() {
    const locationSelect = document.getElementById('filterLocation');
    const estates = [...new Set(allListings.map(l => l.estate))].sort();
    
    estates.forEach(estate => {
        const option = document.createElement('option');
        option.value = estate;
        option.textContent = estate;
        locationSelect.appendChild(option);
    });
}

function applyFilters() {
    const location = document.getElementById('filterLocation').value;
    const priceRange = document.getElementById('filterPrice').value;
    const rooms = document.getElementById('filterRooms').value;
    const type = document.getElementById('filterType').value;
    const distance = document.getElementById('filterDistance').value;  // Feature 4: Distance filter
    
    let filtered = allListings;
    
    // Filter by location
    if (location) {
        filtered = filtered.filter(l => l.estate === location);
    }
    
    // Filter by price range
    if (priceRange) {
        const [min, max] = priceRange.split('-').map(Number);
        filtered = filtered.filter(l => {
            const rent = parseInt(l.rent);
            return rent >= min && rent <= max;
        });
    }
    
    // Filter by rooms
    if (rooms) {
        filtered = filtered.filter(l => l.rooms === rooms);
    }
    
    // Filter by type
    if (type) {
        filtered = filtered.filter(l => l.type === type);
    }
    
    // Feature 4: Filter by distance (simplified - in real app, use geolocation API)
    if (distance) {
        const distanceKm = parseInt(distance);
        // Reference point: Kutus Town center (approximate coordinates)
        const centerLat = -0.5;
        const centerLon = 37.5;
        filtered = filtered.filter(l => {
            const lat = l.latitude || centerLat;
            const lon = l.longitude || centerLon;
            const dist = Math.sqrt(Math.pow(lat - centerLat, 2) + Math.pow(lon - centerLon, 2)) * 111; // rough conversion to km
            return dist <= distanceKm;
        });
    }
    
    displayListings(filtered);
}

// Utility Functions
function checkAuthAndList() {
    if (currentUser) {
        showPage('addListing');
    } else {
        alert('Please sign in to list your property');
        showPage('login');
    }
}

function validatePhone(phone) {
    const phoneRegex = /^(\+?254|0)?[17]\d{8}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

function formatNumber(num) {
    return parseInt(num).toLocaleString();
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('detailModal');
    if (event.target === modal) {
        closeModal();
    }
}
// API Base URL
const API_BASE = 'http://localhost/influencer-system/backend/api';

// Current user state
let currentUser = null;

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    // Update user interface based on login state
    updateUI();
    
    // Check for stored user session
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
        updateUI();
        showSection('influencers');
        loadInfluencers();
    }
    
    // Setup event listeners
    setupEventListeners();
    
    // Show home section by default
    showSection('home');
});

// Setup event listeners
function setupEventListeners() {
    // Login form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Register form
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
    
    // User type radio buttons
    const userTypeRadios = document.querySelectorAll('input[name="user_type"]');
    userTypeRadios.forEach(radio => {
        radio.addEventListener('change', toggleRegistrationFields);
    });
}

// Toggle registration fields based on user type
function toggleRegistrationFields() {
    const userType = document.querySelector('input[name="user_type"]:checked').value;
    const influencerFields = document.getElementById('influencer-fields');
    const brandFields = document.getElementById('brand-fields');
    
    if (userType === 'influencer') {
        influencerFields.style.display = 'block';
        brandFields.style.display = 'none';
    } else {
        influencerFields.style.display = 'none';
        brandFields.style.display = 'block';
    }
}

// Handle login
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    try {
        const response = await fetch(`${API_BASE}/login.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            updateUI();
            showSection('home');
            alert('Login successful!');
        } else {
            alert('Login failed: ' + data.message);
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('An error occurred during login');
    }
}

// Handle registration
async function handleRegister(e) {
    e.preventDefault();
    
    const userType = document.querySelector('input[name="user_type"]:checked').value;
    const username = document.getElementById('reg-username').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    
    let registrationData = {
        username,
        email,
        password,
        user_type: userType
    };
    
    // Add type-specific data
    if (userType === 'influencer') {
        registrationData.full_name = document.getElementById('full-name').value;
        registrationData.category = document.getElementById('category').value;
    } else {
        registrationData.company_name = document.getElementById('company-name').value;
        registrationData.industry = document.getElementById('industry').value;
    }
    
    try {
        const response = await fetch(`${API_BASE}/register.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(registrationData)
        });
        
        const data = await response.json();
        
        if (response.ok || response.status === 201) {
            alert('Registration successful! Please login.');
            showSection('login');
        } else {
            alert('Registration failed: ' + data.message);
        }
    } catch (error) {
        console.error('Registration error:', error);
        alert('An error occurred during registration');
    }
}

// Show specific section
function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show requested section
    const targetSection = document.getElementById(`${sectionId}-section`);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Load content for specific sections
    if (sectionId === 'influencers') {
        loadInfluencers();
    } else if (sectionId === 'campaigns' && currentUser) {
        loadCampaigns();
    }
}

// Update UI based on login state
function updateUI() {
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const userMenu = document.getElementById('user-menu');
    const userName = document.getElementById('user-name');
    
    if (currentUser) {
        // User is logged in
        if (loginBtn) loginBtn.style.display = 'none';
        if (registerBtn) registerBtn.style.display = 'none';
        if (userMenu) userMenu.style.display = 'flex';
        if (userName) userName.textContent = currentUser.username;
    } else {
        // User is not logged in
        if (loginBtn) loginBtn.style.display = 'block';
        if (registerBtn) registerBtn.style.display = 'block';
        if (userMenu) userMenu.style.display = 'none';
    }
}

// Logout function
function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateUI();
    showSection('home');
    alert('Logged out successfully!');
}

// Load influencers with filters
async function loadInfluencers() {
    const category = document.getElementById('category-filter')?.value || '';
    const minFollowers = document.getElementById('min-followers')?.value || 0;
    const maxPrice = document.getElementById('max-price')?.value || 1000000;
    
    try {
        // In a real application, you would fetch from the API
        // For demo purposes, we'll use sample data
        const sampleInfluencers = [
            {
                id: 1,
                full_name: "Alex Tech",
                username: "tech_guru",
                category: "tech",
                followers_count: 50000,
                engagement_rate: 4.5,
                avg_views: 10000,
                avg_likes: 4500,
                min_price: 500,
                max_price: 2000,
                bio: "Technology reviewer and gadget enthusiast"
            },
            {
                id: 2,
                full_name: "Mia Foodie",
                username: "foodie_queen",
                category: "food",
                followers_count: 80000,
                engagement_rate: 6.2,
                avg_views: 15000,
                avg_likes: 7500,
                min_price: 300,
                max_price: 1500,
                bio: "Food blogger and recipe creator"
            },
            {
                id: 3,
                full_name: "Fashion Star",
                username: "style_icon",
                category: "fashion",
                followers_count: 120000,
                engagement_rate: 8.1,
                avg_views: 25000,
                avg_likes: 12000,
                min_price: 1000,
                max_price: 5000,
                bio: "Fashion influencer and stylist"
            }
        ];
        
        // Apply filters
        let filteredInfluencers = sampleInfluencers.filter(influencer => {
            return (!category || influencer.category === category) &&
                   influencer.followers_count >= minFollowers &&
                   influencer.min_price <= maxPrice;
        });
        
        displayInfluencers(filteredInfluencers);
    } catch (error) {
        console.error('Error loading influencers:', error);
        document.getElementById('influencers-list').innerHTML = 
            '<p class="error">Error loading influencers. Please try again later.</p>';
    }
}

// Display influencers in the grid
function displayInfluencers(influencers) {
    const container = document.getElementById('influencers-list');
    
    if (!influencers || influencers.length === 0) {
        container.innerHTML = '<p class="no-results">No influencers found matching your criteria.</p>';
        return;
    }
    
    container.innerHTML = influencers.map(influencer => `
        <div class="influencer-card">
            <div class="influencer-header">
                <h3>${influencer.full_name}</h3>
                <p>@${influencer.username}</p>
            </div>
            <div class="influencer-body">
                <p>${influencer.bio}</p>
                <div class="stats">
                    <div class="stat">
                        <div class="stat-value">${formatNumber(influencer.followers_count)}</div>
                        <div class="stat-label">Followers</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value">${influencer.engagement_rate}%</div>
                        <div class="stat-label">Engagement</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value">$${influencer.min_price}</div>
                        <div class="stat-label">Starting Price</div>
                    </div>
                </div>
                <div class="influencer-meta">
                    <span class="category-badge">${capitalizeFirst(influencer.category)}</span>
                </div>
                ${currentUser && currentUser.user_type === 'brand' ? 
                    `<button class="btn-primary" style="width: 100%; margin-top: 1rem;" 
                     onclick="approachInfluencer(${influencer.id})">
                        <i class="fas fa-paper-plane"></i> Approach
                    </button>` : 
                    ''}
            </div>
        </div>
    `).join('');
}

// Search influencers
function searchInfluencers() {
    loadInfluencers();
}

// Approach influencer (demo function)
function approachInfluencer(influencerId) {
    if (!currentUser) {
        alert('Please login as a brand to approach influencers');
        showSection('login');
        return;
    }
    
    if (currentUser.user_type !== 'brand') {
        alert('Only brands can approach influencers');
        return;
    }
    
    alert(`Approaching influencer #${influencerId}. In a real application, this would open a messaging interface.`);
}

// Load campaigns (demo function)
function loadCampaigns() {
    const container = document.getElementById('campaigns-content');
    
    if (currentUser?.user_type === 'brand') {
        container.innerHTML = `
            <div class="campaigns-controls">
                <button class="btn-primary" onclick="createCampaign()">
                    <i class="fas fa-plus"></i> Create Campaign
                </button>
            </div>
            <div class="campaigns-list">
                <div class="campaign-card">
                    <h3>Summer Tech Launch</h3>
                    <p>Promote our new tech gadget for the summer season</p>
                    <div class="campaign-stats">
                        <span>Budget: $5000</span>
                        <span>Deadline: 2023-12-31</span>
                        <span>Status: Open</span>
                    </div>
                </div>
            </div>
        `;
    } else {
        container.innerHTML = '<p>Login as a brand to create and manage campaigns.</p>';
    }
}

// Create campaign (demo function)
function createCampaign() {
    alert('Create Campaign feature would open a form here. This is a demo.');
}

// Helper functions
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

function capitalizeFirst(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}
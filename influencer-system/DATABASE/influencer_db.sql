-- Create Database
CREATE DATABASE IF NOT EXISTS influencer_db;
USE influencer_db;

-- Users Table (Common for both Influencers and Brands)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    user_type ENUM('influencer', 'brand', 'admin') NOT NULL,
    profile_picture VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Influencers Table
CREATE TABLE influencers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    bio TEXT,
    category ENUM('fashion', 'beauty', 'tech', 'gaming', 'lifestyle', 'food', 'travel') NOT NULL,
    followers_count INT DEFAULT 0,
    engagement_rate DECIMAL(5,2) DEFAULT 0,
    avg_views INT DEFAULT 0,
    avg_likes INT DEFAULT 0,
    min_price DECIMAL(10,2),
    max_price DECIMAL(10,2),
    platforms JSON,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Brands Table
CREATE TABLE brands (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE NOT NULL,
    company_name VARCHAR(100) NOT NULL,
    industry VARCHAR(100),
    description TEXT,
    website VARCHAR(255),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Campaigns Table
CREATE TABLE campaigns (
    id INT AUTO_INCREMENT PRIMARY KEY,
    brand_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    budget DECIMAL(10,2),
    deadline DATE,
    status ENUM('open', 'in_progress', 'completed', 'cancelled') DEFAULT 'open',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE CASCADE
);

-- Bids/Proposals Table
CREATE TABLE bids (
    id INT AUTO_INCREMENT PRIMARY KEY,
    campaign_id INT NOT NULL,
    influencer_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    proposal_text TEXT,
    status ENUM('pending', 'accepted', 'rejected', 'countered') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
    FOREIGN KEY (influencer_id) REFERENCES influencers(id) ON DELETE CASCADE
);

-- Messages Table
CREATE TABLE messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sender_id INT NOT NULL,
    receiver_id INT NOT NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Payments Table
CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    bid_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'completed', 'failed') DEFAULT 'pending',
    transaction_id VARCHAR(100),
    payment_date TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bid_id) REFERENCES bids(id) ON DELETE CASCADE
);

-- Insert Sample Data
INSERT INTO users (username, email, password, user_type) VALUES
('admin', 'admin@system.com', '$2y$10$YourHashedPasswordHere', 'admin'),
('tech_guru', 'guru@tech.com', '$2y$10$YourHashedPasswordHere', 'influencer'),
('foodie_queen', 'queen@food.com', '$2y$10$YourHashedPasswordHere', 'influencer'),
('brand_x', 'contact@brandx.com', '$2y$10$YourHashedPasswordHere', 'brand');

INSERT INTO influencers (user_id, full_name, bio, category, followers_count, engagement_rate, min_price, max_price) VALUES
(2, 'Alex Tech', 'Technology reviewer and gadget enthusiast', 'tech', 50000, 4.5, 500, 2000),
(3, 'Mia Foodie', 'Food blogger and recipe creator', 'food', 80000, 6.2, 300, 1500);

INSERT INTO brands (user_id, company_name, industry, description) VALUES
(4, 'Brand X', 'Technology', 'Innovative tech solutions provider');
CREATE DATABASE IF NOT EXISTS movie_booking;
USE movie_booking;

CREATE TABLE IF NOT EXISTS admin (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL
);

CREATE TABLE IF NOT EXISTS movies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    poster_url VARCHAR(255),
    show_time VARCHAR(100),
    price DECIMAL(10, 2) NOT NULL,
    language VARCHAR(50) DEFAULT 'English'
);

CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    movie_id INT NOT NULL,
    seats TEXT NOT NULL,
    booking_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
);

-- Insert default admin if not exists
INSERT IGNORE INTO admin (username, password) VALUES ('admin', '$2b$10$yUcpC7M31pn9CdnrQCtBmusM8HGLPG4bK4OWUkPw3wocKoLs9mjqm');

-- Insert sample movies
INSERT IGNORE INTO movies (title, description, poster_url, show_time, price, language) VALUES 
('Interstellar', 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.', 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&q=80&w=300&h=450', '20:00', 12.50, 'English'),
('The Dark Knight', 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham.', 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&q=80&w=300&h=450', '18:30', 10.00, 'English'),
('Inception', 'A thief who steals corporate secrets through the use of dream-sharing technology.', 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?auto=format&fit=crop&q=80&w=300&h=450', '21:15', 11.00, 'English'),
('Parasite', 'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.', 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&q=80&w=300&h=450', '19:00', 9.50, 'Korean'),
('Manjummel Boys', 'A group of friends from a small town in Kerala face unexpected challenges during their trip to Guna Caves.', 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=300&h=450', '18:00', 12.00, 'Malayalam');

CREATE DATABASE IF NOT EXISTS java_cosmic_barbershop
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE java_cosmic_barbershop;

CREATE TABLE IF NOT EXISTS barbers (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    rating DECIMAL(2,1) NOT NULL DEFAULT 5.0,
    experience_years TINYINT UNSIGNED NOT NULL DEFAULT 0,
    photo_url VARCHAR(500) NULL,
    status ENUM('Available','Unavailable') NOT NULL DEFAULT 'Available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS services (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price INT UNSIGNED NOT NULL,
    icon VARCHAR(12) NOT NULL DEFAULT '✂',
    description VARCHAR(500) NULL,
    status ENUM('Active','Inactive') NOT NULL DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Data awal barber. Jalankan seed ini sekali pada database baru.
INSERT INTO barbers (name, rating, experience_years, photo_url, status)
SELECT 'Andi Pratama', 4.9, 4, 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&q=80', 'Available'
WHERE NOT EXISTS (SELECT 1 FROM barbers);
INSERT INTO barbers (name, rating, experience_years, photo_url, status)
SELECT 'Rizky Maulana', 4.8, 3, 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=700&q=80', 'Available'
WHERE (SELECT COUNT(*) FROM barbers) = 1;
INSERT INTO barbers (name, rating, experience_years, photo_url, status)
SELECT 'Fajar Akbar', 4.9, 5, 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=700&q=80', 'Available'
WHERE (SELECT COUNT(*) FROM barbers) = 2;

INSERT INTO services (name, price, icon, description, status)
SELECT 'Classic Haircut', 30000, '✂', 'Potongan klasik rapi untuk everyday look.', 'Active'
WHERE NOT EXISTS (SELECT 1 FROM services);
INSERT INTO services (name, price, icon, description, status)
SELECT 'Haircut + Wash', 40000, '◉', 'Potong rambut sekaligus hair wash.', 'Active'
WHERE (SELECT COUNT(*) FROM services) = 1;
INSERT INTO services (name, price, icon, description, status)
SELECT 'Haircut + Styling', 45000, '✦', 'Potongan dengan styling sesuai gaya.', 'Active'
WHERE (SELECT COUNT(*) FROM services) = 2;
INSERT INTO services (name, price, icon, description, status)
SELECT 'Premium Package', 60000, '♛', 'Haircut, wash, styling & hot towel.', 'Active'
WHERE (SELECT COUNT(*) FROM services) = 3;

CREATE DATABASE IF NOT EXISTS nihudigital_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE nihudigital_db;

CREATE TABLE IF NOT EXISTS candidates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    mobile VARCHAR(15) NOT NULL,
    dob DATE NOT NULL,
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    current_address TEXT NOT NULL,
    qualification VARCHAR(100) NOT NULL,
    technical_skills VARCHAR(255) NOT NULL,
    experience_level ENUM('Fresher', 'Experienced') NOT NULL,
    github_url VARCHAR(255) NOT NULL,
    portfolio_url VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Dummy demonstration records (No real candidate data)
INSERT INTO candidates (
    full_name, email, mobile, dob, gender, current_address, 
    qualification, technical_skills, experience_level, github_url, portfolio_url
) VALUES 
(
    'Aarav Sharma', 'aarav.demo@example.com', '9876543210', '2002-05-14', 'Male',
    '42 MG Road, Jaipur, Rajasthan', 'B.Tech Computer Science',
    'React.js, JavaScript, HTML, CSS', 'Fresher',
    'https://github.com/aarav-demo', 'https://aarav-demo.vercel.app'
),
(
    'Priya Verma', 'priya.demo@example.com', '9123456789', '2000-11-22', 'Female',
    '18 Baner Road, Pune, Maharashtra', 'MCA',
    'PHP, MySQL, React.js, JavaScript, HTML, CSS', 'Experienced',
    'https://github.com/priya-demo', NULL
);
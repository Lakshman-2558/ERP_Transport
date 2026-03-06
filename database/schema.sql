-- ============================================================
-- Transport ERP Module - MySQL Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS transport_erp;
USE transport_erp;

-- ============================================================
-- 1. USERS & AUTHENTICATION
-- ============================================================
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(15),
    role ENUM('STUDENT', 'TRANSPORT_MANAGER', 'ADMIN') NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_role (role),
    INDEX idx_users_email (email)
) ENGINE=InnoDB;

-- ============================================================
-- 2. ROUTES
-- ============================================================
CREATE TABLE routes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    route_name VARCHAR(100) NOT NULL,
    route_code VARCHAR(20) NOT NULL UNIQUE,
    start_location VARCHAR(200) NOT NULL,
    end_location VARCHAR(200) NOT NULL,
    total_distance_km DECIMAL(8, 2),
    estimated_time_minutes INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_by BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_route_code (route_code),
    INDEX idx_route_active (is_active)
) ENGINE=InnoDB;

CREATE TABLE route_stops (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    route_id BIGINT NOT NULL,
    stop_name VARCHAR(200) NOT NULL,
    stop_order INT NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    estimated_arrival_offset_min INT DEFAULT 0,
    FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE,
    INDEX idx_route_stops (route_id, stop_order)
) ENGINE=InnoDB;

-- ============================================================
-- 3. FLEET MANAGEMENT
-- ============================================================
CREATE TABLE fleets (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    fleet_number VARCHAR(20) NOT NULL UNIQUE,
    vehicle_registration_no VARCHAR(30) NOT NULL UNIQUE,
    vehicle_type ENUM('BUS', 'MINI_BUS', 'VAN') DEFAULT 'BUS',
    make VARCHAR(50),
    model VARCHAR(50),
    year_of_manufacture INT,
    seating_capacity INT NOT NULL,
    fuel_type ENUM('DIESEL', 'PETROL', 'CNG', 'ELECTRIC') DEFAULT 'DIESEL',
    insurance_expiry_date DATE,
    pollution_certificate_expiry DATE,
    road_tax_expiry_date DATE,
    fitness_certificate_expiry DATE,
    status ENUM('ACTIVE', 'UNDER_MAINTENANCE', 'BREAKDOWN', 'RETIRED') DEFAULT 'ACTIVE',
    created_by BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_fleet_number (fleet_number),
    INDEX idx_fleet_status (status),
    INDEX idx_insurance_expiry (insurance_expiry_date),
    INDEX idx_pollution_expiry (pollution_certificate_expiry),
    INDEX idx_road_tax_expiry (road_tax_expiry_date)
) ENGINE=InnoDB;

CREATE TABLE fleet_oil_consumption (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    fleet_id BIGINT NOT NULL,
    consumption_date DATE NOT NULL,
    liters_consumed DECIMAL(8, 2) NOT NULL,
    cost_per_liter DECIMAL(8, 2) NOT NULL,
    total_cost DECIMAL(10, 2) GENERATED ALWAYS AS (liters_consumed * cost_per_liter) STORED,
    odometer_reading DECIMAL(10, 2),
    remarks VARCHAR(500),
    recorded_by BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (fleet_id) REFERENCES fleets(id) ON DELETE CASCADE,
    FOREIGN KEY (recorded_by) REFERENCES users(id),
    INDEX idx_oil_fleet_date (fleet_id, consumption_date),
    INDEX idx_oil_date (consumption_date)
) ENGINE=InnoDB;

CREATE TABLE fleet_maintenance (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    fleet_id BIGINT NOT NULL,
    maintenance_type ENUM('REPAIR', 'SERVICE', 'TYRE_CHANGE', 'BATTERY', 'ENGINE', 'BODY_WORK', 'OTHER') NOT NULL,
    description TEXT,
    maintenance_date DATE NOT NULL,
    cost DECIMAL(10, 2) NOT NULL,
    vendor_name VARCHAR(200),
    next_service_date DATE,
    recorded_by BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (fleet_id) REFERENCES fleets(id) ON DELETE CASCADE,
    FOREIGN KEY (recorded_by) REFERENCES users(id),
    INDEX idx_maintenance_fleet (fleet_id),
    INDEX idx_maintenance_date (maintenance_date)
) ENGINE=InnoDB;

-- ============================================================
-- 4. TRIP MANAGEMENT
-- ============================================================
CREATE TABLE trips (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_code VARCHAR(20) NOT NULL UNIQUE,
    route_id BIGINT NOT NULL,
    fleet_id BIGINT NOT NULL,
    driver_name VARCHAR(100),
    driver_phone VARCHAR(15),
    trip_type ENUM('MORNING_PICKUP', 'EVENING_DROP', 'SPECIAL') DEFAULT 'MORNING_PICKUP',
    departure_time TIME NOT NULL,
    arrival_time TIME,
    status ENUM('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'BREAKDOWN') DEFAULT 'SCHEDULED',
    trip_date DATE NOT NULL,
    current_latitude DECIMAL(10, 8),
    current_longitude DECIMAL(11, 8),
    last_location_update TIMESTAMP NULL,
    created_by BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (route_id) REFERENCES routes(id),
    FOREIGN KEY (fleet_id) REFERENCES fleets(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_trip_code (trip_code),
    INDEX idx_trip_date (trip_date),
    INDEX idx_trip_route (route_id),
    INDEX idx_trip_status (status)
) ENGINE=InnoDB;

CREATE TABLE trip_location_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_id BIGINT NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    speed_kmh DECIMAL(6, 2),
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    INDEX idx_trip_location (trip_id, recorded_at)
) ENGINE=InnoDB;

-- ============================================================
-- 5. STUDENT & BUS PASS
-- ============================================================
CREATE TABLE students (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    student_roll_no VARCHAR(30) NOT NULL UNIQUE,
    branch VARCHAR(100) NOT NULL,
    department VARCHAR(100),
    academic_year VARCHAR(20) NOT NULL,
    semester INT,
    guardian_name VARCHAR(100),
    guardian_phone VARCHAR(15),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_student_roll (student_roll_no),
    INDEX idx_student_branch (branch),
    INDEX idx_student_year (academic_year)
) ENGINE=InnoDB;

CREATE TABLE bus_passes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    pass_number VARCHAR(30) NOT NULL UNIQUE,
    student_id BIGINT NOT NULL,
    route_id BIGINT NOT NULL,
    trip_id BIGINT,
    boarding_stop_id BIGINT,
    issue_date DATE NOT NULL,
    expiry_date DATE NOT NULL,
    status ENUM('ACTIVE', 'EXPIRED', 'SUSPENDED', 'PENDING') DEFAULT 'PENDING',
    academic_year VARCHAR(20),
    fee_amount DECIMAL(10, 2),
    fee_paid BOOLEAN DEFAULT FALSE,
    qr_code_data VARCHAR(500),
    issued_by BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (route_id) REFERENCES routes(id),
    FOREIGN KEY (trip_id) REFERENCES trips(id),
    FOREIGN KEY (boarding_stop_id) REFERENCES route_stops(id),
    FOREIGN KEY (issued_by) REFERENCES users(id),
    INDEX idx_pass_number (pass_number),
    INDEX idx_pass_student (student_id),
    INDEX idx_pass_status (status),
    INDEX idx_pass_expiry (expiry_date)
) ENGINE=InnoDB;

-- ============================================================
-- 6. NOTIFICATIONS
-- ============================================================
CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    notification_type ENUM('BREAKDOWN', 'TRIP_CANCEL', 'RENEWAL_REMINDER', 'PASS_EXPIRY', 'GENERAL') NOT NULL,
    reference_type VARCHAR(50),
    reference_id BIGINT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_notif_user (user_id, is_read),
    INDEX idx_notif_type (notification_type)
) ENGINE=InnoDB;

-- ============================================================
-- 7. ANALYTICS VIEWS (for fast query access)
-- ============================================================

-- Route-wise student count
CREATE OR REPLACE VIEW vw_route_student_count AS
SELECT 
    r.id AS route_id,
    r.route_name,
    r.route_code,
    COUNT(bp.id) AS student_count
FROM routes r
LEFT JOIN bus_passes bp ON r.id = bp.route_id AND bp.status = 'ACTIVE'
GROUP BY r.id, r.route_name, r.route_code;

-- Fleet oil consumption summary (daily)
CREATE OR REPLACE VIEW vw_fleet_oil_daily AS
SELECT 
    f.id AS fleet_id,
    f.fleet_number,
    foc.consumption_date,
    SUM(foc.liters_consumed) AS total_liters,
    SUM(foc.total_cost) AS total_cost
FROM fleets f
JOIN fleet_oil_consumption foc ON f.id = foc.fleet_id
GROUP BY f.id, f.fleet_number, foc.consumption_date;

-- Fleet oil consumption summary (monthly)
CREATE OR REPLACE VIEW vw_fleet_oil_monthly AS
SELECT 
    f.id AS fleet_id,
    f.fleet_number,
    YEAR(foc.consumption_date) AS consumption_year,
    MONTH(foc.consumption_date) AS consumption_month,
    SUM(foc.liters_consumed) AS total_liters,
    SUM(foc.total_cost) AS total_cost
FROM fleets f
JOIN fleet_oil_consumption foc ON f.id = foc.fleet_id
GROUP BY f.id, f.fleet_number, YEAR(foc.consumption_date), MONTH(foc.consumption_date);

-- Branch-wise student traveling report
CREATE OR REPLACE VIEW vw_branch_student_travel AS
SELECT 
    s.branch,
    s.academic_year,
    r.route_name,
    COUNT(bp.id) AS student_count
FROM students s
JOIN bus_passes bp ON s.id = bp.student_id AND bp.status = 'ACTIVE'
JOIN routes r ON bp.route_id = r.id
GROUP BY s.branch, s.academic_year, r.route_name;

-- Students traveling without bus pass
CREATE OR REPLACE VIEW vw_students_without_pass AS
SELECT 
    s.id AS student_id,
    s.student_roll_no,
    u.full_name,
    s.branch,
    s.academic_year
FROM students s
JOIN users u ON s.user_id = u.id
LEFT JOIN bus_passes bp ON s.id = bp.student_id AND bp.status = 'ACTIVE'
WHERE bp.id IS NULL;

-- Fleet renewal reminders (items expiring in next 15 days)
CREATE OR REPLACE VIEW vw_fleet_renewal_reminders AS
SELECT 
    f.id AS fleet_id,
    f.fleet_number,
    f.vehicle_registration_no,
    'INSURANCE' AS renewal_type,
    f.insurance_expiry_date AS expiry_date,
    DATEDIFF(f.insurance_expiry_date, CURDATE()) AS days_remaining
FROM fleets f WHERE f.insurance_expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 15 DAY)
UNION ALL
SELECT 
    f.id, f.fleet_number, f.vehicle_registration_no,
    'POLLUTION_CERTIFICATE', f.pollution_certificate_expiry,
    DATEDIFF(f.pollution_certificate_expiry, CURDATE())
FROM fleets f WHERE f.pollution_certificate_expiry BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 15 DAY)
UNION ALL
SELECT 
    f.id, f.fleet_number, f.vehicle_registration_no,
    'ROAD_TAX', f.road_tax_expiry_date,
    DATEDIFF(f.road_tax_expiry_date, CURDATE())
FROM fleets f WHERE f.road_tax_expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 15 DAY);

-- Fleet maintenance cost summary
CREATE OR REPLACE VIEW vw_fleet_maintenance_summary AS
SELECT 
    f.id AS fleet_id,
    f.fleet_number,
    fm.maintenance_type,
    COUNT(fm.id) AS maintenance_count,
    SUM(fm.cost) AS total_cost,
    MAX(fm.maintenance_date) AS last_maintenance_date
FROM fleets f
JOIN fleet_maintenance fm ON f.id = fm.fleet_id
GROUP BY f.id, f.fleet_number, fm.maintenance_type;

-- ============================================================
-- 8. SEED DATA
-- ============================================================

-- Default Admin User (password: admin123 - bcrypt encoded)
INSERT INTO users (username, password, email, full_name, phone, role) VALUES
('admin', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin@university.edu', 'System Administrator', '9999999999', 'ADMIN'),
('transport_mgr', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'transport@university.edu', 'Transport Manager', '9999999998', 'TRANSPORT_MANAGER'),
('student1', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'student1@university.edu', 'John Doe', '9999999997', 'STUDENT'),
('student2', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'student2@university.edu', 'Jane Smith', '9999999996', 'STUDENT');

-- Routes
INSERT INTO routes (route_name, route_code, start_location, end_location, total_distance_km, estimated_time_minutes, is_active, created_by) VALUES
('Route1', 'R001', 'City Center', 'University Campus', 25.5, 45, TRUE, 1),
('Route2', 'R002', 'East Station', 'University Campus', 18.0, 35, TRUE, 1),
('Route3', 'R003', 'West Town', 'University Campus', 30.0, 55, TRUE, 1),
('Route4', 'R004', 'North Colony', 'University Campus', 22.0, 40, TRUE, 1),
('Route5', 'R005', 'South Park', 'University Campus', 15.0, 30, TRUE, 1);

-- Fleets
INSERT INTO fleets (fleet_number, vehicle_registration_no, vehicle_type, make, model, year_of_manufacture, seating_capacity, fuel_type, insurance_expiry_date, pollution_certificate_expiry, road_tax_expiry_date, status, created_by) VALUES
('Fleet1', 'KA-01-AB-1234', 'BUS', 'Tata', 'Starbus', 2020, 52, 'DIESEL', '2026-06-15', '2026-04-10', '2026-12-31', 'ACTIVE', 1),
('Fleet2', 'KA-01-AB-1235', 'BUS', 'Ashok Leyland', 'Viking', 2019, 48, 'DIESEL', '2026-03-20', '2026-03-18', '2026-11-30', 'ACTIVE', 1),
('Fleet3', 'KA-01-AB-1236', 'MINI_BUS', 'Force', 'Traveller', 2021, 26, 'DIESEL', '2026-08-01', '2026-07-15', '2027-01-31', 'ACTIVE', 1),
('Fleet4', 'KA-01-AB-1237', 'BUS', 'Eicher', 'Skyline', 2018, 50, 'DIESEL', '2026-05-10', '2026-04-05', '2026-10-31', 'ACTIVE', 1),
('Fleet5', 'KA-01-AB-1238', 'BUS', 'Tata', 'Starbus Ultra', 2022, 54, 'DIESEL', '2026-09-20', '2026-08-25', '2027-03-31', 'ACTIVE', 1);

-- Route Stops
INSERT INTO route_stops (route_id, stop_name, stop_order, latitude, longitude, estimated_arrival_offset_min) VALUES
(1, 'City Center Bus Stand', 1, 12.9716, 77.5946, 0),
(1, 'MG Road', 2, 12.9753, 77.6066, 10),
(1, 'Indiranagar', 3, 12.9784, 77.6408, 20),
(1, 'University Campus', 4, 12.9352, 77.6245, 45),
(2, 'East Station', 1, 12.9916, 77.6146, 0),
(2, 'Whitefield', 2, 12.9698, 77.7500, 15),
(2, 'University Campus', 3, 12.9352, 77.6245, 35),
(3, 'West Town', 1, 12.9516, 77.5346, 0),
(3, 'Rajajinagar', 2, 12.9914, 77.5527, 20),
(3, 'University Campus', 3, 12.9352, 77.6245, 55);

-- Trips
INSERT INTO trips (trip_code, route_id, fleet_id, driver_name, driver_phone, trip_type, departure_time, arrival_time, status, trip_date, created_by) VALUES
('T001', 1, 1, 'Ravi Kumar', '8888888881', 'MORNING_PICKUP', '07:00:00', '07:45:00', 'SCHEDULED', '2026-03-05', 2),
('T002', 2, 2, 'Suresh B', '8888888882', 'MORNING_PICKUP', '07:15:00', '07:50:00', 'SCHEDULED', '2026-03-05', 2),
('T003', 3, 3, 'Mahesh R', '8888888883', 'MORNING_PICKUP', '06:45:00', '07:40:00', 'SCHEDULED', '2026-03-05', 2),
('T004', 4, 4, 'Ganesh P', '8888888884', 'MORNING_PICKUP', '07:00:00', '07:40:00', 'SCHEDULED', '2026-03-05', 2),
('T005', 5, 5, 'Dinesh S', '8888888885', 'MORNING_PICKUP', '07:30:00', '08:00:00', 'SCHEDULED', '2026-03-05', 2),
('T006', 1, 1, 'Ravi Kumar', '8888888881', 'EVENING_DROP', '17:00:00', '17:45:00', 'SCHEDULED', '2026-03-05', 2),
('T007', 2, 2, 'Suresh B', '8888888882', 'EVENING_DROP', '17:00:00', '17:35:00', 'SCHEDULED', '2026-03-05', 2);

-- Students
INSERT INTO students (user_id, student_roll_no, branch, department, academic_year, semester, guardian_name, guardian_phone, address) VALUES
(3, 'CSE2023001', 'Computer Science', 'CSE', '2023-2024', 4, 'Robert Doe', '7777777771', '123, MG Road, Bangalore'),
(4, 'ECE2023001', 'Electronics', 'ECE', '2023-2024', 4, 'Mary Smith', '7777777772', '456, East Station Road, Bangalore');

-- Bus Passes
INSERT INTO bus_passes (pass_number, student_id, route_id, trip_id, boarding_stop_id, issue_date, expiry_date, status, academic_year, fee_amount, fee_paid, qr_code_data, issued_by) VALUES
('BP2023001', 1, 1, 1, 2, '2025-07-01', '2026-06-30', 'ACTIVE', '2023-2024', 15000.00, TRUE, 'BP2023001-CSE2023001-R001', 2),
('BP2023002', 2, 2, 2, 5, '2025-07-01', '2026-06-30', 'ACTIVE', '2023-2024', 12000.00, TRUE, 'BP2023002-ECE2023001-R002', 2);

-- Oil Consumption Records
INSERT INTO fleet_oil_consumption (fleet_id, consumption_date, liters_consumed, cost_per_liter, odometer_reading, remarks, recorded_by) VALUES
(1, '2026-03-01', 20.0, 95.50, 45200.00, 'Daily route fill', 2),
(2, '2026-03-01', 5.0, 95.50, 32100.00, 'Short route', 2),
(3, '2026-03-01', 15.0, 95.50, 28500.00, 'Regular fill', 2),
(4, '2026-03-01', 18.0, 95.50, 51000.00, 'Daily route fill', 2),
(5, '2026-03-01', 22.0, 95.50, 15300.00, 'Full tank', 2),
(1, '2026-03-02', 18.5, 96.00, 45450.00, 'Daily route fill', 2),
(2, '2026-03-02', 6.0, 96.00, 32250.00, 'Short route', 2);

-- Maintenance Records
INSERT INTO fleet_maintenance (fleet_id, maintenance_type, description, maintenance_date, cost, vendor_name, next_service_date, recorded_by) VALUES
(1, 'SERVICE', 'Regular 10000km service', '2026-02-15', 5500.00, 'Tata Authorized Service', '2026-05-15', 2),
(2, 'TYRE_CHANGE', 'Front tyres replaced', '2026-01-20', 12000.00, 'MRF Tyres Dealer', NULL, 2),
(3, 'REPAIR', 'AC compressor repair', '2026-02-28', 8500.00, 'Cool Air Services', NULL, 2),
(4, 'BATTERY', 'Battery replacement', '2026-02-10', 6500.00, 'Exide Battery Point', NULL, 2);

-- Notifications
INSERT INTO notifications (user_id, title, message, notification_type, reference_type, reference_id) VALUES
(2, 'Fleet2 Insurance Expiring', 'Fleet2 (KA-01-AB-1235) insurance expires on 2026-03-20. Please renew.', 'RENEWAL_REMINDER', 'FLEET', 2),
(2, 'Fleet2 Pollution Certificate Expiring', 'Fleet2 (KA-01-AB-1235) pollution certificate expires on 2026-03-18. Please renew.', 'RENEWAL_REMINDER', 'FLEET', 2);

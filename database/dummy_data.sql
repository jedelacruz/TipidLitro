-- =====================================================================================
-- TipidLitro — dummy (demo) data for MySQL / MariaDB
-- =====================================================================================
--
-- WHAT IT ADDS
--   5 demo accounts, 8 garage vehicles, 25 fuel-log fill-ups, monthly budgets, 8 saved trips,
--   7 price alerts, 9 notifications, 6 community station price reports, 14 trip statistics
--   and 10 assistant questions. Dates are relative to the day you import it, so "this month"
--   in My Garage always has data.
--
-- WHAT IT DOES NOT TOUCH
--   Real data the app downloads by itself: fuel_prices, price_adjustments, doe_documents,
--   market_series, forecasts, news_articles, stations, vehicle_presets, api_cache,
--   integration_log, job_runs. Those come from DOE, OpenStreetMap and the other sources.
--
-- DEMO ACCOUNTS (every password: Demo@2026)
--   admin@demo.tipidlitro.test   Juan Dela Cruz   admin (sees the Integration Monitor)
--   maria@demo.tipidlitro.test   Maria Santos     car commuter, Quezon City
--   jose@demo.tipidlitro.test    Jose Reyes       motorcycle delivery rider
--   ana@demo.tipidlitro.test     Ana Bautista     EV + scooter owner
--   carlo@demo.tipidlitro.test   Carlo Mendoza    diesel SUV + van, weekend trips
--
-- BEFORE YOU IMPORT
--   Start TipidLitro once with DB_CLIENT=mysql (npm start) so the tables exist.
--
-- HOW TO IMPORT (either one)
--   phpMyAdmin: select the "tipidlitro" database -> Import -> choose this file -> Import.
--   PowerShell (XAMPP):  Get-Content database\dummy_data.sql -Raw -Encoding UTF8 | C:\xampp\mysql\bin\mysql.exe -u root --default-character-set=utf8mb4 tipidlitro
--
-- SAFE TO RUN AGAIN: it first deletes only the previous demo accounts (*@demo.tipidlitro.test)
-- and everything linked to them, then adds everything again. Your own accounts are untouched.
--
-- TO REMOVE THE DEMO DATA LATER: run the three DELETE statements in "1. Clean up" below.
-- =====================================================================================

SET NAMES utf8mb4;
START TRANSACTION;

-- -------------------------------------------------------------------------------------
-- 1. Clean up earlier demo data (foreign keys remove vehicles, logs, trips, alerts,
--    notifications and price reports of these accounts automatically)
-- -------------------------------------------------------------------------------------
DELETE FROM trip_logs WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@demo.tipidlitro.test');
DELETE FROM chat_logs WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@demo.tipidlitro.test');
DELETE FROM users WHERE email LIKE '%@demo.tipidlitro.test';

-- -------------------------------------------------------------------------------------
-- 2. Users (password for all: Demo@2026, stored as scrypt hashes like real sign-ups)
-- -------------------------------------------------------------------------------------
INSERT INTO users (email, name, password_hash, role, monthly_budget, home_region, created_at) VALUES
('admin@demo.tipidlitro.test', 'Juan Dela Cruz', 'scrypt$35354OskIaRj+K1jf+Uuzg==$e5wGEtqXYgoS0kYtEmGpoiYwcfj6UxAhfkz72wmuy+MqaKoYQ5oMfn0AnyzwVLRNQuGufI/PVCDlXJJMWK9QWQ==', 'admin', 5000.00, 'NCR', NOW() - INTERVAL 90 DAY);
SET @admin = LAST_INSERT_ID();

INSERT INTO users (email, name, password_hash, role, monthly_budget, home_region, created_at) VALUES
('maria@demo.tipidlitro.test', 'Maria Santos', 'scrypt$EWqAUs3F0kaQn9O6+HoGDQ==$CRGoNgrzfhLkfD9jt5mRzGNrosJ0KO0ERqrZFY4VIS82Dn71g7K8LGOI2Sk4Fx9BWg3e1jHl2ixduyBwOwg3Cg==', 'user', 6000.00, 'NCR', NOW() - INTERVAL 75 DAY);
SET @maria = LAST_INSERT_ID();

INSERT INTO users (email, name, password_hash, role, monthly_budget, home_region, created_at) VALUES
('jose@demo.tipidlitro.test', 'Jose Reyes', 'scrypt$NlN9Y1K4gEhE9zATp+qiIA==$BqXzmCNi/52zsWDPVxVvZKvvV1yAW/+7AAazLlLnSmDEsj71vFb45x86qZCSxvNwpfIjlFwGq3NMya2FTLve4g==', 'user', 2500.00, 'NCR', NOW() - INTERVAL 60 DAY);
SET @jose = LAST_INSERT_ID();

INSERT INTO users (email, name, password_hash, role, monthly_budget, home_region, created_at) VALUES
('ana@demo.tipidlitro.test', 'Ana Bautista', 'scrypt$SnseFOa+rwBCG/4D1mQR/Q==$oAoHC6X9i7SIMaCNXEMsY5alU6IlijHOwq9jMCcxx5WyFuDOAfjw90VkJijUNNs0kbLX9qjIt0zR/96DCJy3CA==', 'user', 1500.00, 'NCR', NOW() - INTERVAL 40 DAY);
SET @ana = LAST_INSERT_ID();

INSERT INTO users (email, name, password_hash, role, monthly_budget, home_region, created_at) VALUES
('carlo@demo.tipidlitro.test', 'Carlo Mendoza', 'scrypt$fUIg3xKrU76Kr58gYW7L8w==$6V4CSOAt5bXm4lqS8XQKsHBYGkQoTKRRcfmwlOKty0vehu+1ruKMDKpNqVmW/a+5q4j4IKcq0rJVtZYSpbNnuQ==', 'user', 9000.00, 'South Luzon', NOW() - INTERVAL 20 DAY);
SET @carlo = LAST_INSERT_ID();

-- -------------------------------------------------------------------------------------
-- 3. Garage vehicles (preset_slug links to vehicle_presets; plate_digit is for number coding)
-- -------------------------------------------------------------------------------------
INSERT INTO user_vehicles (user_id, name, preset_slug, category, fuel_type, product, kmpl, mass_kg, engine_cc, tank_liters, is_default, created_at, plate_digit) VALUES
(@admin, 'Toyota Vios 1.3 (family car)', 'toyota-vios', 'car', 'gasoline', 'RON91', 14.0, 1150, 1329, 42, 1, NOW() - INTERVAL 89 DAY, 5);
SET @admin_vios = LAST_INSERT_ID();

INSERT INTO user_vehicles (user_id, name, preset_slug, category, fuel_type, product, kmpl, mass_kg, engine_cc, tank_liters, is_default, created_at, plate_digit) VALUES
(@maria, 'Toyota Vios 1.3', 'toyota-vios', 'car', 'gasoline', 'RON91', 13.5, 1150, 1329, 42, 1, NOW() - INTERVAL 74 DAY, 3);
SET @maria_vios = LAST_INSERT_ID();

INSERT INTO user_vehicles (user_id, name, preset_slug, category, fuel_type, product, kmpl, mass_kg, engine_cc, tank_liters, is_default, created_at, plate_digit) VALUES
(@jose, 'Honda Click 125 (delivery)', 'honda-click-125', 'motorcycle', 'gasoline', 'RON91', 48.0, 175, 125, 5.5, 1, NOW() - INTERVAL 59 DAY, NULL);
SET @jose_click = LAST_INSERT_ID();

INSERT INTO user_vehicles (user_id, name, preset_slug, category, fuel_type, product, kmpl, mass_kg, engine_cc, tank_liters, is_default, created_at, plate_digit) VALUES
(@jose, 'Yamaha NMAX 155', 'yamaha-nmax-155', 'motorcycle', 'gasoline', 'RON95', 40.0, 200, 155, 7.1, 0, NOW() - INTERVAL 30 DAY, NULL);

INSERT INTO user_vehicles (user_id, name, preset_slug, category, fuel_type, product, kmpl, mass_kg, engine_cc, tank_liters, is_default, created_at, plate_digit) VALUES
(@ana, 'BYD Dolphin (EV)', 'byd-dolphin', 'car', 'electric', 'ELECTRICITY', 6.8, 1500, NULL, NULL, 1, NOW() - INTERVAL 39 DAY, 8);

INSERT INTO user_vehicles (user_id, name, preset_slug, category, fuel_type, product, kmpl, mass_kg, engine_cc, tank_liters, is_default, created_at, plate_digit) VALUES
(@ana, 'Honda Click 125', 'honda-click-125', 'motorcycle', 'gasoline', 'RON91', 46.0, 175, 125, 5.5, 0, NOW() - INTERVAL 39 DAY, NULL);
SET @ana_click = LAST_INSERT_ID();

INSERT INTO user_vehicles (user_id, name, preset_slug, category, fuel_type, product, kmpl, mass_kg, engine_cc, tank_liters, is_default, created_at, plate_digit) VALUES
(@carlo, 'Mitsubishi Montero Sport', NULL, 'suv', 'diesel', 'DIESEL', 10.5, 2100, 2442, 68, 1, NOW() - INTERVAL 19 DAY, 7);
SET @carlo_montero = LAST_INSERT_ID();

INSERT INTO user_vehicles (user_id, name, preset_slug, category, fuel_type, product, kmpl, mass_kg, engine_cc, tank_liters, is_default, created_at, plate_digit) VALUES
(@carlo, 'Toyota Hiace Commuter (business)', 'toyota-hiace', 'van', 'diesel', 'DIESEL', 8.5, 2300, 2755, 70, 0, NOW() - INTERVAL 19 DAY, 2);
SET @carlo_hiace = LAST_INSERT_ID();

-- -------------------------------------------------------------------------------------
-- 4. Fuel log (full-tank fill-ups; consecutive odometer readings give the real km/L)
--    total_cost = liters x price_per_liter
-- -------------------------------------------------------------------------------------
INSERT INTO fuel_logs (user_id, vehicle_id, filled_on, odometer_km, liters, price_per_liter, total_cost, full_tank, product, station_name, notes, created_at) VALUES
-- Juan's Vios (~14 km/L)
(@admin, @admin_vios, CURDATE() - INTERVAL 70 DAY, 24150, 31.20, 64.10, ROUND(31.20 * 64.10, 2), 1, 'RON91', 'Petron EDSA Cubao', NULL, NOW() - INTERVAL 70 DAY),
(@admin, @admin_vios, CURDATE() - INTERVAL 52 DAY, 24585, 30.80, 65.30, ROUND(30.80 * 65.30, 2), 1, 'RON91', 'Shell Katipunan', NULL, NOW() - INTERVAL 52 DAY),
(@admin, @admin_vios, CURDATE() - INTERVAL 33 DAY, 25012, 30.40, 66.20, ROUND(30.40 * 66.20, 2), 1, 'RON91', 'Caltex Aurora Blvd', NULL, NOW() - INTERVAL 33 DAY),
(@admin, @admin_vios, CURDATE() - INTERVAL 14 DAY, 25449, 31.10, 66.90, ROUND(31.10 * 66.90, 2), 1, 'RON91', 'Petron EDSA Cubao', 'Before the Tuesday hike', NOW() - INTERVAL 14 DAY),
(@admin, @admin_vios, CURDATE() - INTERVAL 2 DAY, 25880, 30.60, 67.50, ROUND(30.60 * 67.50, 2), 1, 'RON91', 'Seaoil Commonwealth', NULL, NOW() - INTERVAL 2 DAY),
-- Maria's Vios (city driving, ~13.5 km/L)
(@maria, @maria_vios, CURDATE() - INTERVAL 60 DAY, 51200, 32.00, 64.80, ROUND(32.00 * 64.80, 2), 1, 'RON91', 'Shell Timog', NULL, NOW() - INTERVAL 60 DAY),
(@maria, @maria_vios, CURDATE() - INTERVAL 46 DAY, 51630, 31.50, 65.40, ROUND(31.50 * 65.40, 2), 1, 'RON91', 'Petron Quezon Ave', NULL, NOW() - INTERVAL 46 DAY),
(@maria, @maria_vios, CURDATE() - INTERVAL 31 DAY, 52055, 31.80, 66.20, ROUND(31.80 * 66.20, 2), 1, 'RON91', 'Shell Timog', NULL, NOW() - INTERVAL 31 DAY),
(@maria, @maria_vios, CURDATE() - INTERVAL 17 DAY, 52480, 31.20, 66.90, ROUND(31.20 * 66.90, 2), 1, 'RON91', 'Cleanfuel Banawe', 'Cheaper by ₱1.80/L', NOW() - INTERVAL 17 DAY),
(@maria, @maria_vios, CURDATE() - INTERVAL 4 DAY, 52900, 31.40, 67.50, ROUND(31.40 * 67.50, 2), 1, 'RON91', 'Petron Quezon Ave', NULL, NOW() - INTERVAL 4 DAY),
-- Jose's Click (daily deliveries, ~48 km/L)
(@jose, @jose_click, CURDATE() - INTERVAL 35 DAY, 18020, 4.60, 65.90, ROUND(4.60 * 65.90, 2), 1, 'RON91', 'Petron Mindanao Ave', NULL, NOW() - INTERVAL 35 DAY),
(@jose, @jose_click, CURDATE() - INTERVAL 31 DAY, 18240, 4.50, 66.20, ROUND(4.50 * 66.20, 2), 1, 'RON91', 'Unioil Tandang Sora', NULL, NOW() - INTERVAL 31 DAY),
(@jose, @jose_click, CURDATE() - INTERVAL 26 DAY, 18465, 4.70, 66.20, ROUND(4.70 * 66.20, 2), 1, 'RON91', 'Petron Mindanao Ave', NULL, NOW() - INTERVAL 26 DAY),
(@jose, @jose_click, CURDATE() - INTERVAL 20 DAY, 18690, 4.60, 66.90, ROUND(4.60 * 66.90, 2), 1, 'RON91', 'Cleanfuel Visayas Ave', NULL, NOW() - INTERVAL 20 DAY),
(@jose, @jose_click, CURDATE() - INTERVAL 13 DAY, 18910, 4.50, 66.90, ROUND(4.50 * 66.90, 2), 1, 'RON91', 'Unioil Tandang Sora', NULL, NOW() - INTERVAL 13 DAY),
(@jose, @jose_click, CURDATE() - INTERVAL 7 DAY, 19135, 4.70, 67.50, ROUND(4.70 * 67.50, 2), 1, 'RON91', 'Petron Mindanao Ave', NULL, NOW() - INTERVAL 7 DAY),
(@jose, @jose_click, CURDATE() - INTERVAL 1 DAY, 19360, 4.60, 67.50, ROUND(4.60 * 67.50, 2), 1, 'RON91', 'Cleanfuel Visayas Ave', NULL, NOW() - INTERVAL 1 DAY),
-- Ana's Click (light use)
(@ana, @ana_click, CURDATE() - INTERVAL 25 DAY, 6400, 4.10, 66.20, ROUND(4.10 * 66.20, 2), 1, 'RON91', 'Shell Marikina', NULL, NOW() - INTERVAL 25 DAY),
(@ana, @ana_click, CURDATE() - INTERVAL 9 DAY, 6590, 4.00, 67.50, ROUND(4.00 * 67.50, 2), 1, 'RON91', 'Shell Marikina', NULL, NOW() - INTERVAL 9 DAY),
-- Carlo's Montero (~10.5 km/L) and Hiace (~8.5 km/L)
(@carlo, @carlo_montero, CURDATE() - INTERVAL 18 DAY, 88200, 55.00, 80.10, ROUND(55.00 * 80.10, 2), 1, 'DIESEL', 'Petron SLEX Southbound', 'Trip to Batangas', NOW() - INTERVAL 18 DAY),
(@carlo, @carlo_montero, CURDATE() - INTERVAL 11 DAY, 88780, 54.20, 81.60, ROUND(54.20 * 81.60, 2), 1, 'DIESEL', 'Shell Alabang', NULL, NOW() - INTERVAL 11 DAY),
(@carlo, @carlo_montero, CURDATE() - INTERVAL 3 DAY, 89350, 53.80, 82.40, ROUND(53.80 * 82.40, 2), 1, 'DIESEL', 'Caltex Sucat', 'Tagaytay weekend', NOW() - INTERVAL 3 DAY),
(@carlo, @carlo_hiace, CURDATE() - INTERVAL 16 DAY, 143500, 60.00, 80.10, ROUND(60.00 * 80.10, 2), 1, 'DIESEL', 'Petron Bicutan', NULL, NOW() - INTERVAL 16 DAY),
(@carlo, @carlo_hiace, CURDATE() - INTERVAL 8 DAY, 144010, 59.50, 81.60, ROUND(59.50 * 81.60, 2), 1, 'DIESEL', 'Petron Bicutan', NULL, NOW() - INTERVAL 8 DAY),
(@carlo, @carlo_hiace, CURDATE() - INTERVAL 1 DAY, 144515, 59.20, 82.40, ROUND(59.20 * 82.40, 2), 1, 'DIESEL', 'Seaoil Sucat', NULL, NOW() - INTERVAL 1 DAY);

-- -------------------------------------------------------------------------------------
-- 5. Saved trips (payload = the Trip Planner settings, so "Open" restores the trip)
--    o / d = "lat,lng,label", v = vehicle preset, k = km/L, p = fuel product
-- -------------------------------------------------------------------------------------
INSERT INTO saved_trips (user_id, name, origin_label, destination_label, distance_km, cost_php, payload, created_at) VALUES
(@admin, 'Weekend: Cubao to Tagaytay', 'Cubao, Quezon City', 'Tagaytay, Cavite', 61.4, 402.80, '{"o":"14.61990,121.05090,Cubao, Quezon City","d":"14.11530,120.96210,Tagaytay, Cavite","v":"toyota-vios","k":14,"p":"RON91"}', NOW() - INTERVAL 20 DAY),
(@admin, 'Office commute', 'SM North EDSA, Quezon City', 'Ayala Avenue, Makati', 18.4, 86.30, '{"o":"14.65660,121.02900,SM North EDSA, Quezon City","d":"14.55470,121.02440,Ayala Avenue, Makati","v":"toyota-vios","k":14,"p":"RON91"}', NOW() - INTERVAL 10 DAY),
(@maria, 'Home to UP Diliman', 'Banawe, Quezon City', 'UP Diliman, Quezon City', 9.2, 46.00, '{"o":"14.62790,121.00330,Banawe, Quezon City","d":"14.65380,121.06850,UP Diliman, Quezon City","v":"toyota-vios","k":13.5,"p":"RON91"}', NOW() - INTERVAL 15 DAY),
(@maria, 'Christmas visit: QC to Baguio', 'Quezon City', 'Baguio City', 246.0, 1230.00, '{"o":"14.67600,121.04370,Quezon City","d":"16.40230,120.59600,Baguio City","v":"toyota-vios","k":13.5,"p":"RON91"}', NOW() - INTERVAL 3 DAY),
(@jose, 'Delivery loop: Fairview to Makati', 'Fairview, Quezon City', 'Makati CBD', 26.5, 37.30, '{"o":"14.71380,121.06520,Fairview, Quezon City","d":"14.55470,121.02440,Makati CBD","v":"honda-click-125","k":48,"p":"RON91"}', NOW() - INTERVAL 12 DAY),
(@ana, 'EV trip: Marikina to BGC', 'Marikina City', 'Bonifacio Global City, Taguig', 16.8, 31.00, '{"o":"14.65070,121.10290,Marikina City","d":"14.55100,121.04820,Bonifacio Global City, Taguig","v":"byd-dolphin","p":"ELECTRICITY"}', NOW() - INTERVAL 8 DAY),
(@carlo, 'Family trip: Alabang to Batangas City', 'Alabang, Muntinlupa', 'Batangas City', 82.0, 643.50, '{"o":"14.42330,121.04160,Alabang, Muntinlupa","d":"13.75650,121.05830,Batangas City","k":10.5,"p":"DIESEL"}', NOW() - INTERVAL 18 DAY),
(@carlo, 'Hiace route: Sucat to Calamba', 'Sucat, Parañaque', 'Calamba, Laguna', 36.5, 353.80, '{"o":"14.46300,121.04900,Sucat, Parañaque","d":"14.21170,121.16530,Calamba, Laguna","v":"toyota-hiace","k":8.5,"p":"DIESEL"}', NOW() - INTERVAL 6 DAY);

-- -------------------------------------------------------------------------------------
-- 6. Price alerts (kind: below | above | adjustment | rollback)
-- -------------------------------------------------------------------------------------
INSERT INTO price_alerts (user_id, kind, region, product, threshold, active, last_triggered, created_at) VALUES
(@admin, 'below', 'NCR', 'RON91', 65.00, 1, NULL, NOW() - INTERVAL 30 DAY),
(@admin, 'adjustment', 'NCR', 'RON91', NULL, 1, NULL, NOW() - INTERVAL 30 DAY),
(@maria, 'below', 'NCR', 'RON91', 60.00, 1, NULL, NOW() - INTERVAL 40 DAY),
(@maria, 'rollback', 'NCR', 'RON91', NULL, 1, NULL, NOW() - INTERVAL 40 DAY),
(@jose, 'above', 'NCR', 'RON91', 70.00, 1, NULL, NOW() - INTERVAL 25 DAY),
(@carlo, 'above', 'NCR', 'DIESEL', 85.00, 1, NULL, NOW() - INTERVAL 15 DAY),
(@carlo, 'rollback', 'NCR', 'DIESEL', NULL, 1, NULL, NOW() - INTERVAL 15 DAY);

-- -------------------------------------------------------------------------------------
-- 7. Notifications (the bell menu); read_at NULL = unread
-- -------------------------------------------------------------------------------------
INSERT INTO notifications (user_id, title, body, link, created_at, read_at) VALUES
(@admin, 'New DOE prices', 'This week''s NCR pump prices are in. RON91 common price: ₱67.50/L.', '#/prices', NOW() - INTERVAL 2 DAY, NULL),
(@admin, 'Price adjustment announced', 'Gasoline -₱1.50/L, diesel -₱3.80/L, kerosene -₱5.80/L from Tuesday.', '#/prices', NOW() - INTERVAL 9 DAY, NOW() - INTERVAL 8 DAY),
(@maria, 'Rollback expected', 'Price Watch expects a gasoline rollback next Tuesday. If your tank allows, wait.', '#/watch', NOW() - INTERVAL 1 DAY, NULL),
(@maria, 'Monthly budget: 70% used', 'You have spent ₱4,200 of your ₱6,000 fuel budget this month.', '#/garage', NOW() - INTERVAL 3 DAY, NULL),
(@jose, 'New DOE prices', 'This week''s NCR pump prices are in. RON91 common price: ₱67.50/L.', '#/prices', NOW() - INTERVAL 2 DAY, NOW() - INTERVAL 2 DAY),
(@ana, 'Welcome to TipidLitro', 'Add your vehicles in My Garage to get costs based on your real km/L.', '#/garage', NOW() - INTERVAL 39 DAY, NOW() - INTERVAL 39 DAY),
(@carlo, 'Diesel rollback expected', 'Price Watch expects diesel to go down about ₱2.75/L next Tuesday.', '#/watch', NOW() - INTERVAL 1 DAY, NULL),
(@carlo, 'Price adjustment announced', 'Diesel -₱3.80/L from Tuesday.', '#/prices', NOW() - INTERVAL 9 DAY, NULL),
(@carlo, 'Welcome to TipidLitro', 'Set a monthly budget in My Garage to track your fuel spending.', '#/garage', NOW() - INTERVAL 19 DAY, NOW() - INTERVAL 18 DAY);

-- -------------------------------------------------------------------------------------
-- 8. Community price reports. They must point at real stations, so each one picks a
--    station of that brand from YOUR stations table (skipped if none is downloaded yet).
-- -------------------------------------------------------------------------------------
INSERT INTO community_prices (station_osm_id, user_id, product, price, note, reported_at)
  SELECT osm_id, @maria, 'RON91', 66.85, 'Promo for card holders', NOW() - INTERVAL 5 HOUR FROM stations WHERE brand = 'Shell' ORDER BY id LIMIT 1;
INSERT INTO community_prices (station_osm_id, user_id, product, price, note, reported_at)
  SELECT osm_id, @jose, 'RON91', 65.70, NULL, NOW() - INTERVAL 1 DAY FROM stations WHERE brand = 'Cleanfuel' ORDER BY id LIMIT 1;
INSERT INTO community_prices (station_osm_id, user_id, product, price, note, reported_at)
  SELECT osm_id, @jose, 'RON91', 66.10, NULL, NOW() - INTERVAL 2 DAY FROM stations WHERE brand = 'Petron' ORDER BY id LIMIT 1;
INSERT INTO community_prices (station_osm_id, user_id, product, price, note, reported_at)
  SELECT osm_id, @carlo, 'DIESEL', 81.90, 'Long queue in the morning', NOW() - INTERVAL 6 HOUR FROM stations WHERE brand = 'Petron' ORDER BY id LIMIT 1 OFFSET 1;
INSERT INTO community_prices (station_osm_id, user_id, product, price, note, reported_at)
  SELECT osm_id, @carlo, 'DIESEL', 80.95, NULL, NOW() - INTERVAL 1 DAY FROM stations WHERE brand = 'Seaoil' ORDER BY id LIMIT 1;
INSERT INTO community_prices (station_osm_id, user_id, product, price, note, reported_at)
  SELECT osm_id, @admin, 'RON95', 64.90, NULL, NOW() - INTERVAL 3 HOUR FROM stations WHERE brand = 'Caltex' ORDER BY id LIMIT 1;

-- -------------------------------------------------------------------------------------
-- 9. Trip statistics (what the Trip Planner records for the Integration Monitor's Usage tab;
--    no places are stored). Some are signed-in demo users, some anonymous visitors.
-- -------------------------------------------------------------------------------------
INSERT INTO trip_logs (user_id, vehicle_name, vehicle_category, fuel_type, product, region, distance_km, liters, cost, round_trip, stops, created_at) VALUES
(@admin, 'Toyota Vios 1.3', 'car', 'gasoline', 'RON91', 'NCR', 61.4, 5.97, 402.80, 0, 0, NOW() - INTERVAL 20 DAY),
(@admin, 'Toyota Vios 1.3', 'car', 'gasoline', 'RON91', 'NCR', 36.8, 2.56, 172.60, 1, 0, NOW() - INTERVAL 10 DAY),
(@maria, 'Toyota Vios 1.3', 'car', 'gasoline', 'RON91', 'NCR', 246.0, 18.22, 1230.00, 0, 1, NOW() - INTERVAL 3 DAY),
(@maria, 'Toyota Vios 1.3', 'car', 'gasoline', 'RON91', 'NCR', 9.2, 0.68, 46.00, 0, 0, NOW() - INTERVAL 15 DAY),
(@jose, 'Honda Click 125', 'motorcycle', 'gasoline', 'RON91', 'NCR', 26.5, 0.55, 37.30, 0, 3, NOW() - INTERVAL 12 DAY),
(@jose, 'Honda Click 125', 'motorcycle', 'gasoline', 'RON91', 'NCR', 42.0, 0.88, 59.10, 1, 2, NOW() - INTERVAL 2 DAY),
(@ana, 'BYD Dolphin (EV)', 'car', 'electric', 'ELECTRICITY', 'NCR', 16.8, 2.47, 31.00, 0, 0, NOW() - INTERVAL 8 DAY),
(@carlo, 'Mitsubishi Montero Sport', 'suv', 'diesel', 'DIESEL', 'NCR', 82.0, 7.85, 643.50, 0, 0, NOW() - INTERVAL 18 DAY),
(@carlo, 'Toyota Hiace Commuter Diesel', 'van', 'diesel', 'DIESEL', 'South Luzon', 36.5, 4.29, 353.80, 0, 1, NOW() - INTERVAL 6 DAY),
(NULL, 'Toyota Vios 1.3', 'car', 'gasoline', 'RON91', 'NCR', 12.3, 0.95, 64.10, 0, 0, NOW() - INTERVAL 5 DAY),
(NULL, 'Honda Click 125', 'motorcycle', 'gasoline', 'RON91', 'NCR', 8.4, 0.18, 12.10, 0, 0, NOW() - INTERVAL 4 DAY),
(NULL, 'Toyota Innova 2.8 Diesel', 'mpv', 'diesel', 'DIESEL', 'NCR', 95.0, 9.31, 767.00, 1, 0, NOW() - INTERVAL 3 DAY),
(NULL, 'BYD Atto 3 (EV)', 'suv', 'electric', 'ELECTRICITY', 'NCR', 22.0, 3.67, 45.90, 0, 0, NOW() - INTERVAL 2 DAY),
(NULL, 'Yamaha NMAX 155', 'motorcycle', 'gasoline', 'RON95', 'NCR', 15.6, 0.39, 25.40, 0, 0, NOW() - INTERVAL 1 DAY);

-- -------------------------------------------------------------------------------------
-- 10. Assistant questions (intent = what Litro understood; provider = rules or gemini)
-- -------------------------------------------------------------------------------------
INSERT INTO chat_logs (user_id, message, intent, provider, created_at) VALUES
(@admin, 'Magkano from Cubao to Tagaytay by Vios?', 'trip_cost', 'rules', NOW() - INTERVAL 20 DAY),
(@maria, 'Will gasoline go down next week?', 'forecast', 'rules', NOW() - INTERVAL 2 DAY),
(@maria, 'How much is RON91 in Quezon City?', 'price_lookup', 'rules', NOW() - INTERVAL 6 DAY),
(@jose, '₱300 sa Click, gaano kalayo?', 'budget_range', 'rules', NOW() - INTERVAL 11 DAY),
(@jose, 'Click vs NMAX for 40 km', 'compare_vehicles', 'rules', NOW() - INTERVAL 9 DAY),
(@ana, 'Magkano ang diesel noong June 2022?', 'price_lookup', 'rules', NOW() - INTERVAL 7 DAY),
(@carlo, 'Will diesel go up next week?', 'forecast', 'rules', NOW() - INTERVAL 1 DAY),
(@carlo, 'Montero vs Hiace for 80 km', 'compare_vehicles', 'rules', NOW() - INTERVAL 5 DAY),
(NULL, 'Paano gamitin ito?', 'help', 'rules', NOW() - INTERVAL 4 DAY),
(NULL, 'Sino ang presidente?', 'out_of_scope', 'rules', NOW() - INTERVAL 3 DAY);

COMMIT;

-- Quick check after importing:
-- SELECT u.name, u.role, COUNT(DISTINCT v.id) vehicles, COUNT(DISTINCT l.id) fill_ups
--   FROM users u LEFT JOIN user_vehicles v ON v.user_id = u.id LEFT JOIN fuel_logs l ON l.user_id = u.id
--  WHERE u.email LIKE '%@demo.tipidlitro.test' GROUP BY u.id;

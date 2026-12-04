SET NAMES utf8mb4;

CREATE TABLE areas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  south DECIMAL(9,6) NOT NULL,
  west DECIMAL(9,6) NOT NULL,
  north DECIMAL(9,6) NOT NULL,
  east DECIMAL(9,6) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_areas_bounds CHECK (south < north AND west < east)
);

ALTER TABLE catches
  ADD COLUMN area_id INT NULL AFTER species_id,
  ADD CONSTRAINT fk_catches_area
    FOREIGN KEY (area_id) REFERENCES areas(id) ON DELETE SET NULL;

-- 화면 확인용 예시 구역입니다. 실제 위치에 맞게 수정하세요.
INSERT INTO areas (name, south, west, north, east) VALUES
('테스트 구역 A', 36.370000, 127.500000, 36.385000, 127.520000),
('테스트 구역 B', 36.390000, 127.520000, 36.405000, 127.545000),
('테스트 구역 C', 36.350000, 127.540000, 36.365000, 127.560000);
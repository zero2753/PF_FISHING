SET NAMES utf8mb4;

CREATE TABLE catches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  species_id INT NULL,                      -- 어종을 모르면 비워둘 수 있음
  caught_at DATE NOT NULL,                  -- 잡은 날
  location VARCHAR(100) NULL,
  length_cm DECIMAL(5,1) NULL,
  memo TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_catches_species
    FOREIGN KEY (species_id) REFERENCES species(id) ON DELETE SET NULL
);

CREATE TABLE catch_photos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  catch_id INT NOT NULL,
  file_name VARCHAR(100) NOT NULL UNIQUE,   -- 원본 파일 (랜덤 이름)
  thumb_name VARCHAR(100) NOT NULL,         -- 앨범용 썸네일
  uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,   -- 업로드 시각 (자동)
  CONSTRAINT fk_photos_catch
    FOREIGN KEY (catch_id) REFERENCES catches(id) ON DELETE CASCADE
);
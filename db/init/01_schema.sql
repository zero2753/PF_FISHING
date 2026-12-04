SET NAMES utf8mb4;

CREATE TABLE species (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  closed_start CHAR(5) NULL,          -- 금어기 시작 'MM-DD'
  closed_end CHAR(5) NULL,            -- 금어기 종료 'MM-DD'
  min_length_cm DECIMAL(5,1) NULL,    -- 금지체장
  length_type VARCHAR(20) NULL,       -- 전장, 체장 등 측정 기준
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 개발용 더미 데이터입니다. 실제 값은 공식 자료로 확인해서 교체하세요.
INSERT INTO species (name, closed_start, closed_end, min_length_cm, length_type) VALUES
('테스트어종1', '06-01', '07-31', 20.0, '전장'),
('테스트어종2', '12-01', '01-31', 25.5, '체장'),
('테스트어종3', NULL, NULL, 15.0, '전장');
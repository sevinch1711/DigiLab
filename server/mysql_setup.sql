CREATE TABLE responses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  participant_id VARCHAR(20), subject VARCHAR(100), question_id VARCHAR(50),
  level INT, selected INT, correct INT, is_correct INT,
  time_ms INT, step INT, ts DATETIME
) CHARACTER SET utf8mb4;

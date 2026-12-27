-- v1.7 -> v1.8 : AI 기록 분석. (1) 동의 종류 'ai_insight' 추가  (2) 일기 키워드 테이블  (3) 키워드를 뽑은 시각 열
-- 실행: sudo mysql moodnote < migrate_v1_8.sql    (두 번 실행해도 안전하다: 이미 되어 있으면 건너뛴다)
USE moodnote;

-- (1) consents 의 CHECK 목록에 ai_insight 가 없을 때만 바꾼다
SET @need = (SELECT COUNT(*) = 0 FROM information_schema.check_constraints
             WHERE constraint_schema = DATABASE() AND constraint_name = 'chk_consent_type' AND check_clause LIKE '%ai_insight%');
SET @s = IF(@need, 'ALTER TABLE consents DROP CONSTRAINT chk_consent_type', 'SELECT 1');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = IF(@need, 'ALTER TABLE consents ADD CONSTRAINT chk_consent_type CHECK (consent_type IN (''diary_storage'',''voice_processing'',''ai_counseling'',''expert_export'',''ai_training'',''cycle_tracking'',''ai_insight''))', 'SELECT 1');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- (2) 일기에서 뽑은 활동 키워드. label(짧은 설명)은 일기 내용 일부라서 일기처럼 암호화해서 넣는다.
CREATE TABLE IF NOT EXISTS diary_keywords (
  id         CHAR(36)    NOT NULL PRIMARY KEY,
  diary_id   CHAR(36)    NOT NULL,
  user_id    CHAR(36)    NOT NULL,
  entry_date DATE        NOT NULL,
  category   VARCHAR(20) NOT NULL,
  label      TEXT        NULL,
  source     VARCHAR(10) NOT NULL DEFAULT 'ai',
  created_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_kw_category CHECK (category IN ('study','work','friends','family','partner','alone','exercise','outdoor',
    'hobby','drinking','late_night','travel','unwell','conflict','achievement')),
  CONSTRAINT chk_kw_source CHECK (source IN ('ai','user')),
  FOREIGN KEY (diary_id) REFERENCES diary_entries(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_kw_user_date (user_id, entry_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- (3) 키워드를 뽑은 시각. 뽑았는데 해당하는 활동이 없던 일기를 다시 뽑지 않기 위해 둔다. (NULL = 아직 안 뽑음)
SET @s = (SELECT IF(COUNT(*) = 0,
  'ALTER TABLE diary_entries ADD COLUMN keywords_at DATETIME NULL AFTER research_use',
  'SELECT 1') FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'diary_entries' AND column_name = 'keywords_at');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

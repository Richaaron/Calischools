-- Curriculum update for Junior and Senior Secondary subjects.
-- Renames keep the existing subject codes so class-subject links (and any
-- recorded scores) survive; folded-away subjects are removed along with their
-- dependent rows; brand-new subjects are inserted idempotently.

-- ---------------------------------------------------------------------------
-- JSS renames (codes preserved)
-- ---------------------------------------------------------------------------
UPDATE subjects
   SET name = 'Intermediate Science', department = 'SCIENCE'
 WHERE code = 'JSS-BSC';

UPDATE subjects
   SET name = 'Social and Citizenship Studies', department = 'NONE'
 WHERE code = 'JSS-CIV';

UPDATE subjects
   SET name = 'Pre-vocational Studies', department = 'NONE'
 WHERE code = 'JSS-AGR';

UPDATE subjects
   SET name = 'Digital Technology', department = 'SCIENCE'
 WHERE code = 'JSS-CMP';

-- ---------------------------------------------------------------------------
-- SSS rename (code preserved)
-- ---------------------------------------------------------------------------
UPDATE subjects
   SET name = 'Citizenship and Heritage Studies'
 WHERE code = 'SSS-CIV';

-- ---------------------------------------------------------------------------
-- Remove subjects that are now covered by the renamed ones
-- (Basic Technology, Social Studies, Home Economics)
-- ---------------------------------------------------------------------------
DELETE FROM scores
 WHERE class_subject_id IN (
     SELECT cs.id
       FROM class_subjects cs
       JOIN subjects s ON s.id = cs.subject_id
      WHERE s.code IN ('JSS-BTE', 'JSS-SOS', 'JSS-HEC')
 );

DELETE FROM class_subjects
 WHERE subject_id IN (
     SELECT id FROM subjects WHERE code IN ('JSS-BTE', 'JSS-SOS', 'JSS-HEC')
 );

DELETE FROM subjects WHERE code IN ('JSS-BTE', 'JSS-SOS', 'JSS-HEC');

-- ---------------------------------------------------------------------------
-- New subjects
-- ---------------------------------------------------------------------------
INSERT INTO subjects (id, code, name, school_section, department, core) VALUES
    (gen_random_uuid(), 'JSS-HIS', 'History',             'JUNIOR_SECONDARY', 'ARTS',    true),
    (gen_random_uuid(), 'SSS-DTC', 'Digital Technology',  'SENIOR_SECONDARY', 'SCIENCE', true),
    (gen_random_uuid(), 'SSS-NGH', 'Nigeria History',     'SENIOR_SECONDARY', 'ARTS',    true),
    (gen_random_uuid(), 'SSS-HIS', 'History',             'SENIOR_SECONDARY', 'ARTS',    true)
ON CONFLICT (code) DO NOTHING;

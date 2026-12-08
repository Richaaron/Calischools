-- Cali Schools Result Management System - initial schema (PostgreSQL dialect)
-- UUID primary keys are application generated; no server defaults required.

CREATE TABLE app_users (
    id                   uuid PRIMARY KEY,
    username             varchar(255) NOT NULL,
    password             varchar(255) NOT NULL,
    role                 varchar(32)  NOT NULL,
    enabled              boolean      NOT NULL,
    must_change_password boolean      NOT NULL,
    display_name         varchar(255),
    created_at           timestamp,
    updated_at           timestamp,
    CONSTRAINT uk_user_username UNIQUE (username)
);

CREATE TABLE teachers (
    id         uuid PRIMARY KEY,
    user_id    uuid         NOT NULL,
    staff_id   varchar(255) NOT NULL,
    first_name varchar(255),
    last_name  varchar(255),
    email      varchar(255),
    phone      varchar(255),
    created_at timestamp,
    CONSTRAINT uk_teacher_user UNIQUE (user_id),
    CONSTRAINT uk_teacher_staff UNIQUE (staff_id),
    CONSTRAINT fk_teacher_user FOREIGN KEY (user_id) REFERENCES app_users (id)
);

CREATE TABLE parents (
    id         uuid PRIMARY KEY,
    user_id    uuid NOT NULL,
    first_name varchar(255),
    last_name  varchar(255),
    email      varchar(255),
    phone      varchar(255),
    created_at timestamp,
    CONSTRAINT uk_parent_user UNIQUE (user_id),
    CONSTRAINT fk_parent_user FOREIGN KEY (user_id) REFERENCES app_users (id)
);

CREATE TABLE school_classes (
    id             uuid PRIMARY KEY,
    name           varchar(255) NOT NULL,
    school_section varchar(32)  NOT NULL,
    level          integer      NOT NULL
);

CREATE TABLE students (
    id               uuid PRIMARY KEY,
    admission_number varchar(255) NOT NULL,
    first_name       varchar(255),
    last_name        varchar(255),
    gender           varchar(32),
    date_of_birth    date,
    school_section   varchar(32)  NOT NULL,
    school_class_id  uuid         NOT NULL,
    status           varchar(255),
    created_at       timestamp,
    CONSTRAINT uk_student_admission UNIQUE (admission_number),
    CONSTRAINT fk_student_class FOREIGN KEY (school_class_id) REFERENCES school_classes (id)
);

CREATE TABLE parent_students (
    id           uuid PRIMARY KEY,
    parent_id    uuid NOT NULL,
    student_id   uuid NOT NULL,
    relationship varchar(255),
    CONSTRAINT uk_parent_student UNIQUE (parent_id, student_id),
    CONSTRAINT fk_parent_student_parent FOREIGN KEY (parent_id) REFERENCES parents (id),
    CONSTRAINT fk_parent_student_student FOREIGN KEY (student_id) REFERENCES students (id)
);

CREATE TABLE academic_sessions (
    id         uuid PRIMARY KEY,
    name       varchar(255) NOT NULL,
    start_date date,
    end_date   date,
    is_current boolean      NOT NULL,
    CONSTRAINT uk_session_name UNIQUE (name)
);

CREATE TABLE terms (
    id                  uuid PRIMARY KEY,
    academic_session_id uuid NOT NULL,
    name                varchar(32) NOT NULL,
    start_date          date,
    end_date            date,
    is_current          boolean NOT NULL,
    CONSTRAINT uk_term_session_name UNIQUE (academic_session_id, name),
    CONSTRAINT fk_term_session FOREIGN KEY (academic_session_id) REFERENCES academic_sessions (id)
);

CREATE TABLE subjects (
    id             uuid PRIMARY KEY,
    code           varchar(255) NOT NULL,
    name           varchar(255) NOT NULL,
    school_section varchar(32)  NOT NULL,
    department     varchar(32)  NOT NULL,
    core           boolean      NOT NULL,
    CONSTRAINT uk_subject_code UNIQUE (code)
);

CREATE TABLE class_subjects (
    id              uuid PRIMARY KEY,
    school_class_id uuid NOT NULL,
    subject_id      uuid NOT NULL,
    teacher_id      uuid,
    CONSTRAINT uk_class_subject UNIQUE (school_class_id, subject_id),
    CONSTRAINT fk_class_subject_class FOREIGN KEY (school_class_id) REFERENCES school_classes (id),
    CONSTRAINT fk_class_subject_subject FOREIGN KEY (subject_id) REFERENCES subjects (id),
    CONSTRAINT fk_class_subject_teacher FOREIGN KEY (teacher_id) REFERENCES teachers (id)
);

CREATE TABLE scores (
    id               uuid PRIMARY KEY,
    student_id       uuid    NOT NULL,
    class_subject_id uuid    NOT NULL,
    term_id          uuid    NOT NULL,
    first_ca         integer,
    second_ca        integer,
    exam             integer,
    total            integer,
    grade            varchar(255),
    remark           varchar(255),
    updated_at       timestamp,
    CONSTRAINT uk_score UNIQUE (student_id, class_subject_id, term_id),
    CONSTRAINT fk_score_student FOREIGN KEY (student_id) REFERENCES students (id),
    CONSTRAINT fk_score_class_subject FOREIGN KEY (class_subject_id) REFERENCES class_subjects (id),
    CONSTRAINT fk_score_term FOREIGN KEY (term_id) REFERENCES terms (id)
);

CREATE TABLE term_results (
    id                    uuid PRIMARY KEY,
    student_id            uuid    NOT NULL,
    term_id               uuid    NOT NULL,
    subject_count         integer,
    total_score           integer,
    average               double precision,
    position              integer,
    class_size            integer,
    affective_punctuality integer,
    affective_neatness    integer,
    affective_honesty     integer,
    affective_politeness  integer,
    affective_participation integer,
    psychomotor_handwriting   integer,
    psychomotor_sports        integer,
    psychomotor_drawing       integer,
    psychomotor_handling_tools integer,
    class_teacher_remark  varchar(255),
    principal_remark      varchar(255),
    published             boolean NOT NULL,
    computed_at           timestamp,
    CONSTRAINT uk_term_result UNIQUE (student_id, term_id),
    CONSTRAINT fk_term_result_student FOREIGN KEY (student_id) REFERENCES students (id),
    CONSTRAINT fk_term_result_term FOREIGN KEY (term_id) REFERENCES terms (id)
);

CREATE TABLE grading_scales (
    id             uuid PRIMARY KEY,
    school_section varchar(32)  NOT NULL,
    grade          varchar(255) NOT NULL,
    min_score      integer      NOT NULL,
    max_score      integer      NOT NULL,
    remark         varchar(255),
    order_index    integer      NOT NULL
);

CREATE INDEX idx_students_class ON students (school_class_id);
CREATE INDEX idx_class_subjects_class ON class_subjects (school_class_id);
CREATE INDEX idx_class_subjects_teacher ON class_subjects (teacher_id);
CREATE INDEX idx_scores_student_term ON scores (student_id, term_id);
CREATE INDEX idx_scores_class_subject_term ON scores (class_subject_id, term_id);
CREATE INDEX idx_term_results_term ON term_results (term_id);
CREATE INDEX idx_parent_students_student ON parent_students (student_id);

-- Add an optional form (class) teacher to each class.
ALTER TABLE school_classes
    ADD COLUMN form_teacher_id uuid;

ALTER TABLE school_classes
    ADD CONSTRAINT fk_class_form_teacher FOREIGN KEY (form_teacher_id) REFERENCES teachers (id);

import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TeacherService } from '../../../core/services/teacher.service';
import { ReferenceService } from '../../../core/services/reference.service';
import {
  AcademicSession,
  AffectiveTraits,
  PsychomotorSkills,
  SchoolClass,
  Term,
} from '../../../core/models';

interface EditableFormRow {
  studentId: string;
  admissionNumber: string;
  studentName: string;
  position: number;
  classSize: number;
  affective: AffectiveTraits;
  psychomotor: PsychomotorSkills;
  classTeacherRemark: string;
  saving: boolean;
}

@Component({
  selector: 'app-form-class',
  imports: [
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatDividerModule,
  ],
  templateUrl: './form-class.component.html',
  styleUrl: './form-class.component.scss',
})
export class FormClassComponent implements OnInit {
  private readonly teacher = inject(TeacherService);
  private readonly reference = inject(ReferenceService);
  private readonly snackBar = inject(MatSnackBar);

  readonly classes = signal<SchoolClass[]>([]);
  readonly sessions = signal<AcademicSession[]>([]);
  readonly terms = signal<Term[]>([]);
  readonly rows = signal<EditableFormRow[]>([]);
  readonly loading = signal(false);
  readonly recomputing = signal(false);

  readonly selectedClassId = signal<string | null>(null);
  readonly selectedSessionId = signal<string | null>(null);
  readonly termId = signal<string | null>(null);

  readonly ratingOptions = [1, 2, 3, 4, 5];

  readonly affectiveTraits: { key: keyof AffectiveTraits; label: string }[] = [
    { key: 'punctuality', label: 'Punctuality' },
    { key: 'neatness', label: 'Neatness' },
    { key: 'honesty', label: 'Honesty' },
    { key: 'politness', label: 'Politeness' },
    { key: 'participation', label: 'Participation' },
  ];

  readonly psychomotorTraits: { key: keyof PsychomotorSkills; label: string }[] = [
    { key: 'handwriting', label: 'Handwriting' },
    { key: 'sports', label: 'Sports' },
    { key: 'drawing', label: 'Drawing' },
    { key: 'handlingTools', label: 'Handling Tools' },
  ];

  ngOnInit(): void {
    this.teacher.getClasses().subscribe({
      next: (classes) => this.classes.set(classes),
      error: () => this.error('Could not load classes.'),
    });
    this.reference.getSessions().subscribe({
      next: (sessions) => {
        this.sessions.set(sessions);
        const current = sessions.find((session) => session.current) ?? sessions[0];
        if (current) {
          this.onSessionChange(current.id);
        }
      },
      error: () => this.error('Could not load sessions.'),
    });
  }

  onClassChange(classId: string): void {
    this.selectedClassId.set(classId);
    this.maybeLoad();
  }

  onSessionChange(sessionId: string): void {
    this.selectedSessionId.set(sessionId);
    this.termId.set(null);
    this.terms.set([]);
    this.reference.getTerms(sessionId).subscribe({
      next: (terms) => {
        this.terms.set(terms);
        const current = terms.find((term) => term.current) ?? terms[0];
        if (current) {
          this.onTermChange(current.id);
        }
      },
      error: () => this.error('Could not load terms.'),
    });
  }

  onTermChange(termId: string | null): void {
    this.termId.set(termId ?? null);
    this.maybeLoad();
  }

  maybeLoad(): void {
    const classId = this.selectedClassId();
    const termId = this.termId();
    if (!classId || !termId) {
      return;
    }
    this.load(classId, termId);
  }

  load(classId: string, termId: string): void {
    this.loading.set(true);
    this.teacher.getFormClass(classId, termId).subscribe({
      next: (students) => {
        this.rows.set(
          students.map((student) => ({
            studentId: student.studentId,
            admissionNumber: student.admissionNumber,
            studentName: student.studentName,
            position: student.position,
            classSize: student.classSize,
            affective: { ...student.affective },
            psychomotor: { ...student.psychomotor },
            classTeacherRemark: student.classTeacherRemark ?? '',
            saving: false,
          })),
        );
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error('Could not load form class.');
      },
    });
  }

  saveRow(row: EditableFormRow): void {
    const termId = this.termId();
    if (!termId) {
      return;
    }
    row.saving = true;
    this.rows.set([...this.rows()]);
    this.teacher
      .saveTermResult({
        studentId: row.studentId,
        termId,
        affective: { ...row.affective },
        psychomotor: { ...row.psychomotor },
        classTeacherRemark: row.classTeacherRemark,
      })
      .subscribe({
        next: () => {
          row.saving = false;
          this.rows.set([...this.rows()]);
          this.snackBar.open(`Saved ratings for ${row.studentName}.`, 'Dismiss', { duration: 3000 });
        },
        error: () => {
          row.saving = false;
          this.rows.set([...this.rows()]);
          this.error('Could not save term result.');
        },
      });
  }

  recompute(): void {
    const classId = this.selectedClassId();
    const termId = this.termId();
    if (!classId || !termId) {
      return;
    }
    this.recomputing.set(true);
    this.teacher.recompute({ classId, termId }).subscribe({
      next: () => {
        this.recomputing.set(false);
        this.snackBar.open('Results recomputed.', 'Dismiss', { duration: 3000 });
        this.load(classId, termId);
      },
      error: () => {
        this.recomputing.set(false);
        this.error('Could not recompute results.');
      },
    });
  }

  private error(message: string): void {
    this.snackBar.open(message, 'Dismiss', { duration: 5000 });
  }
}

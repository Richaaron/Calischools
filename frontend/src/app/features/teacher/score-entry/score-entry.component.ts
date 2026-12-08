import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TeacherService } from '../../../core/services/teacher.service';
import { ReferenceService } from '../../../core/services/reference.service';
import {
  AcademicSession,
  ClassSubject,
  SchoolClass,
  ScoreEntryRow,
  ScoreSheet,
  Term,
} from '../../../core/models';
import { computeGrade } from '../../../core/utils/grade.util';

interface EditableRow {
  studentId: string;
  admissionNumber: string;
  studentName: string;
  firstCa: number | null;
  secondCa: number | null;
  exam: number | null;
}

type ScoreField = 'firstCa' | 'secondCa' | 'exam';

@Component({
  selector: 'app-score-entry',
  imports: [
    FormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  templateUrl: './score-entry.component.html',
  styleUrl: './score-entry.component.scss',
})
export class ScoreEntryComponent implements OnInit {
  private readonly teacher = inject(TeacherService);
  private readonly reference = inject(ReferenceService);
  private readonly snackBar = inject(MatSnackBar);

  readonly classes = signal<SchoolClass[]>([]);
  readonly classSubjects = signal<ClassSubject[]>([]);
  readonly sessions = signal<AcademicSession[]>([]);
  readonly terms = signal<Term[]>([]);
  readonly sheet = signal<ScoreSheet | null>(null);
  readonly rows = signal<EditableRow[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);

  readonly selectedClassId = signal<string | null>(null);
  readonly selectedClassSubjectId = signal<string | null>(null);
  readonly selectedSessionId = signal<string | null>(null);
  readonly termId = signal<string | null>(null);

  readonly maxFirstCa = computed(() => this.sheet()?.maxFirstCa ?? 20);
  readonly maxSecondCa = computed(() => this.sheet()?.maxSecondCa ?? 20);
  readonly maxExam = computed(() => this.sheet()?.maxExam ?? 60);

  readonly section = computed(() => {
    const classId = this.selectedClassId();
    return this.classes().find((c) => c.id === classId)?.schoolSection ?? 'SECONDARY';
  });

  readonly columns = [
    'admissionNumber',
    'studentName',
    'firstCa',
    'secondCa',
    'exam',
    'total',
    'grade',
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
    this.selectedClassSubjectId.set(null);
    this.sheet.set(null);
    this.rows.set([]);
    this.teacher.getClassSubjects(classId).subscribe({
      next: (subjects) => this.classSubjects.set(subjects),
      error: () => this.error('Could not load class subjects.'),
    });
  }

  onSubjectChange(classSubjectId: string): void {
    this.selectedClassSubjectId.set(classSubjectId);
    this.maybeLoadSheet();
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
    this.maybeLoadSheet();
  }

  maybeLoadSheet(): void {
    const classSubjectId = this.selectedClassSubjectId();
    const termId = this.termId();
    if (!classSubjectId || !termId) {
      return;
    }
    this.loading.set(true);
    this.teacher.getScoreSheet(classSubjectId, termId).subscribe({
      next: (sheet) => {
        this.sheet.set(sheet);
        this.rows.set(
          sheet.rows.map((row) => ({
            studentId: row.studentId,
            admissionNumber: row.admissionNumber,
            studentName: row.studentName,
            firstCa: row.firstCa,
            secondCa: row.secondCa,
            exam: row.exam,
          })),
        );
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error('Could not load score sheet. No students in this subject?');
      },
    });
  }

  total(row: EditableRow): number {
    return (row.firstCa ?? 0) + (row.secondCa ?? 0) + (row.exam ?? 0);
  }

  grade(row: EditableRow): string {
    return computeGrade(this.section(), this.total(row));
  }

  setScore(row: EditableRow, field: ScoreField, value: number | string | null): void {
    const max = field === 'firstCa' ? this.maxFirstCa() : field === 'secondCa' ? this.maxSecondCa() : this.maxExam();
    let parsed: number | null;
    if (value === null || value === '' || value === undefined) {
      parsed = null;
    } else {
      const num = Number(value);
      parsed = isNaN(num) ? null : Math.max(0, Math.min(num, max));
    }
    row[field] = parsed;
    this.rows.set([...this.rows()]);
  }

  saveAll(): void {
    const classSubjectId = this.selectedClassSubjectId();
    const termId = this.termId();
    if (!classSubjectId || !termId) {
      return;
    }
    const payload: ScoreEntryRow[] = this.rows().map((row) => ({
      studentId: row.studentId,
      firstCa: row.firstCa,
      secondCa: row.secondCa,
      exam: row.exam,
    }));

    this.saving.set(true);
    this.teacher.saveScoreSheet({ classSubjectId, termId, rows: payload }).subscribe({
      next: (sheet) => {
        this.saving.set(false);
        this.sheet.set(sheet);
        this.rows.set(
          sheet.rows.map((row) => ({
            studentId: row.studentId,
            admissionNumber: row.admissionNumber,
            studentName: row.studentName,
            firstCa: row.firstCa,
            secondCa: row.secondCa,
            exam: row.exam,
          })),
        );
        this.snackBar.open('Scores saved.', 'Dismiss', { duration: 3000 });
      },
      error: () => {
        this.saving.set(false);
        this.error('Could not save scores.');
      },
    });
  }

  private error(message: string): void {
    this.snackBar.open(message, 'Dismiss', { duration: 5000 });
  }
}

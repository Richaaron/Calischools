import { Component, OnInit, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService } from '../../../core/services/admin.service';
import { GradingScaleInput } from '../../../core/models';
import { DEFAULT_SCALES, SCHOOL_SECTIONS } from '../../../core/utils/grade.util';

@Component({
  selector: 'app-grading-scales',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatDividerModule,
  ],
  templateUrl: './grading-scales.component.html',
  styleUrl: './grading-scales.component.scss',
})
export class GradingScalesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly admin = inject(AdminService);
  private readonly snackBar = inject(MatSnackBar);

  readonly sections = SCHOOL_SECTIONS;
  readonly section = signal<string>('SECONDARY');
  readonly loading = signal(false);
  readonly saving = signal(false);

  readonly form = this.fb.group({
    rows: this.fb.array<FormGroup>([]),
  });

  get rows(): FormArray {
    return this.form.get('rows') as FormArray;
  }

  ngOnInit(): void {
    this.load();
  }

  onSectionChange(section: string): void {
    this.section.set(section);
    this.load();
  }

  load(): void {
    this.loading.set(true);
    const section = this.section();
    this.admin.getGradingScales(section).subscribe({
      next: (scales) => {
        this.rows.clear();
        if (scales.length > 0) {
          scales.forEach((scale) =>
            this.rows.push(
              this.createRow({
                schoolSection: scale.schoolSection,
                grade: scale.grade,
                minScore: scale.minScore,
                maxScore: scale.maxScore,
                remark: scale.remark,
                orderIndex: scale.orderIndex,
              }),
            ),
          );
        } else {
          this.applyDefaults(section);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.snackBar.open('Could not load grading scales.', 'Dismiss', { duration: 5000 });
      },
    });
  }

  applyDefaults(section: string): void {
    const bands = DEFAULT_SCALES[section] ?? [];
    this.rows.clear();
    bands.forEach((band, index) =>
      this.rows.push(
        this.createRow({
          schoolSection: section,
          grade: band.grade,
          minScore: band.min,
          maxScore: band.max,
          remark: '',
          orderIndex: index,
        }),
      ),
    );
  }

  addRow(): void {
    this.rows.push(
      this.createRow({
        schoolSection: this.section(),
        grade: '',
        minScore: 0,
        maxScore: 0,
        remark: '',
        orderIndex: this.rows.length,
      }),
    );
  }

  removeRow(index: number): void {
    this.rows.removeAt(index);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const section = this.section();
    const payload: GradingScaleInput[] = this.rows.controls.map((control, index) => {
      const value = control.value as {
        grade: string;
        minScore: number;
        maxScore: number;
        remark: string;
      };
      return {
        schoolSection: section,
        grade: value.grade,
        minScore: Number(value.minScore),
        maxScore: Number(value.maxScore),
        remark: value.remark,
        orderIndex: index,
      };
    });

    this.saving.set(true);
    this.admin.saveGradingScales(payload).subscribe({
      next: () => {
        this.saving.set(false);
        this.snackBar.open('Grading scales saved.', 'Dismiss', { duration: 3000 });
        this.load();
      },
      error: () => {
        this.saving.set(false);
        this.snackBar.open('Could not save grading scales.', 'Dismiss', { duration: 5000 });
      },
    });
  }

  private createRow(scale: GradingScaleInput): FormGroup {
    return this.fb.group({
      grade: [scale.grade, [Validators.required]],
      minScore: [scale.minScore, [Validators.required, Validators.min(0), Validators.max(100)]],
      maxScore: [scale.maxScore, [Validators.required, Validators.min(0), Validators.max(100)]],
      remark: [scale.remark],
    });
  }
}

import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  FormArray,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';
import { SurveyService } from '../../core/services/survey.service';
import { QuestionType } from '../../core/models/models';

@Component({
  selector: 'app-create-survey',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-survey.component.html'
})
export class CreateSurveyComponent {
  private fb = inject(FormBuilder);
  private surveyService = inject(SurveyService);
  private router = inject(Router);

  isSubmitting = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  surveyForm: FormGroup = this.fb.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    category: ['Engagement', Validators.required],
    deadline: ['', Validators.required],
    publishNow: [false],
    questions: this.fb.array([])
  });

  questionTypes = [QuestionType.MCQ, QuestionType.TEXT, QuestionType.RATING];

  constructor() {
    this.addQuestion();
  }

  get questions() {
    return this.surveyForm.get('questions') as FormArray;
  }

  addQuestion() {
    const questionGroup = this.fb.group({
      text: ['', Validators.required],
      type: [QuestionType.TEXT, Validators.required],
      required: [true],
      options: [''] // For MCQ
    });
    this.questions.push(questionGroup);
  }

  removeQuestion(index: number) {
    if (this.questions.length > 1) {
      this.questions.removeAt(index);
    }
  }

  onCreateSurvey() {
    if (this.surveyForm.valid) {
      this.isSubmitting.set(true);
      this.errorMessage.set('');
      this.successMessage.set('');

      const formValue = this.surveyForm.value;

      // Transform questions for API
      const questions = formValue.questions.map((q: any, index: number) => ({
        text: q.text,
        type: q.type,
        required: q.required,
        options: q.type === QuestionType.MCQ && q.options ? q.options.split(',').map((o: string) => o.trim()) : [],
        order: index
      }));

      const surveyData = {
        title: formValue.title,
        description: formValue.description,
        category: formValue.category,
        deadline: formValue.deadline,
        publishNow: formValue.publishNow,
        questions
      };

      this.surveyService.createSurvey(surveyData).subscribe({
        next: (response) => {
          this.isSubmitting.set(false);
          this.successMessage.set('Survey created successfully!');
          setTimeout(() => {
            this.router.navigate(['/manager-dashboard']);
          }, 1000);
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.errorMessage.set(err.message || 'Failed to create survey');
          console.error('Error creating survey:', err);
        }
      });
    } else {
      this.errorMessage.set('Please fill in all required fields');
    }
  }

  onCancel() {
    this.router.navigate(['/manager-dashboard']);
  }
}
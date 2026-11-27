
import { Component, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PlannerService } from '../../services/planner.service';

@Component({
  selector: 'app-ai-planner',
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule],
  templateUrl: './ai-planner.html',
  styleUrl: './ai-planner.css'
})
export class AiPlanner {

  startTime = '09:00';
  endTime = '18:00';

  isLoading = false;
  errorMessage = '';
  dailyPlan: any = null;

  constructor(
    private plannerService: PlannerService,
    private cdr: ChangeDetectorRef
  ) {}

  generatePlan(): void {

    this.errorMessage = '';
    this.dailyPlan = null;

    if (!this.startTime || !this.endTime || this.startTime >= this.endTime) {
      this.errorMessage = 'Please select a valid time range.';
      return;
    }

    this.isLoading = true;
    this.cdr.detectChanges();

    this.plannerService.generatePlan(this.startTime, this.endTime)
      .subscribe({

        next: (response: any) => {

          console.log('AI PLAN RESPONSE:', response);

          if (response && response.success && response.data) {

            this.dailyPlan = {
              summary: response.data.summary || '',
              plan: Array.isArray(response.data.plan)
                ? [...response.data.plan]
                : []
            };

            console.log('DAILY PLAN:', this.dailyPlan);
            console.log('TASK COUNT:', this.dailyPlan.plan.length);

          } else {

            this.errorMessage = 'Invalid daily plan received from server.';
          }

          this.isLoading = false;
          this.cdr.detectChanges();

        },

        error: (error) => {

          console.error('AI PLANNER ERROR:', error);

          this.errorMessage =
            error.error?.message || 'Failed to generate daily plan.';

          this.isLoading = false;
          this.cdr.detectChanges();

        }

      });
  }
}

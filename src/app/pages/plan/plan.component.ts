import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { PlanService, PlanDay, TaskCell } from '../../services/plan.service';
import { LearningProfileService } from '../../services/learning-profile.service';

@Component({
  selector: 'app-plan',
  templateUrl: './plan.component.html'
})
export class PlanComponent implements OnInit, OnDestroy {
  plan: PlanDay[] = [];
  isInitialized = false;

  constructor(
    private router: Router,
    public planService: PlanService,
    private learningProfileService: LearningProfileService,
    private cdr: ChangeDetectorRef
  ) {}

  totalLists = 14; // 初始 14 个 List
  maxColumns = 6; // 记忆+5次复习
  reviewCols = 5;
  sub: any;

  ngOnInit(): void {
    this.planService.plan$.subscribe(p => {
      this.plan = p;
      this.reviewCols = this.planService.maxReviews;
      // 检查计划是否已初始化（非空且有任务）
      this.isInitialized = this.plan.length > 0 && this.plan.some(day => day.tasks.some(task => task.name));
      this.cdr.detectChanges();
    });
  }

  ngOnDestroy() {
    if (this.sub) this.sub.unsubscribe();
  }

  memoryOfDay(day: PlanDay): TaskCell | null {
    return day.tasks && day.tasks.length > 0 ? day.tasks[0] : null;
  }

  compactReviewsOfDay(day: PlanDay): TaskCell[] {
    if (!day.tasks || day.tasks.length <= 1) return [];
    return day.tasks.slice(1).filter(t => !!t.name) as TaskCell[];
  }

  openStudy(dayIdx: number, taskIdx: number) {
    const plan = this.planService.plan$.value;
    if (!plan || !plan[dayIdx]) return;

    const task = plan[dayIdx].tasks[taskIdx];
    if (!task || !task.name) return;

    const listName = task.name;
    this.router.navigate(['/study'], {
      queryParams: { list: listName, day: plan[dayIdx].day, task: taskIdx }
    });
  }

  // 根据任务名称查找任务索引（用于复习任务点击）
  findTaskIdx(dayIdx: number, listName: string | null): number {
    if (!listName) return -1;
    const plan = this.planService.plan$.value;
    if (!plan || !plan[dayIdx]) return -1;
    const tasks = plan[dayIdx].tasks;
    for (let i = 0; i < tasks.length; i++) {
      if (tasks[i].name === listName) return i;
    }
    return -1;
  }

  canAccessDay(dayIndex: number): boolean {
    if (dayIndex === 0) return true;

    const prevDay = this.plan[dayIndex - 1];
    return prevDay?.tasks.every(cell => !cell.name || !!cell.done);
  }

  toggleMemoryDone(dayIdx: number) {
    this.planService.toggleTaskDone(dayIdx, 0);
  }

  toggleReviewDoneCompact(dayIdx: number, compactIdx: number) {
    const compact = this.compactReviewsOfDay(this.plan[dayIdx]);
    const task = compact[compactIdx];
    if (!task || !task.name) return;
    const taskIdx = this.findTaskIdx(dayIdx, task.name);
    if (taskIdx >= 0) {
      this.planService.toggleTaskDone(dayIdx, taskIdx);
    }
  }

  isTaskDone(dayIdx: number, taskIdx: number) {
    return this.planService.isTaskDone(dayIdx, taskIdx);
  }

  findTaskIndexByName(dayIdx: number, listName: string | null): number {
    if (!listName) return -1;
    const day = this.plan?.[dayIdx];
    if (!day) return -1;

    for (let i = 0; i < day.tasks.length; i++) {
      if (day.tasks[i].name === listName) return i;
    }
    return -1;
  }

  toggleDone(dayIdx: number, taskIdx: number) {
    this.planService.toggleTaskDone(dayIdx, taskIdx);
  }

  isDone(task: string | null) {
    return task?.startsWith('✔');
  }

  backToStudy() {
    this.router.navigate(['/study']);
  }

  openAdjustPlan() {
    this.router.navigate(['/plan-adjust']);
  }

  openPdfExport() {
    this.router.navigate(['/pdf-export'], {
      state: {
        plan: this.plan,
        startDate: this.planService.startDate$.value
      }
    });
  }

  // 快速创建默认计划
  createDefaultPlan(): void {
    // 使用学习档案服务初始化默认设置
    this.learningProfileService.saveProfile({
      initialized: true,
      dictionaryId: 'dict_ielts', // 默认雅思词汇
      dailyWords: 50,
      startDate: new Date().toISOString().split('T')[0]
    });

    // 手动触发 PlanService 重建计划
    this.planService.rebuildPlanByProfile();

    // 延迟跳转，确保计划已构建
    setTimeout(() => {
      this.router.navigate(['/home']);
    }, 500);
  }
}

import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { EBINGHAUS_INTERVALS, isEbbinghausIntervalSet } from '../constants/review-cycle';
import { ListService, WordList } from './list.service';
import { LearningProfileService } from './learning-profile.service';

export interface TaskCell {
  name: string | null;
  done?: boolean;
}

export interface PlanDay {
  day: number;
  tasks: TaskCell[];
}

@Injectable({ providedIn: 'root' })
export class PlanService {
  private START_KEY = 'app_plan_startdate_v1';

  plan$ = new BehaviorSubject<PlanDay[]>([]);
  startDate$ = new BehaviorSubject<string | null>(null);
  dailyWords$ = new BehaviorSubject<number>(50);

  /** 当前复习间隔（天），与档案同步 */
  intervals: number[] = [...EBINGHAUS_INTERVALS];

  /** 复习列数（不含「记忆」列） */
  get maxReviews(): number {
    return this.intervals.length;
  }

  constructor(
    private listService: ListService,
    private learningProfileService: LearningProfileService
  ) {
    this.init();
  }

  private get dictionaryId(): string {
    return this.learningProfileService.getDictionaryId() || 'default';
  }

  private get doneStorageKey(): string {
    return `app_plan_done_${this.dictionaryId}_v1`;
  }

  private get layoutStorageKey(): string {
    return `app_plan_layout_${this.dictionaryId}_v1`;
  }

  private taskColumnCount(): number {
    return this.intervals.length + 1;
  }

  syncIntervalsFromProfile(): void {
    const p = this.learningProfileService.getProfile();
    const raw = p.reviewIntervals;
    if (Array.isArray(raw) && raw.length > 0) {
      this.intervals = [...new Set(raw)]
        .filter(n => Number.isFinite(n) && n > 0)
        .sort((a, b) => a - b);
    } else {
      this.intervals = [...EBINGHAUS_INTERVALS];
    }
  }

  /** 调整页右侧文案：艾宾浩斯显示名称，否则显示间隔 */
  getReviewDisplayLabel(): string {
    this.syncIntervalsFromProfile();
    if (isEbbinghausIntervalSet(this.intervals)) {
      return '艾宾浩斯记忆法';
    }
    return this.intervals.join('，');
  }

  /** 保存间隔并重建计划（会丢弃与列数不匹配的旧布局缓存） */
  setReviewIntervals(intervals: number[]): void {
    const sorted = [...new Set(intervals)]
      .filter(n => Number.isFinite(n) && n > 0)
      .sort((a, b) => a - b);
    if (!sorted.length) return;

    this.learningProfileService.saveProfile({ reviewIntervals: sorted });
    this.syncIntervalsFromProfile();
    localStorage.removeItem(this.layoutStorageKey);

    const profile = this.learningProfileService.getProfile();
    if (profile.initialized && profile.dictionaryId) {
      this.buildPlanByProfile(profile.dictionaryId, profile.dailyWords || 50);
    }
  }

  private init() {
    this.syncIntervalsFromProfile();
    const profile = this.learningProfileService.getProfile();

    const todayISO = new Date().toISOString().slice(0, 10);
    const sd = profile.startDate || localStorage.getItem(this.START_KEY) || todayISO;
    this.startDate$.next(sd);

    const dailyWords = profile.dailyWords > 0 ? profile.dailyWords : 50;
    this.dailyWords$.next(dailyWords);

    if (!profile.initialized || !profile.dictionaryId) {
      this.plan$.next([]);
      return;
    }

    this.buildPlanByProfile(profile.dictionaryId, dailyWords);
  }

  private buildPlanByProfile(dictionaryId: string, dailyWords: number) {
    this.syncIntervalsFromProfile();
    this.listService.getListsByProfile(dictionaryId, dailyWords).subscribe(lists => {
      const validListNames = new Set(lists.map(l => l.name));
      const savedPlan = this.loadPlanLayout(validListNames);
      const plan = savedPlan || this.generatePlanFromLists(lists);
      this.applyDoneState(plan);
      this.plan$.next(plan);
      this.syncPunchDatesFromPlan();
    });
  }

  rebuildPlanByProfile() {
    this.syncIntervalsFromProfile();
    const profile = this.learningProfileService.getProfile();
    if (!profile.initialized || !profile.dictionaryId) {
      this.plan$.next([]);
      return;
    }

    this.dailyWords$.next(profile.dailyWords || 50);
    this.buildPlanByProfile(profile.dictionaryId, profile.dailyWords || 50);
  }

  private generatePlanFromLists(lists: WordList[]): PlanDay[] {
    const totalLists = lists.length;
    const maxInterval = this.intervals.length ? Math.max(...this.intervals) : 0;
    const totalDays = totalLists + maxInterval;
    const cols = this.taskColumnCount();

    const plan: PlanDay[] = Array.from({ length: totalDays }, (_, i) => ({
      day: i + 1,
      tasks: Array(cols)
        .fill(null)
        .map(() => ({ name: null, done: false }))
    }));

    lists.forEach((list, index) => {
      plan[index].tasks[0].name = list.name;

      this.intervals.forEach((gap, idx) => {
        const reviewDayIdx = index + gap;
        if (reviewDayIdx < plan.length) {
          plan[reviewDayIdx].tasks[idx + 1].name = list.name;
        }
      });
    });

    return plan;
  }

  private createEmptyPlan(totalDays: number): PlanDay[] {
    const cols = this.taskColumnCount();
    return Array.from({ length: totalDays }, (_, i) => ({
      day: i + 1,
      tasks: Array(cols)
        .fill(null)
        .map(() => ({ name: null, done: false }))
    }));
  }

  private trimTail(plan: PlanDay[]): PlanDay[] {
    let lastHasTask = -1;
    plan.forEach((day, idx) => {
      if (day.tasks.some(cell => !!cell.name)) {
        lastHasTask = idx;
      }
    });

    const keep = Math.max(lastHasTask + 1, 1);
    return plan.slice(0, keep).map((day, idx) => ({ ...day, day: idx + 1 }));
  }

  private savePlanLayout(plan: PlanDay[]) {
    const layout = plan.map(day => day.tasks.map(cell => cell.name || null));
    localStorage.setItem(this.layoutStorageKey, JSON.stringify(layout));
  }

  private loadPlanLayout(validListNames: Set<string>): PlanDay[] | null {
    const raw = localStorage.getItem(this.layoutStorageKey);
    if (!raw) return null;

    const slots = this.taskColumnCount();

    try {
      const layout = JSON.parse(raw) as (string | null)[][];
      if (!Array.isArray(layout) || !layout.length) return null;

      const plan = this.createEmptyPlan(layout.length);
      for (let di = 0; di < layout.length; di++) {
        const day = layout[di];
        if (!Array.isArray(day) || day.length !== slots) return null;

        for (let ti = 0; ti < slots; ti++) {
          const name = day[ti] || null;
          if (name && !validListNames.has(name)) {
            return null;
          }
          plan[di].tasks[ti].name = name;
        }
      }
      return this.trimTail(plan);
    } catch {
      return null;
    }
  }

  private applyDoneState(plan: PlanDay[]) {
    const raw = localStorage.getItem(this.doneStorageKey);
    if (!raw) return;

    try {
      const doneMap = JSON.parse(raw);

      plan.forEach((day, di) => {
        day.tasks.forEach((cell, ti) => {
          const key = `${di}-${ti}`;
          if (doneMap[key]) {
            cell.done = true;
          }
        });
      });
    } catch (e) {
      console.warn('恢复done状态失败', e);
    }
  }

  private saveDoneState() {
    const plan = this.plan$.value;
    const doneMap: any = {};

    plan.forEach((day, di) => {
      day.tasks.forEach((cell, ti) => {
        if (cell.done) {
          doneMap[`${di}-${ti}`] = true;
        }
      });
    });

    localStorage.setItem(this.doneStorageKey, JSON.stringify(doneMap));
    this.syncPunchDatesFromPlan();
  }

  private syncPunchDatesFromPlan() {
    const startISO = this.startDate$.value;
    const plan = this.plan$.value;

    // 从现有 punch_dates 中读取已存在的打卡日期（合并模式）
    const existingDates = new Set<string>();
    const raw = localStorage.getItem('punch_dates');
    if (raw) {
      try {
        const arr: string[] = JSON.parse(raw);
        arr.forEach(d => existingDates.add(d));
      } catch (e) {
        console.warn('Failed to parse existing punch_dates', e);
      }
    }

    // 如果没有有效的 startISO，无法计算新的打卡日期，只保留现有的
    if (!startISO) {
      localStorage.setItem('punch_dates', JSON.stringify(Array.from(existingDates)));
      return;
    }

    const start = new Date(startISO + 'T00:00:00');
    if (isNaN(start.getTime())) {
      localStorage.setItem('punch_dates', JSON.stringify(Array.from(existingDates)));
      return;
    }

    // 获取今天的日期字符串，用于判断是否允许添加今天的打卡
    const today = new Date();
    const todayISO = `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}-${today.getDate().toString().padStart(2, '0')}`;

    plan.forEach((day, dayIdx) => {
      const hasTask = day.tasks.some(cell => !!cell.name);
      const allDone = hasTask && day.tasks.every(cell => !cell.name || !!cell.done);
      if (!allDone) return;

      const d = new Date(start);
      d.setDate(start.getDate() + dayIdx);

      // 只允许添加今天及以前的日期，防止未来日期被错误标记
      const iso = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
      if (d > today) return; // 跳过未来的日期

      existingDates.add(iso);
    });

    localStorage.setItem('punch_dates', JSON.stringify(Array.from(existingDates)));
  }

  adjustPlanByDailyWords(value: number) {
    if (!value || value <= 0) return;

    const profile = this.learningProfileService.saveProfile({ dailyWords: value });
    this.setDailyWords(value);

    if (!profile.initialized || !profile.dictionaryId) {
      this.plan$.next([]);
      return;
    }

    this.buildPlanByProfile(profile.dictionaryId, value);
  }

  toggleTaskDone(dayIdx: number, taskIdx: number) {
    const plan = [...this.plan$.value];
    const cell = plan[dayIdx]?.tasks?.[taskIdx];
    if (!cell || !cell.name) return;

    cell.done = !cell.done;

    this.plan$.next(plan);
    this.saveDoneState();
  }

  isTaskDone(dayIdx: number, taskIdx: number) {
    return !!this.plan$.value?.[dayIdx]?.tasks?.[taskIdx]?.done;
  }

  setStartDate(isoDate: string) {
    this.startDate$.next(isoDate);
    localStorage.setItem(this.START_KEY, isoDate);
    this.learningProfileService.saveProfile({ startDate: isoDate });
    this.syncPunchDatesFromPlan();
  }

  setDailyWords(value: number) {
    if (!value || value <= 0) return;
    this.dailyWords$.next(value);
    this.learningProfileService.saveProfile({ dailyWords: value });
  }

  dateToDayIndex(date: Date): number | null {
    const sd = this.startDate$.value;
    if (!sd) return null;

    const start = new Date(sd + 'T00:00:00');
    const diffMs = date.setHours(0, 0, 0, 0) - start.setHours(0, 0, 0, 0);
    const days = Math.floor(diffMs / (24 * 3600 * 1000));
    const dayIndex = days + 1;

    if (dayIndex < 1 || dayIndex > this.plan$.value.length) return null;
    return dayIndex;
  }

  canPunchForDay(dayIndex: number): boolean {
    if (dayIndex === 1) return true;

    const prevDay = this.plan$.value[dayIndex - 2];
    if (!prevDay) return false;

    return prevDay.tasks.every(cell => !cell.name || !!cell.done);
  }

  markListDoneForDay(listName: string, dayIndex: number): boolean {
    console.log('[PlanService] markListDoneForDay 被调用, listName:', listName, 'dayIndex:', dayIndex);
    if (!this.canPunchForDay(dayIndex)) {
      console.log('[PlanService] canPunchForDay 返回 false，无法打卡');
      return false;
    }

    const plan = [...this.plan$.value];
    const day = plan[dayIndex - 1];
    if (!day) {
      console.log('[PlanService] day 不存在');
      return false;
    }

    let found = false;
    day.tasks.forEach(cell => {
      if (cell.name === listName) {
        console.log('[PlanService] 找到任务:', cell.name, '当前 done:', cell.done);
        cell.done = true;
        found = true;
      }
    });

    if (!found) {
      console.log('[PlanService] 未找到对应任务');
      return false;
    }

    console.log('[PlanService] 更新后的 day tasks:', day.tasks.map(t => ({ name: t.name, done: t.done })));
    this.plan$.next(plan);
    this.saveDoneState();
    return true;
  }

  /** 0–100：该词库在本地已存计划布局中的任务完成占比 */
  getPlanProgressRatioForDictionary(dictionaryId: string): number {
    if (!dictionaryId) return 0;
    const layoutKey = `app_plan_layout_${dictionaryId}_v1`;
    const doneKey = `app_plan_done_${dictionaryId}_v1`;
    const rawLayout = localStorage.getItem(layoutKey);
    if (!rawLayout) return 0;
    try {
      const layout = JSON.parse(rawLayout) as (string | null)[][];
      const doneMap = JSON.parse(localStorage.getItem(doneKey) || '{}');
      if (!Array.isArray(layout)) return 0;
      let total = 0;
      let done = 0;
      layout.forEach((day, di) => {
        if (!Array.isArray(day)) return;
        day.forEach((name, ti) => {
          if (name) {
            total++;
            if (doneMap[`${di}-${ti}`]) {
              done++;
            }
          }
        });
      });
      if (!total) return 0;
      return Math.min(100, Math.round((done / total) * 100));
    } catch {
      return 0;
    }
  }

  /** 为指定 dictionaryId 构建并保存计划布局（不改变当前活跃词库） */
  buildAndSaveLayoutForDictionary(dictionaryId: string, dailyWords: number): void {
    this.listService.getListsByProfile(dictionaryId, dailyWords).subscribe(lists => {
      const validListNames = new Set(lists.map(l => l.name));

      // layoutKey 固定用目标 dictionaryId（不依赖 this.dictionaryId）
      const layoutKey = `app_plan_layout_${dictionaryId}_v1`;
      const raw = localStorage.getItem(layoutKey);
      let plan: PlanDay[] | null = null;

      if (raw) {
        try {
          const slots = this.intervals.length + 1;
          const layout = JSON.parse(raw) as (string | null)[][];
          if (Array.isArray(layout) && layout.length && layout[0].length === slots) {
            const empty = this.createEmptyPlan(layout.length);
            let valid = true;
            for (let di = 0; di < layout.length; di++) {
              if (!Array.isArray(layout[di]) || layout[di].length !== slots) { valid = false; break; }
              for (let ti = 0; ti < slots; ti++) {
                const name = layout[di][ti] || null;
                if (name && !validListNames.has(name)) { valid = false; break; }
              }
              if (!valid) break;
              empty[di].tasks.forEach((t, ti) => { t.name = layout[di][ti] || null; });
            }
            if (valid) {
              plan = this.trimTail(empty);
            }
          }
        } catch { /* fall through */ }
      }

      if (!plan) {
        plan = this.generatePlanFromLists(lists);
      }

      // 恢复 done 状态（用目标 dictionaryId 的 doneKey）
      const doneKey = `app_plan_done_${dictionaryId}_v1`;
      const doneRaw = localStorage.getItem(doneKey);
      if (doneRaw) {
        try {
          const doneMap = JSON.parse(doneRaw);
          plan.forEach((day, di) => {
            day.tasks.forEach((cell, ti) => {
              if (doneMap[`${di}-${ti}`]) {
                cell.done = true;
              }
            });
          });
        } catch { /* ignore */ }
      }

      // 保存 layout（用目标 dictionaryId 的 key）
      const layout2save = plan.map(day => day.tasks.map(cell => cell.name || null));
      localStorage.setItem(layoutKey, JSON.stringify(layout2save));
    });
  }
}

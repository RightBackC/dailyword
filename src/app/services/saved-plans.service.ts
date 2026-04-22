import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { SavedPlan } from '../models/saved-plan.model';
import { LearningProfileService } from './learning-profile.service';
import { PlanService } from './plan.service';

@Injectable({
  providedIn: 'root'
})
export class SavedPlansService {
  private readonly STORAGE_KEY = 'saved_plans_v1';
  private readonly API_BASE = '/api/savedPlans';
  private plansSubject = new BehaviorSubject<SavedPlan[]>([]);

  constructor(
    private http: HttpClient,
    private learningProfileService: LearningProfileService,
    private planService: PlanService
  ) {
    this.loadFromBackend();
  }

  private loadFromBackend(): void {
    this.http.get<any>(this.API_BASE).pipe(
      catchError(err => {
        console.warn('[SavedPlans] 从后端加载失败，使用本地缓存', err);
        const cached = this.readState();
        this.plansSubject.next(cached);
        return of(cached);
      })
    ).subscribe(response => {
      const plans = (response?.data || response || []) as SavedPlan[];
      this.plansSubject.next(plans || []);
      this.cachePlans(plans || []);
    });
  }

  private cachePlans(plans: SavedPlan[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(plans));
    } catch (e) {
      console.warn('缓存计划失败', e);
    }
  }

  private readState(): SavedPlan[] {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw) as SavedPlan[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private writeState(plans: SavedPlan[]): void {
    this.cachePlans(plans);
    this.plansSubject.next(plans);
  }

  private genId(): string {
    return `sp_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }

  /** 从当前档案补一条（首次进入计划列表） */
  private ensureSeededFromBackend(): void {
    const current = this.plansSubject.value;
    if (current.length > 0) return;

    const profile = this.learningProfileService.getProfile();
    if (profile.initialized && profile.dictionaryId) {
      const plan: SavedPlan = {
        id: this.genId(),
        dictionaryId: profile.dictionaryId,
        name: '当前词库',
        dailyWords: profile.dailyWords,
        totalWords: 0,
        lastActiveAt: Date.now()
      };
      // 保存到后端
      this.http.post(this.API_BASE, plan).subscribe();
      this.writeState([plan]);
    }
  }

  getPlansSorted(): SavedPlan[] {
    this.ensureSeededFromBackend();
    const plans = this.plansSubject.value;
    const oneYear = Date.now() - 365 * 24 * 3600 * 1000;
    const curId = this.learningProfileService.getDictionaryId();
    const cached = this.learningProfileService.getProfile();

    // 更新计划名称（如果从后端获取到了新的词典名称）
    if (curId && cached.planName) {
      const p = plans.find(x => x.dictionaryId === curId);
      if (p && p.name !== cached.planName) {
        p.name = cached.planName;
        this.http.put(`${this.API_BASE}/${p.id}`, { name: p.name }).subscribe();
        this.writeState(plans);
      }
    }

    return [...plans]
      .filter(p => p.lastActiveAt >= oneYear)
      .sort((a, b) => b.lastActiveAt - a.lastActiveAt);
  }

  getPlanByDictionaryId(dictionaryId: string): SavedPlan | undefined {
    return this.plansSubject.value.find(p => p.dictionaryId === dictionaryId);
  }

  isCurrentDictionary(dictionaryId: string): boolean {
    return !!dictionaryId && dictionaryId === this.learningProfileService.getDictionaryId();
  }

  touchLastActive(dictionaryId: string): void {
    const plans = this.plansSubject.value;
    const p = plans.find(x => x.dictionaryId === dictionaryId);
    if (p) {
      p.lastActiveAt = Date.now();
      this.writeState(plans);
      this.http.put(`${this.API_BASE}/${p.id}`, { lastActiveAt: p.lastActiveAt }).subscribe();
    }
  }

  upsertPlan(entry: {
    dictionaryId: string;
    name: string;
    dailyWords: number;
    totalWords: number;
  }): void {
    const plans = this.plansSubject.value;
    const now = Date.now();
    let existing = plans.find(p => p.dictionaryId === entry.dictionaryId);

    if (existing) {
      existing.name = entry.name || existing.name;
      existing.dailyWords = entry.dailyWords;
      existing.totalWords = entry.totalWords;
      existing.lastActiveAt = now;
      this.http.put(`${this.API_BASE}/${existing.id}`, existing).subscribe();
    } else {
      existing = {
        id: this.genId(),
        dictionaryId: entry.dictionaryId,
        name: entry.name || '未命名计划',
        dailyWords: entry.dailyWords,
        totalWords: entry.totalWords,
        lastActiveAt: now
      };
      plans.push(existing);
      this.http.post(this.API_BASE, existing).subscribe();
    }

    this.writeState(plans);
  }

  updatePlanMeta(dictionaryId: string, patch: Partial<Pick<SavedPlan, 'dailyWords' | 'totalWords' | 'name'>>): void {
    const plans = this.plansSubject.value;
    const p = plans.find(x => x.dictionaryId === dictionaryId);
    if (!p) return;
    Object.assign(p, patch);
    this.writeState(plans);
    this.http.put(`${this.API_BASE}/${p.id}`, patch).subscribe();
  }

  setAsCurrent(dictionaryId: string, dailyWords?: number): void {
    const plans = this.plansSubject.value;
    const p = plans.find(x => x.dictionaryId === dictionaryId);
    const dw = dailyWords && dailyWords > 0 ? dailyWords : p?.dailyWords || this.learningProfileService.getDailyWords();

    this.learningProfileService.saveProfile({
      dictionaryId,
      dailyWords: dw,
      initialized: true
    });

    if (p) {
      p.dailyWords = dw;
      p.lastActiveAt = Date.now();
      this.writeState(plans);
      this.http.put(`${this.API_BASE}/${p.id}`, {
        dailyWords: dw,
        lastActiveAt: p.lastActiveAt
      }).subscribe();
    }

    this.planService.syncIntervalsFromProfile();
    this.planService.rebuildPlanByProfile();
  }

  removePlan(planId: string): void {
    const plans = this.plansSubject.value;
    const plan = plans.find(p => p.id === planId);
    if (!plan) return;

    const newPlans = plans.filter(p => p.id !== planId);
    this.writeState(newPlans);

    // 同步删除到后端
    this.http.delete(`${this.API_BASE}/${planId}`).subscribe();

    if (this.learningProfileService.getDictionaryId() === plan.dictionaryId) {
      const next = newPlans.sort((a, b) => b.lastActiveAt - a.lastActiveAt)[0];
      if (next) {
        this.setAsCurrent(next.dictionaryId, next.dailyWords);
      } else {
        this.learningProfileService.saveProfile({
          dictionaryId: '',
          initialized: false,
          dailyWords: 50
        });
        this.planService.plan$.next([]);
      }
    }
  }
}

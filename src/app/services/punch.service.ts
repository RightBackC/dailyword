import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { EventService } from './event.service';
import { CoinService } from './coin.service';
import { PlanService } from './plan.service';

interface PunchInfo {
  id: number;
  date: string;
}

@Injectable({
  providedIn: 'root'
})
export class PunchService {
  private readonly STORAGE_KEY = 'punch_dates';
  private readonly API_BASE = '/api/punchDates';
  private punchedSubject = new BehaviorSubject<Set<string>>(new Set());

  constructor(
    private http: HttpClient,
    private eventService: EventService,
    private coinService: CoinService,
    private planService: PlanService
  ) {
    this.loadFromBackend();
  }

  private loadFromBackend(): void {
    this.http.get<PunchInfo[]>(this.API_BASE).pipe(
      catchError(err => {
        console.warn('[PunchService] 从后端加载打卡记录失败，使用本地缓存', err);
        const cached = this.getCachedPunchDates();
        this.punchedSubject.next(cached);
        return of<Set<string>>(cached);
      })
    ).subscribe(records => {
      // records 可能是数组 (PunchInfo[]) 或 Set<string> (来自缓存)
      const dates = new Set<string>();
      if (Array.isArray(records)) {
        records.forEach(r => dates.add(r.date));
      } else if (records instanceof Set) {
        records.forEach(date => dates.add(date));
      }
      this.punchedSubject.next(dates);
      this.cachePunchDates(dates);
    });
  }

  private getCachedPunchDates(): Set<string> {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    const set = new Set<string>();
    if (raw) {
      try {
        const arr: string[] = JSON.parse(raw);
        arr.forEach(d => set.add(d));
      } catch (e) {
        console.warn('Failed to parse punch dates', e);
      }
    }
    return set;
  }

  private cachePunchDates(dates: Set<string>): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(Array.from(dates)));
    } catch (e) {
      console.warn('缓存打卡日期失败', e);
    }
  }

  /** Observable 用于通知界面更新 */
  punched$ = this.punchedSubject.asObservable();

  getPunchDates(): Set<string> {
    return this.punchedSubject.value;
  }

  /**
   * 打卡（记录完成日期）
   * @returns 如果发放了奖励，返回奖励信息；否则返回 null
   */
  punch(dateISO: string): { coins: number; streak: number; totalCoins: number } | null {
    // 先添加到本地
    const current = new Set(this.punchedSubject.value);
    if (current.has(dateISO)) {
      return null; // 已经打过卡
    }

    current.add(dateISO);
    this.punchedSubject.next(current);
    this.cachePunchDates(current);

    // 同步到后端
    this.http.post('/api/punch', { date: dateISO }).subscribe({
      error: err => console.error('[PunchService] 后端打卡失败', err)
    });

    // 计算连续打卡天数并发放奖励
    const streak = this.calculateStreak(dateISO, current);
    const rewardCoins = streak;

    // 发放硬币奖励
    const result = this.coinService.addCoins(rewardCoins, `连续打卡第${streak}天奖励`);

    // 发布打卡完成事件
    this.eventService.punchCompleted$.next();

    return {
      coins: rewardCoins,
      streak,
      totalCoins: result.totalCoins
    };
  }

  private calculateStreak(todayISO: string, punchDates: Set<string>): number {
    const today = new Date(todayISO);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayISO = this.toISO(yesterday);

    if (!punchDates.has(yesterdayISO)) {
      return 1; // 昨天没打卡，今天是第一天
    }

    let streak = 1;
    let checkDate = yesterday;

    while (punchDates.has(this.toISO(checkDate))) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }

    return streak;
  }

  private toISO(d: Date): string {
    const y = d.getFullYear();
    const m = (d.getMonth() + 1).toString().padStart(2, '0');
    const dd = d.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${dd}`;
  }

  /** 检查某天是否已打卡 */
  isDatePunched(dateISO: string): boolean {
    return this.punchedSubject.value.has(dateISO);
  }

  /** 获取所有打卡日期 */
  getPunchedDatesSnapshot(): Set<string> {
    return new Set(this.punchedSubject.value);
  }

  /** 清空所有打卡记录（仅用于调试） */
  clearPunchDates(): void {
    this.http.delete('/api/punchDates').subscribe({
      next: () => {
        const empty = new Set<string>();
        this.punchedSubject.next(empty);
        this.cachePunchDates(empty);
      },
      error: err => console.error('[PunchService] 清空打卡记录失败', err)
    });
  }
}

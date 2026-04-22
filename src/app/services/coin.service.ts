import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { EventService } from './event.service';
import { LearningProfileService } from './learning-profile.service';

export interface CoinRecord {
  id: number;
  date: string;
  coins: number;
  reason: string;
  streak: number;
}

export interface CoinTask {
  id: number;
  title: string;
  reward: number;
  completed?: boolean;
}

export interface CoinRedeem {
  id: number;
  title: string;
  cost: number;
}

@Injectable({
  providedIn: 'root'
})
export class CoinService {
  private readonly STORAGE_KEY_COINS = 'user_coins';
  private readonly API_BASE = '/api';
  private coinsSubject = new BehaviorSubject<number>(0);

  constructor(
    private http: HttpClient,
    private eventService: EventService,
    private learningProfileService: LearningProfileService
  ) {
    this.loadCoinsFromBackend();
  }

  private loadCoinsFromBackend(): void {
    this.http.get<any>('/api/users/1').pipe(
      catchError(err => {
        console.warn('[CoinService] 从后端加载硬币失败，使用本地缓存', err);
        const cached = this.getCachedCoins();
        this.coinsSubject.next(cached);
        return of(cached);
      })
    ).subscribe(response => {
      // 后端返回 { success: true, data: { coins: 0, ... } }
      const coins = response?.data?.coins ?? 0;
      this.coinsSubject.next(coins);
      this.cacheCoins(coins);
    });
  }

  private getCachedCoins(): number {
    const raw = localStorage.getItem(this.STORAGE_KEY_COINS);
    if (raw) {
      return parseInt(raw, 10);
    }
    return 0;
  }

  private cacheCoins(amount: number): void {
    try {
      localStorage.setItem(this.STORAGE_KEY_COINS, String(amount));
    } catch (e) {
      console.warn('缓存硬币失败', e);
    }
  }

  getCoins(): number {
    return this.coinsSubject.value;
  }

  getCoinsObservable(): Observable<number> {
    return this.coinsSubject.asObservable();
  }

  private async updateCoinsOnBackend(newAmount: number): Promise<void> {
    try {
      await this.http.put('/api/users/1/coins', { coins: newAmount }).toPromise();
    } catch (err) {
      console.error('[CoinService] 更新后端硬币失败', err);
    }
  }

  addCoins(amount: number, reason?: string): { coins: number; streak?: number; totalCoins: number } {
    if (amount <= 0) {
      return { coins: this.coinsSubject.value, totalCoins: this.coinsSubject.value };
    }

    const current = this.coinsSubject.value;
    const newTotal = current + amount;
    this.coinsSubject.next(newTotal);
    this.cacheCoins(newTotal);

    // 同步到后端
    this.updateCoinsOnBackend(newTotal);

    // 记录硬币历史
    const today = new Date().toISOString().slice(0, 10);
    this.addCoinRecord({
      date: today,
      coins: amount,
      reason: reason || '获得硬币',
      streak: 0
    });

    // 发布硬币更新事件
    this.eventService.coinsUpdated$.next();

    return { coins: amount, totalCoins: newTotal };
  }

  // 扣减硬币（用于兑换）
  deductCoins(amount: number, reason?: string): { success: boolean; coins: number; message: string } {
    const current = this.coinsSubject.value;
    if (amount > current) {
      return { success: false, coins: current, message: '硬币不足' };
    }

    const newTotal = current - amount;
    this.coinsSubject.next(newTotal);
    this.cacheCoins(newTotal);

    // 同步到后端
    this.updateCoinsOnBackend(newTotal);

    // 记录硬币历史
    const today = new Date().toISOString().slice(0, 10);
    this.addCoinRecord({
      date: today,
      coins: -amount,
      reason: reason || '兑换消耗',
      streak: 0
    });

    // 发布硬币更新事件
    this.eventService.coinsUpdated$.next();

    return { success: true, coins: newTotal, message: '兑换成功' };
  }

  addCoinRecord(record: Omit<CoinRecord, 'id'>): void {
    this.http.post(`${this.API_BASE}/coinRecords`, record).subscribe({
      error: err => console.error('[CoinService] 添加硬币记录失败', err)
    });
  }

  getCoinRecords(): Observable<CoinRecord[]> {
    return this.http.get<any>(`${this.API_BASE}/coinRecords`).pipe(
      map(response => response.data || [])
    );
  }

  clearCoinRecords(): void {
    this.http.delete(`${this.API_BASE}/coinRecords`).subscribe({
      next: () => console.log('[CoinService] 硬币记录已清空'),
      error: err => console.error('[CoinService] 清空硬币记录失败', err)
    });
  }

  getCoinTasks(): Observable<CoinTask[]> {
    return this.http.get<any>(`${this.API_BASE}/coinTasks`).pipe(
      map(response => response.data || [])
    );
  }

  getCoinRedeems(): Observable<CoinRedeem[]> {
    return this.http.get<any>(`${this.API_BASE}/coinRedeems`).pipe(
      map(response => response.data || [])
    );
  }

  // 每日打卡奖励（P1-1 核心逻辑）
  tryGivePunchReward(): { coins: number; streak: number; totalCoins: number } | null {
    console.log('[CoinService] tryGivePunchReward 被调用');
    // 此方法现在由 PunchService 调用，通过后端 API 处理
    // 保留本地兼容逻辑
    const today = new Date();
    const todayISO = this.toISO(today);
    console.log('[CoinService] 今天日期:', todayISO);

    // 检查今天是否已经领过奖励（通过本地缓存）
    const raw = localStorage.getItem('punch_dates');
    console.log('[CoinService] punch_dates 缓存:', raw);
    if (raw) {
      try {
        const arr: string[] = JSON.parse(raw);
        if (arr.includes(todayISO)) {
          console.log('[CoinService] 今天已经打过卡了，不再发放奖励');
          return null; // 今天已经打卡过
        }
      } catch (e) {
        console.warn('Failed to parse punch dates', e);
      }
    }

    // 计算连续打卡天数
    const streak = this.calculateStreak(todayISO);
    console.log('[CoinService] 计算出的连续打卡天数:', streak);
    const rewardCoins = streak;
    console.log('[CoinService] 即将发放硬币奖励:', rewardCoins);

    const result = this.addCoins(rewardCoins, `连续打卡第${streak}天奖励`);
    console.log('[CoinService] addCoins 结果:', result);

    return {
      coins: rewardCoins,
      streak,
      totalCoins: result.totalCoins
    };
  }

  private toISO(d: Date): string {
    const y = d.getFullYear();
    const m = (d.getMonth() + 1).toString().padStart(2, '0');
    const dd = d.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${dd}`;
  }

  private calculateStreak(todayISO: string): number {
    const raw = localStorage.getItem('punch_dates');
    if (!raw) return 1;

    try {
      const dates: string[] = JSON.parse(raw);
      const sorted = [...dates].sort().reverse();

      // 检查今天是否已打卡
      if (sorted.includes(todayISO)) {
        return 0; // 已打卡，不应该再调用此方法
      }

      // 检查昨天是否打卡
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayISO = this.toISO(yesterday);

      if (!sorted.includes(yesterdayISO)) {
        return 1; // 昨天没打卡，重新开始
      }

      // 计算连续天数
      let streak = 1;
      let checkDate = new Date(yesterday);
      while (sorted.includes(this.toISO(checkDate))) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      }

      return streak;
    } catch {
      return 1;
    }
  }
}

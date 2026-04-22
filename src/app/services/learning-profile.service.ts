import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { EBINGHAUS_INTERVALS, isEbbinghausIntervalSet } from '../constants/review-cycle';
import { DEFAULT_LEARNING_PROFILE, LearningProfile } from '../models/learning-profile.model';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class LearningProfileService {
  private readonly STORAGE_KEY = 'learning_profile_v1';
  private readonly API_BASE = '/api/learningProfile';
  private profileSubject = new BehaviorSubject<LearningProfile>({ ...DEFAULT_LEARNING_PROFILE });

  constructor(private http: HttpClient) {
    // 初始化时从后端加载
    this.loadFromBackend();
  }

  private loadFromBackend(): void {
    this.http.get<any>(this.API_BASE).pipe(
      catchError(err => {
        console.warn('[LearningProfile] 从后端加载失败，使用本地缓存', err);
        // 失败时回退到本地缓存
        const cached = this.getCachedProfile();
        this.profileSubject.next(cached);
        return of(cached);
      })
    ).subscribe(response => {
      // 后端返回 { success: true, data: LearningProfile }
      const profile = response.data || response;

      // 如果dictionaryId为空，自动设置默认值（雅思词汇）
      if (!profile.dictionaryId && profile.initialized !== true) {
        const defaultDict = 'dict_ielts';
        console.log('[LearningProfile] 检测到未初始化，自动设置默认词典:', defaultDict);
        profile.dictionaryId = defaultDict;
        profile.initialized = true;
        profile.startDate = new Date().toISOString().split('T')[0];
        // 保存到后端
        this.http.put(this.API_BASE, profile).subscribe();
      }

      this.profileSubject.next(profile);
      this.cacheProfile(profile);
    });
  }

  private getCachedProfile(): LearningProfile {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_LEARNING_PROFILE };
    }
    try {
      const parsed = JSON.parse(raw) as Partial<LearningProfile>;
      let reviewIntervals = DEFAULT_LEARNING_PROFILE.reviewIntervals;
      if (Array.isArray(parsed.reviewIntervals) && parsed.reviewIntervals.length > 0) {
        reviewIntervals = [...new Set(parsed.reviewIntervals)]
          .filter((n): n is number => typeof n === 'number' && n > 0)
          .sort((a, b) => a - b);
        if (!reviewIntervals.length) {
          reviewIntervals = [...EBINGHAUS_INTERVALS];
        }
      }
      return {
        dictionaryId: parsed.dictionaryId || DEFAULT_LEARNING_PROFILE.dictionaryId,
        dailyWords: typeof parsed.dailyWords === 'number' && parsed.dailyWords > 0
          ? parsed.dailyWords
          : DEFAULT_LEARNING_PROFILE.dailyWords,
        initialized: !!parsed.initialized,
        startDate: parsed.startDate || DEFAULT_LEARNING_PROFILE.startDate,
        reviewIntervals,
        planName: parsed.planName
      };
    } catch {
      return { ...DEFAULT_LEARNING_PROFILE };
    }
  }

  private cacheProfile(profile: LearningProfile): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {
      console.warn('缓存学习档案失败', e);
    }
  }

  getProfile(): LearningProfile {
    return this.profileSubject.value;
  }

  getProfileObservable(): Observable<LearningProfile> {
    return this.profileSubject.asObservable();
  }

  saveProfile(patch: Partial<LearningProfile>): LearningProfile {
    const current = this.profileSubject.value;
    const next: LearningProfile = {
      ...current,
      ...patch,
      dailyWords: (patch.dailyWords && patch.dailyWords > 0) ? patch.dailyWords : current.dailyWords
    };
    if (patch.reviewIntervals === undefined) {
      next.reviewIntervals = current.reviewIntervals;
    }

    // 更新本地状态和缓存
    this.profileSubject.next(next);
    this.cacheProfile(next);

    // 同步到后端（非阻塞）
    this.http.put(this.API_BASE, next).pipe(
      catchError(err => {
        console.error('[LearningProfile] 同步到后端失败', err);
        return of(null);
      })
    ).subscribe();

    return next;
  }

  isInitialized(): boolean {
    return this.profileSubject.value.initialized;
  }

  getDictionaryId(): string {
    return this.profileSubject.value.dictionaryId;
  }

  getDailyWords(): number {
    return this.profileSubject.value.dailyWords;
  }

  clearProfile(): void {
    const empty = { ...DEFAULT_LEARNING_PROFILE };
    this.profileSubject.next(empty);
    this.cacheProfile(empty);
    // 同步到后端
    this.http.put(this.API_BASE, empty).subscribe();
  }
}


import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, map, switchMap } from 'rxjs';
import { WordService } from './word.service';
import { LearningProfileService } from './learning-profile.service';

export interface HomeData {
  username: string;
  planName: string;
  coins: number;
  wordLimit: number;
  learnedCount: number;
  limitUsed: number;
}

export interface CoinTask {
  id: number;
  title: string;
  reward: string;
}

export interface CoinRedeem {
  id: number;
  title: string;
  cost: number;
}

@Injectable({ providedIn: 'root' })
export class HomeService {
  private base = '/api';

  constructor(
    private http: HttpClient,
    private wordService: WordService,
    private learningProfileService: LearningProfileService
  ) {}

  getHomeData() {
    const profile = this.learningProfileService.getProfile();
    const dictionaryId = profile.dictionaryId;

    return forkJoin({
      user: this.http.get<any>(`${this.base}/users/1`),
      learned: this.wordService.getLearnedCount(),
      categories: this.http.get<any[]>(`${this.base}/dictionary-categories`)
    }).pipe(
      map(({ user, learned, categories }) => {
        // 解析用户数据：{ success: true, data: { ... } }
        const userData = user.data || user;

        let planName = userData.planName || '';

        if (dictionaryId) {
          for (const cat of categories) {
            const found = cat.items?.find((item: any) => item.id === dictionaryId);
            if (found) {
              planName = found.name;
              // 缓存词库名到本地档案，后续 homeplan 可直接读取
              this.learningProfileService.saveProfile({ planName } as any);
              break;
            }
          }
        }

        return {
          username: userData.username,
          planName,
          coins: userData.coins,
          wordLimit: userData.wordLimit,
          limitUsed: userData.limitUsed ?? 0,
          learnedCount: learned
        };
      })
    );
  }

  getCoinData() {
    return forkJoin({
      user: this.http.get<any>(`${this.base}/users/1`),
      tasks: this.http.get<any>(`${this.base}/coinTasks`),
      redeems: this.http.get<any>(`${this.base}/coinRedeems`)
    }).pipe(
      map(({ user, tasks, redeems }) => {
        // 解析用户数据
        const userData = user.data || user;
        // 解析tasks和redeems（它们返回 { success: true, data: [...] }）
        const taskList = tasks?.data || tasks || [];
        const redeemList = redeems?.data || redeems || [];
        return {
          coins: userData.coins,
          tasks: Array.isArray(taskList) ? taskList : [],
          redeems: Array.isArray(redeemList) ? redeemList : []
        };
      })
    );
  }
}

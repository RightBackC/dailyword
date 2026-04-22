import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { WordItem } from '../models/word.model';
import { Observable, of } from 'rxjs';
import { tap, map, catchError } from 'rxjs/operators';
import { ListService } from './list.service';
import { LearningProfileService } from './learning-profile.service';

// 通用接口响应格式
interface ApiResponse<T = any> {
  success: boolean; // 操作是否成功
  data?: T; // 响应数据（可选，根据接口需求）
  message?: string; // 提示信息（如成功/失败原因）
}

@Injectable({ providedIn: 'root' })
export class WordService {
  private base = '/api';

  constructor(
    private http: HttpClient,
    private listService: ListService,
    private learningProfileService: LearningProfileService
  ) {}

  // 按当前学习配置动态获取 list 单词
  getWords(listId: string): Observable<WordItem[]> {
    const profile = this.learningProfileService.getProfile();

    // 如果学习档案未初始化或没有词典ID，尝试从后端获取单词（不限制词典）
    if (!profile.dictionaryId) {
      console.log('[WordService] 学习档案未初始化，获取所有单词');
      return this.listService.getAllWordsByDictionary('').pipe(
        map(words => {
          // 按 listId 过滤
          const filtered = words.filter(w => w.listId === listId);
          console.log(`[WordService] 找到 ${filtered.length} 个单词 (listId: ${listId})`);
          return filtered;
        })
      );
    }

    return this.listService.getWordsByList(profile.dictionaryId, listId, profile.dailyWords).pipe(
      tap({
        next: res => console.log('[WordService] response received (getWords):', res),
        error: err => console.error('[WordService] response error (getWords):', err)
      })
    );
  }

  updateWord(id: number, patch: Partial<WordItem>): Observable<WordItem> {
    return this.http.post<any>(`${this.base}/words/${id}`, patch).pipe(
      map(response => response.data as WordItem)
    );
  }

  addToWordbook(item: WordItem): Observable<WordItem> {
    return this.http.post<any>(`${this.base}/wordbook`, item).pipe(
      map(response => response.data as WordItem)
    );
  }

  getWordbook(): Observable<WordItem[]> {
    return this.http.get<any>(`${this.base}/wordbook`).pipe(
      map(response => (response?.data || []) as WordItem[])
    );
  }

  // 保存熟练度数组（使用集合方式）
  saveProficiencies(listName: string, arr: number[]): Observable<ApiResponse> {
    const payload = { listName, data: arr };
    return this.http.post<any>(`${this.base}/profs`, payload).pipe(
      map(() => ({ success: true, message: '保存成功' } as ApiResponse)),
      catchError(err => {
        console.error('[WordService] saveProficiencies error', err);
        return of({ success: false, message: '保存失败' } as ApiResponse);
      })
    );
  }

  // 获取熟练度数组（查询 profs 集合）
  getProficiencies(listName: string): Observable<ApiResponse<number[]>> {
    return this.http.get<any>(`${this.base}/profs?listName=${encodeURIComponent(listName)}`).pipe(
      map(response => {
        const arr = response?.data || [];
        if (Array.isArray(arr) && arr.length > 0 && arr[0].data) {
          return { success: true, data: arr[0].data } as ApiResponse<number[]>;
        } else {
          return { success: true, data: [] } as ApiResponse<number[]>;
        }
      }),
      catchError(err => {
        console.error('[WordService] getProficiencies error', err);
        return of({ success: false, data: [] } as ApiResponse<number[]>);
      })
    );
  }

  // 获取当前词典总单词量
  getTotalWordsCount() {
    const profile = this.learningProfileService.getProfile();
    if (!profile.dictionaryId) {
      return of(0);
    }
    return this.getTotalWordsCountForDictionary(profile.dictionaryId);
  }

  getTotalWordsCountForDictionary(dictionaryId: string): Observable<number> {
    if (!dictionaryId) {
      return of(0);
    }
    return this.listService.getAllWordsByDictionary(dictionaryId).pipe(
      map(words => words.length)
    );
  }

  // 获取已背单词量(即熟词本中的单词量)
  getLearnedCount() {
    const profile = this.learningProfileService.getProfile();
    if (!profile.dictionaryId) {
      return of(0);
    }
    return this.listService.getAllWordsByDictionary(profile.dictionaryId).pipe(
      map(words => words.filter(w => w.learned).length)
    );
  }
}

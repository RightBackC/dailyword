import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { WordItem } from '../models/word.model';

export interface WordList {
  id: string;
  name: string;
  start: number;
  end: number;
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class ListService {
  private readonly wordsApi = '/api/words';

  constructor(private http: HttpClient) {}

  /** 按词典获取全部单词 */
  getAllWordsByDictionary(dictionaryId: string): Observable<WordItem[]> {
    let params = new HttpParams();
    if (dictionaryId) {
      params = params.set('dictionaryId', dictionaryId);
    }
    return this.http.get<any>(this.wordsApi, { params }).pipe(
      map(response => {
        const words = (response?.data || response || []) as WordItem[];
        const filtered = words.filter(w => !dictionaryId || w.dictionaryId === dictionaryId);
        return filtered.sort((a, b) => a.id - b.id);
      })
    );
  }

  /** 基于词典 + 每日词量动态生成 list */
  getListsByProfile(dictionaryId: string, dailyWords: number): Observable<WordList[]> {
    const safeDailyWords = Math.max(1, Math.floor(dailyWords || 1));

    return this.getAllWordsByDictionary(dictionaryId).pipe(
      map(words => {
        const total = words.length;
        const listCount = Math.ceil(total / safeDailyWords);

        return Array.from({ length: listCount }, (_, idx) => {
          const start = idx * safeDailyWords;
          const end = Math.min(start + safeDailyWords, total);
          const id = `List${idx + 1}`;
          return {
            id,
            name: id,
            start,
            end,
            total: end - start
          };
        });
      })
    );
  }

  /** 获取某个动态 list 的单词 */
  getWordsByList(dictionaryId: string, listId: string, dailyWords: number): Observable<WordItem[]> {
    const safeDailyWords = Math.max(1, Math.floor(dailyWords || 1));

    return this.getAllWordsByDictionary(dictionaryId).pipe(
      map(words => {
        const match = /^List(\d+)$/i.exec((listId || '').trim());
        if (!match) return [];

        const listIndex = Number(match[1]) - 1;
        if (listIndex < 0) return [];

        const start = listIndex * safeDailyWords;
        const end = start + safeDailyWords;

        return words.slice(start, end).map(w => ({
          ...w,
          listId: `List${listIndex + 1}`
        }));
      })
    );
  }

  /** 从后端获取 lists（动态生成，不再 mock） */
  getLists(): Observable<WordList[]> {
    return this.http.get<any[]>('/api/lists').pipe(
      map(lists => (lists || []).map((item, idx) => ({
        id: item.id || `List${idx + 1}`,
        name: item.name || `List${idx + 1}`,
        start: 0,
        end: 0,
        total: 0
      })))
    );
  }
}

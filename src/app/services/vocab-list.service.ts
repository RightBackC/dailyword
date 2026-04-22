import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Category, VocabItem } from '../models/category.model';

@Injectable({
  providedIn: 'root'
})
export class VocabListService {
  private readonly categoriesApi = '/api/dictionary-categories';
  private readonly dictionariesApi = '/api/dictionaries';

  constructor(private http: HttpClient) {}

  /** 获取所有分类（第一层） */
  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(this.categoriesApi);
  }

  /** 获取某个分类下的所有具体词库（第二层） */
  getDictionariesByCategory(categoryId: string): Observable<VocabItem[]> {
    return this.http.get<VocabItem[]>(`${this.dictionariesApi}?categoryId=${categoryId}`);
  }
}

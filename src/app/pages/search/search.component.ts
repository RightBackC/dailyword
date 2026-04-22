// src/app/pages/search/search.component.ts
import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { WordItem } from '../../models/word.model';
import { WordService } from '../../services/word.service'; 

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
})
export class SearchComponent implements OnInit, OnDestroy {
  allWords: WordItem[] = [];
  filteredItems: { item: WordItem; originalIndex: number }[] = [];
  searchText = '';
  listName = '';
  synth = (window as any).speechSynthesis;
  toastMsg = '';
  toastTimer: any = null;

  constructor(
    private router: Router,
    private location: Location,
    private cdr: ChangeDetectorRef,
    private wordService: WordService   // 注入 WordService
  ) {}

  ngOnInit(): void {
    // 尝试获取路由传递的 state
    const navigation = this.router.getCurrentNavigation();
    let state = navigation?.extras?.state as { words: WordItem[]; listName: string };
    
    // 若未获取到，尝试从浏览器历史记录中获取
    if (!state && history.state) {
      state = history.state as { words: WordItem[]; listName: string };
    }
    
    if (state && state.words && state.listName) {
      // 成功获取到数据
      this.allWords = state.words;
      this.listName = state.listName;
    } else {
      // 后备方案：从 localStorage 获取上次列表名，重新加载单词
      const lastList = localStorage.getItem('last_studied_list');
      if (lastList) {
        this.listName = lastList;
        this.showToast('正在加载单词数据...', 1500);
        this.wordService.getWords(lastList).subscribe(
          words => {
            // 处理为与学习页一致的格式
            this.allWords = words.map(w => ({
              ...w,
              translateX: 0,
              swiped: false,
              swipedLeft: false,
              showLeft: w.showLeft || false,
              showRight: w.showRight || false,
              proficient: w.proficient || 0,
              isStarred: false,
              isfamiliar: false
            }));
            this.filterWords();
            this.showToast('数据已加载，序号可能与学习页略有差异', 2000);
          },
          error => {
            this.showToast('加载单词失败，请返回重试');
            setTimeout(() => this.goBack(), 1500);
          }
        );
      } else {
        this.showToast('无法获取单词列表，请从学习页进入搜索');
        setTimeout(() => this.goBack(), 1500);
      }
    }
  }

  ngOnDestroy(): void {
    if (this.synth) {
      this.synth.cancel();
    }
  }

  filterWords(): void {
    if (!this.allWords.length) {
      this.filteredItems = [];
      return;
    }

    const searchLower = this.searchText.trim().toLowerCase();
    if (!searchLower) {
      // 未输入搜索词时，不显示任何内容
      this.filteredItems = [];
      return;
    }

    // 进行过滤
    this.filteredItems = this.allWords
      .map((item, idx) => ({ item, originalIndex: idx }))
      .filter(({ item }) => {
        const wordMatch = item.word.toLowerCase().includes(searchLower);
        const meaningMatch = (item.meaning ?? '').toLowerCase().includes(searchLower);
        return wordMatch || meaningMatch;
      });
  }

  onSearchChange(): void {
    this.filterWords();
  }

  speak(text: string): void {
    if (!('speechSynthesis' in window)) return;
    if (this.synth.speaking) {
      this.synth.cancel();
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = 0.9;
    this.synth.speak(utter);
  }

  onWordClick(item: WordItem): void {
    this.speak(item.word);
  }

  getProficiencyClasses(level: number = 0): string {
    switch (level) {
      case 0: return 'bg-transparent rounded-l-md';
      case 1: return 'bg-green-50 rounded-l-md';
      case 2: return 'bg-green-100 rounded-l-md';
      case 3: return 'bg-green-200 rounded-l-md';
      case 4: return 'bg-green-300 rounded-l-md';
      case 5: return 'bg-green-400 rounded-l-md';
      case 6: return 'bg-green-500 rounded-l-md';
      case 7: return 'bg-green-600 rounded-l-md';
      case 8: return 'bg-green-700 rounded-l-md';
      case 9: return 'bg-green-800 rounded-l-md';
      case 10: return 'bg-green-900 rounded-l-md';
      default: return 'bg-transparent rounded-l-md';
    }
  }

  goBack(): void {
    this.location.back();
  }

  showToast(msg: string, duration: number = 1500): void {
    this.toastMsg = msg;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastMsg = '';
    }, duration);
  }
}
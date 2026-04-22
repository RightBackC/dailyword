import { Component, OnInit, OnDestroy, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { WordItem } from 'src/app/models/word.model';

type PracticeMode = 'en2zh' | 'zh2en' | 'listening' | 'spelling';

@Component({
  selector: 'app-practice',
  templateUrl: './practice.component.html',
  styleUrls: ['./practice.component.css']
})
export class PracticeComponent implements OnInit, OnDestroy {
  private readonly WRONG_STORAGE_KEY = 'wrong_words';
  modes: { key: PracticeMode; label: string }[] = [
    { key: 'en2zh', label: '看英选义' },
    { key: 'zh2en', label: '看义选英' },
    { key: 'listening', label: '听音辨义' },
    { key: 'spelling', label: '拼写单词' }
  ];

  mode: PracticeMode = 'en2zh';
  menuOpen = false;

  words: WordItem[] = [];
  currentIndex = 0;
  score = 0;

  options: string[] = [];
  selectedOption = '';
  answerRevealed = false;

  spellingInput = '';
  spellingChecked = false;
  @ViewChild('spellingHiddenInput') spellingHiddenInput?: ElementRef<HTMLInputElement>;

  loading = true;
  toastMsg = '';
  cursorVisible = true;

  private autoNextTimer: any = null;
  private cursorTimer: any = null;
  private synth = window.speechSynthesis;

  constructor(private http: HttpClient, private location: Location, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadWords();
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    this.cursorTimer = setInterval(() => {
      this.cursorVisible = !this.cursorVisible;
      this.cdr.detectChanges();
    }, 500);
  }

  ngOnDestroy(): void {
    if (this.autoNextTimer) clearTimeout(this.autoNextTimer);
    if (this.cursorTimer) clearInterval(this.cursorTimer);
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }

  get currentWord(): WordItem | null {
    if (!this.words.length) return null;
    return this.words[this.currentIndex] || null;
  }

  get progress(): number {
    if (!this.words.length) return 0;
    return Math.round(((this.currentIndex + 1) / this.words.length) * 100);
  }

  get correctAnswer(): string {
    const w = this.currentWord;
    if (!w) return '';
    if (this.mode === 'en2zh' || this.mode === 'listening') return w.meaning || '';
    return w.word;
  }

  loadWords() {
    this.loading = true;

    const navState = (history.state || {}) as { words?: WordItem[] };
    const stateWords = Array.isArray(navState.words) ? navState.words : [];

    if (stateWords.length) {
      this.words = this.shuffle([...(stateWords || [])]);
      this.currentIndex = 0;
      this.score = 0;
      this.prepareQuestion();
      this.loading = false;
      return;
    }

    this.http.get<WordItem[]>('/api/words').subscribe({
      next: res => {
        this.words = this.shuffle([...(res || [])]).slice(0, 20);
        this.currentIndex = 0;
        this.score = 0;
        this.prepareQuestion();
        this.loading = false;
      },
      error: () => {
        this.toast('加载练习数据失败');
        this.loading = false;
      }
    });
  }

  switchMode(mode: PracticeMode) {
    this.mode = mode;
    this.menuOpen = false;
    this.prepareQuestion();

    if (mode === 'spelling') {
      setTimeout(() => this.focusSpellingInput(), 0);
    }
  }

  prepareQuestion() {
    this.selectedOption = '';
    this.answerRevealed = false;
    this.spellingInput = '';
    this.spellingChecked = false;

    const cw = this.currentWord;
    if (!cw) {
      this.options = [];
      return;
    }

    if (this.mode === 'en2zh' || this.mode === 'listening') {
      const correct = cw.meaning || '';
      const pool = this.words.map(w => w.meaning || '').filter(v => !!v && v !== correct);
      this.options = this.buildOptions(correct, pool);
    } else if (this.mode === 'zh2en') {
      const correct = cw.word;
      const pool = this.words.map(w => w.word).filter(v => !!v && v !== correct);
      this.options = this.buildOptions(correct, pool);
    } else {
      this.options = [];
    }

    // 进入新题目后立即播放读音
    setTimeout(() => this.speakCurrentWord(), 0);

    if (this.mode === 'spelling') {
      setTimeout(() => this.focusSpellingInput(), 0);
    }
  }

  selectOption(option: string) {
    if (this.answerRevealed) return;
    this.selectedOption = option;

    // 选择题：点击后立即判定正误 + 自动下一题
    if (this.mode !== 'spelling') {
      this.answerRevealed = true;
      if (this.selectedOption === this.correctAnswer) {
        this.score++;
      } else {
        this.addCurrentWordToWrongBook();
      }

      if (this.autoNextTimer) clearTimeout(this.autoNextTimer);
      this.autoNextTimer = setTimeout(() => {
        this.goNextQuestion();
      }, 500);
    }
  }

  checkOrNext() {
    if (!this.currentWord) return;

    if (!this.answerRevealed) {
      // 拼写模式：点击“看答案”后判定
      if (this.mode === 'spelling') {
        this.answerRevealed = true;
        this.spellingChecked = true;
        const ok = this.normalize(this.spellingInput) === this.normalize(this.currentWord.word);
        if (ok) {
          this.score++;
        } else {
          this.addCurrentWordToWrongBook();
        }
        return;
      }

      // 选择题：未作答时点击“看答案”也要立即显示正确答案
      this.answerRevealed = true;
      return;
    }

    this.goNextQuestion();
  }

  private goNextQuestion() {
    if (this.currentIndex < this.words.length - 1) {
      this.currentIndex++;
      this.prepareQuestion();
    } else {
      this.toast(`练习完成，得分 ${this.score}/${this.words.length}`);
    }
  }

  getOptionClass(option: string): string {
    if (!this.answerRevealed) {
      return this.selectedOption === option ? 'selected' : '';
    }
    if (option === this.correctAnswer) return 'correct';
    if (option === this.selectedOption && option !== this.correctAnswer) return 'wrong';
    return '';
  }

  speakCurrentWord() {
    const w = this.currentWord;
    if (!w?.word) return;
    if (!('speechSynthesis' in window)) return;
    const utter = new SpeechSynthesisUtterance(w.word);
    utter.lang = 'en-US';
    utter.rate = 0.9;
    this.synth.cancel();
    this.synth.speak(utter);
  }

  goBack() {
    this.location.back();
  }

  openHistory() {
    this.toast('历史得分功能待实现');
    this.menuOpen = false;
  }

  openSettings() {
    this.toast('设置功能待实现');
    this.menuOpen = false;
  }

  get spellingDisplay(): string {
    return this.spellingInput || '';
  }

  focusSpellingInput() {
    if (this.mode !== 'spelling') return;
    this.spellingHiddenInput?.nativeElement.focus();
  }

  onSpellingInput(value: string) {
    this.spellingInput = (value || '').replace(/[^a-zA-Z]/g, '');
  }

  onSpellingKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.checkOrNext();
    }
  }

  normalize(v: string): string {
    return (v || '').trim().toLowerCase();
  }

  private buildOptions(correct: string, pool: string[]): string[] {
    const wrongs = this.shuffle(pool).slice(0, 3);
    return this.shuffle([correct, ...wrongs]);
  }

  private shuffle<T>(arr: T[]): T[] {
    return [...arr].sort(() => Math.random() - 0.5);
  }

  private addCurrentWordToWrongBook() {
    const w = this.currentWord;
    if (!w) return;

    try {
      const raw = localStorage.getItem(this.WRONG_STORAGE_KEY);
      const arr: WordItem[] = raw ? JSON.parse(raw) : [];

      const exists = arr.some(item => {
        if (w.id != null && item.id != null) return item.id === w.id;
        return item.word === w.word;
      });

      if (!exists) {
        arr.unshift({
          id: w.id,
          word: w.word,
          phonetic: w.phonetic,
          meaning: w.meaning,
          proficient: w.proficient ?? 0,
          listId: (w as any).listId || 'wrong_words'
        });
        localStorage.setItem(this.WRONG_STORAGE_KEY, JSON.stringify(arr));
      }
    } catch (e) {
      console.error('写入错词本失败', e);
    }
  }

  private toast(msg: string) {
    this.toastMsg = msg;
    setTimeout(() => (this.toastMsg = ''), 1400);
  }
}

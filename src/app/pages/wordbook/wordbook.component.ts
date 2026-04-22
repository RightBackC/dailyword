// src/app/pages/wordbook/wordbook.component.ts
import { Component, OnInit, OnDestroy, HostListener, ChangeDetectorRef } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Subscription, filter } from 'rxjs';

export interface WordItem {
  id?: number;
  word: string;
  phonetic?: string;
  meaning?: string;
  proficient?: number;

  // 运行时 UI 字段（可选）
  showLeft?: boolean;
  showRight?: boolean;
  translateX?: number;
  swiped?: boolean;      // 右滑打开（露出左侧按钮）
  swipedLeft?: boolean;  // 左滑打开（露出右侧按钮）
  __startX?: number;     // 基线，用于拖拽回划
  // 内部长按起点（仅内部使用）
  __lp_startX?: number;
  __lp_startY?: number;
  isStarred?: boolean;  //是否加入了生词本
  isfamiliar?: boolean; //是否加入了熟词本
  swiping?: boolean;
}

type Tab = 'new' | 'familiar' | 'wrong';
type Mode = 'bilingual' | 'en2zh' | 'zh2en' | 'dictation';
type ClickAreaMode = 'none' | 'left' | 'right' | 'full';

interface StudyWordbookSettings {
  fontSize: number;
  clickPronunciationArea: ClickAreaMode;
  clickProficiencyArea: ClickAreaMode;
  longPressCopy: boolean;
  longPressDictionary: boolean;
  repeatCount: number;
  intervalSeconds: number;
}

@Component({
  selector: 'app-wordbook',
  templateUrl: './wordbook.component.html',
})
export class WordbookComponent implements OnInit, OnDestroy {
  activeTab: Tab = 'new';
  private readonly SETTINGS_KEY = 'study_wordbook_settings_v1';
  settings: StudyWordbookSettings = {
    fontSize: 0,
    clickPronunciationArea: 'full',
    clickProficiencyArea: 'right',
    longPressCopy: true,
    longPressDictionary: true,
    repeatCount: 1,
    intervalSeconds: 0
  };
  optionsOpen = false;
  dropdownOpen = false;
  toastMsg = '';
  toastTimer: any = null;
  playing = false;
  playIndex = 0;
  words: WordItem[] = [];    //默认为生词本单词数据
  familiarWords: WordItem[] = [];  // 熟词本数据
  wrongWords: WordItem[] = [];     // 错词本数据
  synth = (window as any).speechSynthesis;
  pointerDown = false;
  startX = 0;
  Math = Math;

    //单词编辑
  editingItem:any = null
  editingIndex:number = -1
  editingMeaning:string = ""
  originalMeaning:string = ""
  

  // localStorage key used by study/wordbook
  private STORAGE_KEY = 'wordbook_local';    //默认为生词本存储键
  private FAMILIAR_STORAGE_KEY = 'familiar_words';  // 熟词本存储键
  private WRONG_STORAGE_KEY = 'wrong_words';        // 错词本存储键

  // swipe params (match study)
  private SWIPE_OPEN_THRESHOLD = 40;
  private SWIPE_MAX = 180;
  private SWIPE_MIN = -120;

  // long-press (item-level) params
  private itemLongPressTimer: any = null;
  private longPressTarget: { item?: WordItem; index?: number } | null = null;
  private LONG_PRESS_DURATION = 700; // ms
  private LONG_PRESS_MOVE_CANCEL_PX = 8;

  // mode (used by template)
  mode: Mode = (localStorage.getItem('study_mode') as Mode) || 'en2zh';

  private selectedIndex: number | null = null;
  private navSub?: Subscription;

  constructor(private router: Router, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.optionsOpen = false;
    this.loadSettings();
    this.applyModeDefaults();
    this.loadFromStorage();
    window.addEventListener('storage', this.onStorageEvent);

    this.navSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => {
        this.optionsOpen = false;
        this.dropdownOpen = false;
        this.cdr.detectChanges();
      });
  }

  ngOnDestroy(): void {
    this.optionsOpen = false;
    this.dropdownOpen = false;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    if (this.navSub) this.navSub.unsubscribe();
    window.removeEventListener('storage', this.onStorageEvent);
    this.cancelItemLongPress();
  }

  private onStorageEvent = (ev: StorageEvent) => {
    if (ev.key === this.STORAGE_KEY) {
      this.loadFromStorage();
    }
  };

  // ---- storage ----
  private loadFromStorage() {
     // 加载生词本
    this.loadNewWords();
    // 加载熟词本
    this.loadFamiliarWords();
    // 加载错词本
    this.loadWrongWords();
    this.applyModeDefaults();
  }

  private loadNewWords() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) {
        this.words = [];
        return;
      }
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        this.words = arr.map((x: any, idx: number) => ({
          id: x.id ?? idx + 1,
          word: x.word ?? '',
          phonetic: x.phonetic ?? '',
          meaning: x.meaning ?? '',
          showLeft: false,
          showRight: false,
          proficient: x.proficient ?? 0,
          isfamiliar: x.isfamiliar ?? false,
          translateX: 0,
          swiped: false,
          swipedLeft: false
        }));
      } else {
        this.words = [];
      }
    } catch (e) {
      console.error('读取生词本失败', e);
      this.words = [];
    }
  }

  private loadFamiliarWords() {
    try {
      const raw = localStorage.getItem(this.FAMILIAR_STORAGE_KEY);
      if (!raw) {
        this.familiarWords = [];
        return;
      }
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        this.familiarWords = arr.map((x: any, idx: number) => ({
          id: x.id ?? idx + 1,
          word: x.word ?? '',
          phonetic: x.phonetic ?? '',
          meaning: x.meaning ?? '',
          showLeft: false,
          showRight: false,
          proficient: x.proficient ?? 0,
          isfamiliar: true,
          translateX: 0,
          swiped: false,
          swipedLeft: false
        }));
      } else {
        this.familiarWords = [];
      }
    } catch (e) {
      console.error('读取熟词本失败', e);
      this.familiarWords = [];
    }
  }

  private loadWrongWords() {
    try {
      const raw = localStorage.getItem(this.WRONG_STORAGE_KEY);
      if (!raw) {
        this.wrongWords = [];
        return;
      }
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        this.wrongWords = arr.map((x: any, idx: number) => ({
          id: x.id ?? idx + 1,
          word: x.word ?? '',
          phonetic: x.phonetic ?? '',
          meaning: x.meaning ?? '',
          showLeft: false,
          showRight: false,
          proficient: x.proficient ?? 0,
          translateX: 0,
          swiped: false,
          swipedLeft: false
        }));
      } else {
        this.wrongWords = [];
      }
    } catch (e) {
      console.error('读取错词本失败', e);
      this.wrongWords = [];
    }
  }

  //加入生词本
  private saveToStorage() {
    try {
      const out = this.words.map(w => ({
        id: w.id,
        word: w.word,
        phonetic: w.phonetic,
        meaning: w.meaning,
        proficient: w.proficient
      }));
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(out));
    } catch (e) {
      console.error('写入生词本失败', e);
    }
  }

  //加入熟词本
  private saveFamiliarToStorage() {
    try {
      const out = this.familiarWords.map(w => ({
        id: w.id,
        word: w.word,
        phonetic: w.phonetic,
        meaning: w.meaning,
        proficient: w.proficient,
        isfamiliar: true
      }));
      localStorage.setItem(this.FAMILIAR_STORAGE_KEY, JSON.stringify(out));
    } catch (e) {
      console.error('写入熟词本失败', e);
    }
  }

  private saveWrongToStorage() {
    try {
      const out = this.wrongWords.map(w => ({
        id: w.id,
        word: w.word,
        phonetic: w.phonetic,
        meaning: w.meaning,
        proficient: w.proficient
      }));
      localStorage.setItem(this.WRONG_STORAGE_KEY, JSON.stringify(out));
    } catch (e) {
      console.error('写入错词本失败', e);
    }
  }

  // ---- UI helpers ----
  showToast(msg: string) {
    this.toastMsg = msg;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => (this.toastMsg = ''), 1400);
  }

  // ---- header / options actions (template referenced) ----
  setActiveTab(tab: Tab) {
    this.activeTab = tab;
    switch(tab) {
      case 'new':
        this.loadNewWords();
        break;
      case 'familiar':
        this.loadFamiliarWords();
        break;
      case 'wrong':
        this.loadWrongWords();
        break;
    }
  }

  onSearchClick() {
    const source = this.getCurrentWords();
    const listName = this.activeTab === 'familiar' ? '熟词本' : this.activeTab === 'wrong' ? '错词本' : '生词本';
    this.router.navigate(['/search'], {
      state: {
        words: source,
        listName
      }
    });
  }

  toggleOptions(event?: Event) {
    event?.stopPropagation();
    this.optionsOpen = !this.optionsOpen;
    if (this.optionsOpen) this.dropdownOpen = false;
    this.cdr.detectChanges();
  }

  @HostListener('document:pointerdown')
  onDocumentPointerDown() {
    if (this.optionsOpen || this.dropdownOpen) {
      this.closeAllMenus();
      this.cdr.detectChanges();
    }
  }

  closeAllMenus() {
    this.optionsOpen = false;
    this.dropdownOpen = false;
  }

  toggleDropdown(event?: Event) {
    event?.stopPropagation();
    this.dropdownOpen = !this.dropdownOpen;
    this.cdr.detectChanges();
  }

  setMode(m: Mode) {
    this.mode = m;
    this.applyModeDefaults();
    this.closeAllMenus();
  }

  private applyModeDefaults() {
    const applyToList = (list: WordItem[]) => {
      list.forEach(w => {
        w.showLeft = false;
        w.showRight = false;
        if (this.mode === 'bilingual') {
          w.showLeft = true;
          w.showRight = true;
        } else if (this.mode === 'en2zh') {
          w.showLeft = true;
          w.showRight = false;
        } else if (this.mode === 'zh2en') {
          w.showLeft = false;
          w.showRight = true;
        } else if (this.mode === 'dictation') {
          w.showLeft = false;
          w.showRight = false;
        }
      });
    };

    applyToList(this.words);
    applyToList(this.familiarWords);
    applyToList(this.wrongWords);
    localStorage.setItem('study_mode', this.mode);
  }

  private getCurrentWords(): WordItem[] {
    if (this.activeTab === 'familiar') return this.familiarWords;
    if (this.activeTab === 'wrong') return this.wrongWords;
    return this.words;
  }

  openpractice() {
    this.optionsOpen = false;
    const source = this.getCurrentWords();
    if (!source || source.length < 5) {
      window.alert('单词数量小于5，无法打开“练一练”');
      return;
    }

    this.router.navigate(['/practice'], {
      state: {
        words: source,
        source: 'wordbook',
        tab: this.activeTab
      }
    });
  }
  openexport() {
    this.optionsOpen = false;
    const source = this.getCurrentWords();
    const listName = this.activeTab === 'familiar' ? '熟词本' : this.activeTab === 'wrong' ? '错词本' : '生词本';
    this.router.navigate(['/pdf-export'], {
      state: {
        words: source,
        listName
      }
    });
  }
  dictionarytoast() { this.optionsOpen = false; this.showToast('长按单词则可进入词典！'); }
  opensearch() { this.optionsOpen = false; this.router.navigate(['/search']); }
  openfilter() { this.optionsOpen = false; this.router.navigate(['/wordbook-filter']); }
  opensetting() {
    this.optionsOpen = false;
    this.router.navigate(['/study-wordbook-settings'], { queryParams: { from: 'wordbook' } });
  }

  // ---- add / play ----
  onAddClick() {
    const word = prompt('请输入单词（必填）:' );
    if (!word || !word.trim()) { this.showToast('取消或未输入单词'); return; }
    const phonetic = prompt('可选：输入音标（可留空）:') || '';
    const meaning = prompt('可选：输入释义（可留空）:') || '';
    const maxId = this.words.reduce((m, w) => Math.max(m, w.id || 0), 0);
    const newItem: WordItem = {
      id: maxId + 1,
      word: word.trim(),
      phonetic: phonetic.trim(),
      meaning: meaning.trim(),
      showLeft: false,
      showRight: false,
      proficient: 0,
      translateX: 0,
      swiped: false,
      swipedLeft: false
    };
    this.words.unshift(newItem);
    this.saveToStorage();
    this.showToast('已添加到生词本');
  }

  togglePlay() {
    if (this.playing) this.stopPlaying();
    else this.startPlaying(0);
  }

  startPlaying(startIndex: number) {
    this.stopPlaying();
    this.playing = true;
    this.playIndex = startIndex;
    this.playNext();
  }

  playNext() {
    if (!this.playing) return;
    const current = this.getCurrentWords();
    if (this.playIndex >= current.length) { this.stopPlaying(); return; }
    const w = current[this.playIndex];
    const repeat = Math.max(1, this.settings.repeatCount || 1);
    this.speakWordByRepeat(w.word, repeat, () => {
      this.playIndex++;
      const delay = Math.max(0, this.settings.intervalSeconds || 0) * 1000;
      setTimeout(() => this.playNext(), delay);
    });
  }

  stopPlaying() {
    this.playing = false;
    this.playIndex = 0;
    try { if (this.synth) this.synth.cancel(); } catch (e) {}
  }

  speak(text: string, onend?: () => void) {
    if (!('speechSynthesis' in window)) { if (onend) setTimeout(onend, 300); return; }
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = 0.9;
    utter.onend = () => { if (onend) onend(); };
    utter.onerror = () => { if (onend) onend(); };
    this.synth.speak(utter);
  }

  private speakWordByRepeat(text: string, repeat: number, done: () => void) {
    const speakOnce = (count: number) => {
      this.speak(text, () => {
        if (count <= 1) {
          done();
          return;
        }
        setTimeout(() => speakOnce(count - 1), 120);
      });
    };
    speakOnce(repeat);
  }

  // ---- touch & mouse: swipe handlers (左右滑动支持) ----
  // 模板：在每行主体上应绑定 (touchstart)/(touchmove)/(touchend)
  // 可选地绑定桌面鼠标事件 (mousedown)/(mousemove)/(mouseup)/(mouseleave)
  onTouchStart(ev: TouchEvent, item: WordItem, index: number) {
    if (!ev.touches || ev.touches.length === 0) return;
    const touchX = ev.touches[0].clientX;
    item.__startX = touchX - (item.translateX || 0);
    // 关闭其它已打开的行（保留当前行）
    this.getCurrentWords().forEach((w, i) => { if (i !== index) { w.translateX = 0; w.swiped = false; w.swipedLeft = false; }});

    // 启动项级长按计时器并记录 lp 起始坐标
    this.startItemLongPress(item, index, touchX, ev.touches[0].clientY);
  }

  onTouchMove(ev: TouchEvent, item: WordItem, index: number) {
    const startX = item.__startX;
    if (startX == null) return;
    const t = ev.touches && ev.touches[0];
    if (!t) return;
    const dx = t.clientX - startX;
    const min = this.SWIPE_MIN;
    const max = this.SWIPE_MAX;
    const x = Math.min(max, Math.max(min, dx));
    item.translateX = x;

    // 若移动超过阈值则取消项级长按
    if (this.longPressTarget && this.longPressTarget.item === item) {
      const lpStart = (item as any).__lp_startX || 0;
      if (Math.abs(t.clientX - lpStart) > this.LONG_PRESS_MOVE_CANCEL_PX) {
        this.cancelItemLongPress();
      }
    }

    ev.preventDefault();
  }

  onTouchEnd(ev: TouchEvent, item: WordItem, index: number) {
    const finalX = item.translateX || 0;
    if (finalX >= this.SWIPE_OPEN_THRESHOLD) {
      item.translateX = this.SWIPE_MAX;
      item.swiped = true;
      item.swipedLeft = false;
    } else if (finalX <= -this.SWIPE_OPEN_THRESHOLD) {
      item.translateX = this.SWIPE_MIN;
      item.swipedLeft = true;
      item.swiped = false;
    } else {
      item.translateX = 0;
      item.swiped = false;
      item.swipedLeft = false;
    }
    item.__startX = undefined;
    // 触摸结束：取消项级长按（如果仍有）
    this.cancelItemLongPress();
  }

  // 鼠标支持（桌面）：可选绑定到模板
  onMouseDown(ev: MouseEvent, item: WordItem, index: number) {
    if (ev.button !== 0) return;
    item.__startX = ev.clientX - (item.translateX || 0);
    this.startItemLongPress(item, index, ev.clientX, ev.clientY);
  }
  onMouseMove(ev: MouseEvent, item: WordItem, index: number) {
    if (this.longPressTarget && this.longPressTarget.item === item) {
      const lpStart = (item as any).__lp_startX || 0;
      if (Math.abs(ev.clientX - lpStart) > this.LONG_PRESS_MOVE_CANCEL_PX) {
        this.cancelItemLongPress();
      }
    }
  }
  onMouseUp(ev: MouseEvent, item: WordItem, index: number) {
    this.cancelItemLongPress();
  }

  // ---------- 项级长按辅助方法 ----------
  private startItemLongPress(item: WordItem, index: number, startX: number, startY: number) {
    this.cancelItemLongPress();
    (item as any).__lp_startX = startX;
    (item as any).__lp_startY = startY;
    this.longPressTarget = { item, index };
    this.itemLongPressTimer = setTimeout(() => {
      this.itemLongPressTimer = null;
      this.onItemLongPress(item, index);
      // 触发长按后关闭任何已打开的滑动
      item.translateX = 0;
      item.swiped = false;
      item.swipedLeft = false;
    }, this.LONG_PRESS_DURATION);
  }

  private cancelItemLongPress() {
    if (this.itemLongPressTimer) {
      clearTimeout(this.itemLongPressTimer);
      this.itemLongPressTimer = null;
    }
    if (this.longPressTarget && this.longPressTarget.item) {
      try {
        delete (this.longPressTarget.item as any).__lp_startX;
        delete (this.longPressTarget.item as any).__lp_startY;
      } catch (e) {}
    }
    this.longPressTarget = null;
  }

  private onItemLongPress(item: WordItem, index: number) {
    if (this.settings.longPressDictionary) {
      this.openDictionary(item.word);
    }
    if (this.settings.longPressCopy) {
      this.copyWord(item.word);
    }
  }

  private copyWord(word: string) {
    if (!word) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(word).catch(() => this.fallbackCopy(word));
    } else {
      this.fallbackCopy(word);
    }
  }

  private fallbackCopy(word: string) {
    try {
      const input = document.createElement('input');
      input.value = word;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    } catch (e) {}
  }

  private isAreaEnabled(mode: ClickAreaMode, side: 'left' | 'right'): boolean {
    if (mode === 'none') return false;
    if (mode === 'full') return true;
    return mode === side;
  }

  private getDefaultSettings(): StudyWordbookSettings {
    return {
      fontSize: 0,
      clickPronunciationArea: 'full',
      clickProficiencyArea: 'right',
      longPressCopy: true,
      longPressDictionary: true,
      repeatCount: 1,
      intervalSeconds: 0
    };
  }

  private loadSettings() {
    const raw = localStorage.getItem(this.SETTINGS_KEY);
    const defaults = this.getDefaultSettings();
    if (!raw) {
      this.settings = { ...defaults };
      return;
    }
    try {
      const data = JSON.parse(raw) as Partial<StudyWordbookSettings>;
      this.settings = {
        fontSize: typeof data.fontSize === 'number' ? data.fontSize : defaults.fontSize,
        clickPronunciationArea: data.clickPronunciationArea || defaults.clickPronunciationArea,
        clickProficiencyArea: data.clickProficiencyArea || defaults.clickProficiencyArea,
        longPressCopy: typeof data.longPressCopy === 'boolean' ? data.longPressCopy : defaults.longPressCopy,
        longPressDictionary: typeof data.longPressDictionary === 'boolean' ? data.longPressDictionary : defaults.longPressDictionary,
        repeatCount: typeof data.repeatCount === 'number' ? data.repeatCount : defaults.repeatCount,
        intervalSeconds: typeof data.intervalSeconds === 'number' ? data.intervalSeconds : defaults.intervalSeconds
      };
    } catch {
      this.settings = { ...defaults };
    }
  }

  openDictionary(word: string) {
    if (!word) { this.showToast('无效单词'); return; }
    const url = `https://www.wordreference.com/en/translation.asp?spen=${encodeURIComponent(word)}`;
    window.open(url, '_blank');
  }

  // ---- left/right click behaviors (template referenced) ----
  onLeftClick(item: WordItem) {
    if (this.mode === 'dictation') {
      if (this.isAreaEnabled(this.settings.clickPronunciationArea, 'left')) this.speak(item.word);
      return;
    }
    if (this.mode === 'en2zh') {
      if (this.isAreaEnabled(this.settings.clickPronunciationArea, 'left')) this.speak(item.word);
    } else if (this.mode === 'zh2en') {
      item.showLeft = !item.showLeft;
      if (item.showLeft && this.isAreaEnabled(this.settings.clickPronunciationArea, 'left')) this.speak(item.word);
    } else if (this.mode === 'bilingual') {
      if (this.isAreaEnabled(this.settings.clickPronunciationArea, 'left')) this.speak(item.word);
    }

    if (this.isAreaEnabled(this.settings.clickProficiencyArea, 'left')) {
      const max = 10;
      if ((item.proficient || 0) < max) {
        item.proficient = Math.min((item.proficient || 0) + 1, max);
        if (this.activeTab === 'new') this.saveToStorage();
        else if (this.activeTab === 'familiar') this.saveFamiliarToStorage();
        else if (this.activeTab === 'wrong') this.saveWrongToStorage();
      }
    }
  }

  onRightClick(item: WordItem, index: number) {
    if (this.mode === 'dictation') {
      if (this.isAreaEnabled(this.settings.clickPronunciationArea, 'right')) this.speak(item.word);
      return;
    }
    if (this.mode === 'en2zh') {
      item.showRight = !item.showRight;
    } else if (this.mode === 'zh2en') {
      if (this.isAreaEnabled(this.settings.clickPronunciationArea, 'right')) this.speak(item.word);
    } else if (this.mode === 'bilingual') {
      if (this.isAreaEnabled(this.settings.clickPronunciationArea, 'right')) this.speak(item.word);
    }

    this.selectedIndex = index;

    if (this.isAreaEnabled(this.settings.clickProficiencyArea, 'right')) {
      const max = 10;
      if ((item.proficient || 0) < max) {
        item.proficient = Math.min((item.proficient || 0) + 1, max);
        if (this.activeTab === 'new') this.saveToStorage();
        else if (this.activeTab === 'familiar') this.saveFamiliarToStorage();
        else if (this.activeTab === 'wrong') this.saveWrongToStorage();
      }
    }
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

  // ---------- 左滑：编辑 / 删除 ----------
  openEdit(item:any,index:number){

    this.editingItem = item
    this.editingIndex = index

    this.originalMeaning = item.meaning
    this.editingMeaning = item.meaning
  }
  //原释义
  restoreMeaning(){

    this.editingMeaning = this.originalMeaning
    this.editingItem = null
  }
  //确认
  confirmEdit(){

    if(this.editingIndex>=0){
      const current = this.getCurrentWords();
      if (current[this.editingIndex]) {
        current[this.editingIndex].meaning = this.editingMeaning;
      }

      if (this.activeTab === 'new') this.saveToStorage();
      else if (this.activeTab === 'familiar') this.saveFamiliarToStorage();
      else if (this.activeTab === 'wrong') this.saveWrongToStorage();
    }

    this.editingItem = null
  }
  //取消
  cancelEdit(){

    this.editingItem = null
  }

  //删除
  deleteWordbookItem(item: WordItem, index: number) {

    if (this.activeTab === 'new') {

      // 删除生词本
      this.words.splice(index, 1);
      this.saveToStorage();

    } else if (this.activeTab === 'familiar') {

      // 删除熟词本
      this.familiarWords.splice(index, 1);
      this.saveFamiliarToStorage();

    }else if (this.activeTab === 'wrong') {

      // 删除错词本
      this.wrongWords.splice(index, 1);
      this.saveWrongToStorage();
    }

    // 复位滑动状态
    item.translateX = 0;
    item.swipedLeft = false;
  }

  // ---- placeholder helpers for right-side buttons (保持兼容) ----
  addToWordbookPlaceholder(item: WordItem, index: number) {
    this.showToast('功能：加入生词本（占位）');
    // 保持 UI 行为一致：复位
    if (this.words[index]) { this.words[index].translateX = 0; this.words[index].swiped = false; }
  }

  incProficiencyPlaceholder(item: WordItem, index: number) {
    const max = 10;
    item.proficient = Math.min((item.proficient || 0) + 1, max);
    this.saveToStorage();
    this.showToast('熟练度已增加');
    if (this.words[index]) { this.words[index].translateX = 0; this.words[index].swiped = false; }
  }

  decProficiencyPlaceholder(item: WordItem, index: number) {
    item.proficient = Math.max((item.proficient || 0) - 1, 0);
    this.saveToStorage();
    this.showToast('熟练度已降低');
    if (this.words[index]) { this.words[index].translateX = 0; this.words[index].swiped = false; }
  }

  // --------熟词本操作方法--------
    // 将单词从熟词本移回生词本
  moveToNewWords(item: WordItem, index: number) {
    // 从熟词本中删除
    this.familiarWords.splice(index, 1);
    
    // 添加到生词本
    const newItem = { ...item, isfamiliar: false };
    this.words.unshift(newItem);
    
    // 保存两个词本的数据
    this.saveFamiliarToStorage();
    this.saveToStorage();
    
    // 重置滑动状态
    item.translateX = 0;
    item.swiped = false;
    
    this.showToast(`已将 "${item.word}" 移回生词本`);
  }

  // ----------Angular Pointer Events(滑动操作，支持鼠标和触摸)----------
  onPointerDown(event: PointerEvent, item: any, index: number) { 

    this.pointerDown = true;
    this.startX = event.clientX;

    // 防止浏览器滚动
    (event.target as HTMLElement).setPointerCapture(event.pointerId);

    this.onTouchStart(
      { touches: [{ clientX: event.clientX }] } as any,
      item,
      index
    );
  }

  onPointerMove(event: PointerEvent, item: any, index: number) {
    item.swiping = true;

    if (!this.pointerDown) return;

    this.onTouchMove(
      { touches: [{ clientX: event.clientX }] } as any,
      item,
      index
    );
  }

  onPointerUp(event: PointerEvent, item: any, index: number) {

    if (!this.pointerDown) return;

    this.pointerDown = false;

    this.onTouchEnd(
      { changedTouches: [{ clientX: event.clientX }] } as any,
      item,
      index
    );
    item.swiping = false;
  }
}

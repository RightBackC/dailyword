// src/app/pages/study/study.component.ts
import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { PlanService } from '../../services/plan.service';
import { WordService } from '../../services/word.service';
import { LearningProfileService } from '../../services/learning-profile.service';
import { CoinService } from '../../services/coin.service';
import { EventService } from '../../services/event.service';
import { WordItem } from '../../models/word.model';
import { PunchService } from '../../services/punch.service';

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
  selector: 'app-study',
  templateUrl: './study.component.html',
})
export class StudyComponent implements OnInit, OnDestroy {
  mode: Mode = (localStorage.getItem('study_mode') as Mode) || 'en2zh';
  listName = 'List1';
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
  words: WordItem[] = [];
  originWords: WordItem[] = [];
  playing = false;
  playIndex = 0;
  synth = (window as any).speechSynthesis;
  sortMenuOpen = false;  //排序方式列表展开与否
  pointerDown = false; // 是否正在进行 pointer 操作


  // item-level long-press
  private LONG_PRESS_DURATION = 700; // ms
  private LONG_PRESS_MOVE_CANCEL_PX = 10; // px
  private itemLongPressTimer: any = null;
  private longPressTarget: { item?: WordItem; index?: number } | null = null;
  longPressTimer: any = null;

  // UI state
  showPunchBar: boolean = false;
  toastMsg = '';
  toastTimer: any = null;
  dropdownOpen = false;
  optionsOpen = false;
  startX = 0;
  currentIndex = -1;
  selectedIndex: number | null = null;
  proficiencyStorageKey = '';
  showSortOptions = false;
  sortMode: 'origin' | 'random' | 'alpha' | 'proficiency' = 'origin';

  //单词编辑
  editingItem:any = null
  editingIndex:number = -1
  editingMeaning:string = ""
  originalMeaning:string = ""


  // swipe params
  private ACTIONS_WIDTH = 180;
  private ACTION_SINGLE_WIDTH = 60;
  private SWIPE_OPEN_THRESHOLD = 40;
  private SWIPE_MAX = 180;
  private SWIPE_MIN = -120;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private planService: PlanService,
    private wordService: WordService,
    private learningProfileService: LearningProfileService,
    private coinService: CoinService,
    private eventService: EventService,
    private punchService: PunchService,
    private cdr: ChangeDetectorRef
  ) {}

  /* ---------------- 辅助：计算 day 和 打卡可见性 ---------------- */
  private resolveDayFromRouteOrPlan(): number {
    const dayFromRoute = Number(this.route.snapshot.queryParams['day']);
    if (dayFromRoute && !isNaN(dayFromRoute) && dayFromRoute > 0) {
      return dayFromRoute;
    }
    try {
      const plan = this.planService.plan$.value;
      if (Array.isArray(plan)) {
        for (let i = 0; i < plan.length; i++) {
          const dayData = plan[i];
          if (dayData && Array.isArray(dayData.tasks)) {
            const foundUnDone = dayData.tasks.some((cell: any) => cell.name === this.listName && !cell.done);
            if (foundUnDone) return i + 1;
          }
        }
        for (let i = 0; i < plan.length; i++) {
          const dayData = plan[i];
          if (dayData && Array.isArray(dayData.tasks)) {
            const found = dayData.tasks.some((cell: any) => cell.name === this.listName);
            if (found) return i + 1;
          }
        }
      }
    } catch (e) { /* ignore */ }
    return 1;
  }

  private updatePunchBarVisibility() {
    const day = this.resolveDayFromRouteOrPlan();
    if (!this.listName) { this.showPunchBar = true; return; }
    try {
      const plan = this.planService.plan$.value;
      const dayData = plan && plan[day - 1];
      if (!dayData || !Array.isArray(dayData.tasks)) { this.showPunchBar = true; return; }
      const isDone = dayData.tasks.some((cell: any) => cell.name === this.listName && cell.done);
      this.showPunchBar = !isDone;
    } catch (e) {
      this.showPunchBar = true;
    }
  }

  ngOnInit(): void {
    this.loadSettings();

    const profile = this.learningProfileService.getProfile();
    if (!profile.initialized || !profile.dictionaryId) {
      this.words = [];
      this.originWords = [];
      this.showToast('请先选择词典与每日背词量');
      return;
    }

    this.route.queryParams.subscribe(params => {
      const listFromRoute = params['list'];
      if (listFromRoute) {
        this.loadList(listFromRoute);
      } else {
        const last = localStorage.getItem('last_studied_list');
        if (last) this.loadList(last);
        else this.loadList(this.listName);
      }
    });

    if (this.planService && (this.planService as any).plan$ && typeof (this.planService as any).plan$.subscribe === 'function') {
      (this.planService as any).plan$.subscribe(() => {
        try { this.updatePunchBarVisibility(); this.cdr.detectChanges(); } catch (e) {}
      });
    }
  }

  loadList(listName: string) {
    this.listName = listName;
    localStorage.setItem('last_studied_list', listName);
    this.proficiencyStorageKey = 'study_proficiency_' + this.listName;

    this.wordService.getWords(listName).subscribe(words => {
      const processedWords = words.map(w => ({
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
    // 保存原始顺序（只做一次）
    this.originWords = [...processedWords];
    // 当前展示用的 words（会被排序）
    this.words = [...processedWords];
      this.applyModeDefaults();
      this.wordService.getProficiencies(listName).subscribe(res => {
        if (res.success && res.data) {
          this.words.forEach((w, i) => { w.proficient = res.data![i] || 0; });
        }
      });
      this.updatePunchBarVisibility();
    });
  }

  ngOnDestroy(): void {
    this.stopPlaying();
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.cancelItemLongPress();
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

  getWordFontClass(): string {
    const step = Math.max(-2, Math.min(4, this.settings.fontSize || 0));
    const map: Record<number, string> = {
      [-2]: 'text-base',
      [-1]: 'text-[17px]',
      [0]: 'text-lg',
      [1]: 'text-[19px]',
      [2]: 'text-xl',
      [3]: 'text-[22px]',
      [4]: 'text-2xl'
    };
    return map[step] || 'text-lg';
  }

  applyModeDefaults() {
    this.words.forEach(w => {
      w.showLeft = false; w.showRight = false;
      w.swiped = false; (w as any).swipedLeft = false;
      if (this.mode === 'bilingual') { w.showLeft = true; w.showRight = true; }
      else if (this.mode === 'en2zh') { w.showLeft = true; w.showRight = false; }
      else if (this.mode === 'zh2en') { w.showLeft = false; w.showRight = true; }
      else if (this.mode === 'dictation') { w.showLeft = false; w.showRight = false; }
    });
    localStorage.setItem('study_mode', this.mode);
  }

  openPlan() { this.router.navigate(['/plan']); }
  togglePlay() { if (this.playing) this.stopPlaying(); else this.startPlaying(0); }
  startPlaying(startIndex: number) { this.stopPlaying(); this.playing = true; this.playIndex = startIndex; this.playNext(); }
  playNext() {
    if (!this.playing) return;
    if (this.playIndex >= this.words.length) { this.stopPlaying(); return; }
    const w = this.words[this.playIndex];
    const repeat = Math.max(1, this.settings.repeatCount || 1);
    this.speakWordByRepeat(w.word, repeat, () => {
      this.playIndex++;
      const delay = Math.max(0, this.settings.intervalSeconds || 0) * 1000;
      setTimeout(() => this.playNext(), delay);
    });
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
  stopPlaying() { this.playing = false; this.playIndex = 0; try { if (this.synth) this.synth.cancel(); } catch (e) {} }
  speak(text: string, onend?: () => void) {
    if (!('speechSynthesis' in window)) { if (onend) setTimeout(onend, 300); return; }
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US'; utter.rate = 0.9;
    utter.onend = () => { if (onend) onend(); };
    utter.onerror = () => { if (onend) onend(); };
    this.synth.speak(utter);
  }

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
        this.wordService.saveProficiencies(this.listName, this.words.map(w => w.proficient || 0)).subscribe();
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
        this.wordService.saveProficiencies(this.listName, this.words.map(w => w.proficient || 0)).subscribe();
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

  setMode(m: Mode) { this.mode = m; this.applyModeDefaults(); this.dropdownOpen = false; this.optionsOpen = false; }

  // ---------- 长按打卡（底部打卡栏） ----------
  startLongPress() {
    if (this.longPressTimer) clearTimeout(this.longPressTimer);
    this.longPressTimer = setTimeout(() => { this.finishPunch(); }, 800);
  }
  cancelLongPress() { if (this.longPressTimer) { clearTimeout(this.longPressTimer); this.longPressTimer = null; } }

  finishPunch() {
    const day = this.resolveDayFromRouteOrPlan();
    console.log('[Study] finishPunch 开始, day:', day, 'listName:', this.listName);
    if (!day) { this.showToast('无法获取当前学习进度（day）'); return; }
    if (typeof this.planService.canPunchForDay === 'function') {
      try { if (!this.planService.canPunchForDay(day)) { this.showToast('前一列任务未完成，无法打卡'); return; } }
      catch (e) { console.warn('[Study] canPunchForDay 出错', e); }
    }

    let ok = false;
    try {
      if (typeof this.planService.markListDoneForDay === 'function') {
        ok = this.planService.markListDoneForDay(this.listName, day);
        console.log('[Study] markListDoneForDay 结果:', ok);
      } else {
        const plan = this.planService.plan$.value;
        const dayData = plan && plan[day - 1];
        if (dayData && Array.isArray(dayData.tasks)) {
          const task = dayData.tasks.find((cell: any) => cell.name === this.listName);
          if (task) { task.done = true; if (this.planService.plan$ && typeof this.planService.plan$.next === 'function') this.planService.plan$.next(plan); ok = true; }
        }
      }
    } catch (e) { console.error('[Study] finishPunch 修改 plan 出错', e); ok = false; }

    if (ok) {
      const plan = this.planService.plan$.value;
      console.log('[Study] markListDoneForDay 成功，当前 day tasks:', plan[day-1].tasks.map(t => ({ name: t.name, done: t.done })));
      let allDayTasksDone = false;
      if (plan && Array.isArray(plan) && plan[day - 1]) {
        const dayData = plan[day - 1];
        console.log('[Study] dayData 完整:', JSON.stringify(dayData));
        if (dayData && Array.isArray(dayData.tasks)) {
          const hasTask = dayData.tasks.some(cell => !!cell.name);
          allDayTasksDone = hasTask && dayData.tasks.every(cell => !cell.name || !!cell.done);
          console.log('[Study] hasTask:', hasTask, 'allDayTasksDone:', allDayTasksDone);
          console.log('[Study] 每个任务状态:', dayData.tasks.map(t => ({ name: t.name, done: t.done, isEmpty: !t.name })));
          if (allDayTasksDone) {
            console.log('[Study] ✅ 当天所有任务完成，执行打卡并发放奖励...');
            // 使用 PunchService 打卡，会记录日期并自动发放硬币奖励
            const todayISO = new Date().toISOString().split('T')[0];
            const punchResult = this.punchService.punch(todayISO);
            if (punchResult) {
              console.log(`打卡完成获得硬币奖励: +${punchResult.coins} (连续${punchResult.streak}天)`);
            }
          } else {
            console.log('[Study] ❌ 当天任务未全部完成，不发放奖励');
          }
        }
      }

      if (allDayTasksDone) {
        this.showToast('今天的任务已经全部完成了！');
      } else {
        this.showToast('打卡成功');
      }

      this.eventService.punchCompleted$.next();

      try { const plan = (this.planService.plan$ && this.planService.plan$.value) ? this.planService.plan$.value : null;
        if (plan && Array.isArray(plan)) {
          const dayData = plan[day - 1];
          if (dayData && Array.isArray(dayData.tasks)) {
            const task = dayData.tasks.find((cell: any) => cell.name === this.listName);
            if (task) task.done = true;
            if (this.planService.plan$ && typeof this.planService.plan$.next === 'function') this.planService.plan$.next(plan);
          }
        }
      } catch (e) { console.warn('[Study] finishPunch: 同步 plan$ 失败', e); }

      try { this.updatePunchBarVisibility(); this.cdr.detectChanges(); } catch (e) {}
    } else {
      this.showToast('打卡失败，请检查学习进度');
    }
  }

  showToast(msg: string) {
    this.toastMsg = msg;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { this.toastMsg = ''; }, 1400);
  }

  clearProficiency() { this.words.forEach(w => w.proficient = 0); this.wordService.saveProficiencies(this.listName, this.words.map(w => w.proficient || 0)).subscribe(); this.showToast('不熟练度已清空'); }
  sortAlpha() { this.words.sort((a,b) => a.word.localeCompare(b.word)); }
  openPlanTable() { this.router.navigate(['/plan']); }
  openpractice() {
    if (!this.words || this.words.length < 5) {
      window.alert('单词数量小于5，无法打开“练一练”');
      return;
    }

    this.router.navigate(['/practice'], {
      state: {
        words: this.words,
        source: 'study',
        listName: this.listName
      }
    });
  }
  openexport() {
    this.router.navigate(['/pdf-export'], {
      state: {
        words: this.words,
        listName: this.listName
      }
    });
    this.closeAllMenus();
  }

  dictionarytoast() { this.showToast('长按单词则可进入词典！'); }
  opensearch() {
    // 通过 state 传递当前 words 数组和 listName，确保序号与当前页面一致
    this.router.navigate(['/search'], {
      state: {
        words: this.words,
        listName: this.listName
      }
    });
  }
  opensetting() {
    this.closeAllMenus();
    this.router.navigate(['/study-wordbook-settings'], { queryParams: { from: 'study' } });
  }
  toggleSortMenu() {this.sortMenuOpen = !this.sortMenuOpen;}
  closeAllMenus() { this.dropdownOpen = false; this.optionsOpen = false;this.sortMenuOpen = false; }
  toggleDropdown() { this.dropdownOpen = !this.dropdownOpen; if (this.dropdownOpen) this.optionsOpen = false; }
  toggleOptions() { this.optionsOpen = !this.optionsOpen; if (this.optionsOpen) this.dropdownOpen = false; }

  // ---------- touch/mouse + 长按处理（支持左右滑、回划、长按）(单词左右滑动已使用Angular Pointer Events取代) ----------
  onTouchStart(ev: TouchEvent, item: WordItem, index: number) {
    if (!ev.touches || ev.touches.length === 0) return;
    const touch = ev.touches[0];
    (item as any).__startX = touch.clientX - (item.translateX || 0);
    this.currentIndex = index;
    this.words.forEach((w, i) => { if (i !== index) { w.translateX = 0; w.swiped = false; (w as any).swipedLeft = false; }});
    this.startItemLongPress(item, index, touch.clientX, touch.clientY);
  }

  onTouchMove(ev: TouchEvent, item: WordItem, index: number) {
    if (this.currentIndex !== index) return;
    const t = ev.touches && ev.touches[0];
    if (!t || (item as any).__startX == null) return;
    const dx = t.clientX - (item as any).__startX;
    const min = this.SWIPE_MIN;
    const max = this.SWIPE_MAX;
    const x = Math.min(max, Math.max(min, dx));
    item.translateX = x;

    if (this.longPressTarget && this.longPressTarget.item === item) {
      const lpStartX = (item as any).__lp_startX || 0;
      const lpStartY = (item as any).__lp_startY || 0;
      const moved = Math.hypot(t.clientX - lpStartX, t.clientY - lpStartY);
      if (moved > this.LONG_PRESS_MOVE_CANCEL_PX) this.cancelItemLongPress();
    }
    if (Math.abs(dx) > 6) ev.preventDefault();
  }

  onTouchEnd(ev: TouchEvent, item: WordItem, index: number) {
    if (this.currentIndex !== index) {
      if (item) (item as any).__startX = undefined;
      this.cancelItemLongPress();
      return;
    }
    const finalX = item.translateX || 0;
    if (finalX >= this.SWIPE_OPEN_THRESHOLD) {
      item.translateX = this.SWIPE_MAX;
      item.swiped = true;
      (item as any).swipedLeft = false;
    } else if (finalX <= -this.SWIPE_OPEN_THRESHOLD) {
      item.translateX = this.SWIPE_MIN;
      (item as any).swipedLeft = true;
      item.swiped = false;
    } else {
      item.translateX = 0;
      item.swiped = false;
      (item as any).swipedLeft = false;
    }
    (item as any).__startX = undefined;
    this.currentIndex = -1;
    this.cancelItemLongPress();
  }

  // 鼠标支持
  onMouseDown(ev: MouseEvent, item: WordItem, index: number) {
    if (ev.button !== 0) return;
    (item as any).__startX = ev.clientX - (item.translateX || 0);
    this.currentIndex = index;
    this.words.forEach((w, i) => { if (i !== index) { w.translateX = 0; w.swiped = false; (w as any).swipedLeft = false; }});
    this.startItemLongPress(item, index, ev.clientX, ev.clientY);
  }
  onMouseMove(ev: MouseEvent, item: WordItem, index: number) {
    if (this.currentIndex !== index || (item as any).__startX == null) return;
    const dx = ev.clientX - (item as any).__startX;
    const min = this.SWIPE_MIN;
    const max = this.SWIPE_MAX;
    const x = Math.min(max, Math.max(min, dx));
    item.translateX = x;
    if (this.longPressTarget && this.longPressTarget.item === item) {
      const lpStartX = (item as any).__lp_startX || 0;
      const lpStartY = (item as any).__lp_startY || 0;
      const moved = Math.hypot(ev.clientX - lpStartX, ev.clientY - lpStartY);
      if (moved > this.LONG_PRESS_MOVE_CANCEL_PX) this.cancelItemLongPress();
    }
  }
  onMouseUp(ev: MouseEvent, item: WordItem, index: number) {
    if (this.currentIndex !== index) { this.cancelItemLongPress(); return; }
    const finalX = item.translateX || 0;
    if (finalX >= this.SWIPE_OPEN_THRESHOLD) {
      item.translateX = this.SWIPE_MAX; item.swiped = true; (item as any).swipedLeft = false;
    } else if (finalX <= -this.SWIPE_OPEN_THRESHOLD) {
      item.translateX = this.SWIPE_MIN; (item as any).swipedLeft = true; item.swiped = false;
    } else {
      item.translateX = 0; item.swiped = false; (item as any).swipedLeft = false;
    }
    (item as any).__startX = undefined;
    this.currentIndex = -1;
    this.cancelItemLongPress();
  }

  // ---------- 项级长按 ----------
  private startItemLongPress(item: WordItem, index: number, startX: number, startY: number) {
    this.cancelItemLongPress();
    (item as any).__lp_startX = startX;
    (item as any).__lp_startY = startY;
    this.longPressTarget = { item, index };
    this.itemLongPressTimer = setTimeout(() => {
      this.itemLongPressTimer = null;
      this.onItemLongPress(item, index);
      item.translateX = 0; item.swiped = false; (item as any).swipedLeft = false;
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

  openDictionary(word: string) {
    if (!word) { this.showToast('无效单词'); return; }
    // 先尝试路由到 /dictionary，若失败则在新标签打开外部词典
    this.router.navigate(['/dictionary'], { queryParams: { q: word } }).then(ok => {
      if (!ok) {
        window.open(`https://www.wordreference.com/definition/${encodeURIComponent(word)}`, '_blank');
      }
    }).catch(() => {
      window.open(`https://www.wordreference.com/definition/${encodeURIComponent(word)}`, '_blank');
    });
  }

  // ---------- 右滑露出按钮（加入生词本/增减不熟练度） ----------
  addToWordbook(item: WordItem, index: number) {
    const newStarredStatus = !item.isStarred;
    this.addToWordbook_internal(item, index, newStarredStatus);
    this.words[index].translateX = 0;
    this.words[index].swiped = false;
  }

  addToWordbook_internal(item: WordItem, index: number, shouldBeStarred: boolean) {
    const key = 'wordbook_local';
    const raw = localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];

    const existingIndex = arr.findIndex((x: any) => x.id === item.id);

    if (shouldBeStarred) {
      // 加入生词本
      arr.push({ id: item.id, word: item.word, phonetic: item.phonetic, meaning: item.meaning });
      localStorage.setItem(key, JSON.stringify(arr));
      this.words[index].isStarred = true;
      this.showToast('已加入生词本');
    } else {
      // 从生词本移除
      arr.splice(existingIndex, 1);
      localStorage.setItem(key, JSON.stringify(arr));
      this.words[index].isStarred = false;
      this.showToast('已从生词本移除');
    }
  }

  incProficiency(item: WordItem, index: number) {
    const max = 10;
    item.proficient = Math.min((item.proficient || 0) + 1, max);
    this.wordService.saveProficiencies(this.listName, this.words.map(w => w.proficient || 0)).subscribe();
    this.words[index].translateX = 0;
    this.words[index].swiped = false;
  }

  decProficiency(item: WordItem, index: number) {
    item.proficient = Math.max((item.proficient || 0) - 1, 0);
    this.wordService.saveProficiencies(this.listName, this.words.map(w => w.proficient || 0)).subscribe();
    this.words[index].translateX = 0;
    this.words[index].swiped = false;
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

      this.words[this.editingIndex].meaning = this.editingMeaning

    }

    this.editingItem = null
  }
  //取消
  cancelEdit(){

    this.editingItem = null
  }

  //删除（从当前列表删除并加入熟词本）
  addToFamiliar(item: any, index: number) {
    // 从当前列表中删除
    this.words.splice(index, 1);
    
    // 更新状态并添加到熟词本
    this.addToFamiliar_internal(item, true);
  }

  addToFamiliar_internal(item: any, shouldBeFamiliar: boolean) {
    const key = 'familiar_words';
    const raw = localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    
    // 添加到熟词本
    arr.push({ 
      id: item.id, 
      word: item.word, 
      phonetic: item.phonetic, 
      meaning: item.meaning,
      isfamiliar: true 
    });
    localStorage.setItem(key, JSON.stringify(arr));
    
    this.showToast('已加入熟词本');
  }

  //----------单词排序----------
  applySort(mode: 'origin' | 'random' | 'alpha' | 'proficiency') {
    this.sortMode = mode;

    switch (mode) {
      case 'origin':
        this.words = [...this.originWords];
        break;

      case 'random':
        this.words = [...this.words].sort(() => Math.random() - 0.5);
        break;

      case 'alpha':
        this.words = [...this.words].sort((a, b) =>
          a.word.localeCompare(b.word)
        );
        break;

      case 'proficiency':
        this.words = [...this.words].sort(
          (a, b) => (a.proficient ?? 0) - (b.proficient ?? 0)
        );
        break;
    }

    // 点击后自动收起
    this.showSortOptions = false;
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
  }


}

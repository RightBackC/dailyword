import { Location } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { PlanService } from '../../services/plan.service';
import { WordService } from '../../services/word.service';
import { HomeService } from '../../services/home.service';
import { LearningProfileService } from '../../services/learning-profile.service';
import { SavedPlansService } from '../../services/saved-plans.service';

const PICKER_STEP = 5;
const PICKER_ROW_PX = 48;

@Component({
  selector: 'app-plan-adjust',
  templateUrl: './plan-adjust.component.html',
  styleUrls: ['./plan-adjust.component.css']
})
export class PlanAdjustComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('pickerList') pickerList?: ElementRef<HTMLElement>;

  readonly minDailyWords = 5;
  readonly maxDailyWords = 500;

  pickerNumbers: number[] = [];
  dailyWords = 50;
  isEditingDailyWords = false;
  dailyWordsInput = '';

  reviewMethod = '';
  wordbookName = '';

  totalWords = 0;
  totalDays = 0;
  expectedDate = '';

  fromVocab = false;
  fromHomeplan = false;
  isCurrentPlan = false;
  selectedDictionaryId = '';

  private navSub?: Subscription;
  private scrollEndTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private location: Location,
    private route: ActivatedRoute,
    private router: Router,
    public planService: PlanService,
    private wordService: WordService,
    private homeService: HomeService,
    private learningProfileService: LearningProfileService,
    private savedPlansService: SavedPlansService
  ) {
    this.buildPickerNumbers();
  }

  get pageTitle(): string {
    return this.fromVocab || this.fromHomeplan ? '计划详情' : '调整计划';
  }

  private buildPickerNumbers(): void {
    const arr: number[] = [];
    for (let n = this.minDailyWords; n <= this.maxDailyWords; n += PICKER_STEP) {
      arr.push(n);
    }
    if (arr[arr.length - 1] !== this.maxDailyWords) {
      arr.push(this.maxDailyWords);
    }
    this.pickerNumbers = arr;
  }

  ngOnInit(): void {
    this.dailyWords = this.planService.dailyWords$.value;
    this.dailyWordsInput = String(this.dailyWords);
    this.refreshReviewLabel();

    this.navSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => {
        if (this.router.url.split('?')[0].includes('plan-adjust')) {
          this.refreshReviewLabel();
          this.planService.syncIntervalsFromProfile();
          this.calculateSummary();
          if (this.fromHomeplan && this.selectedDictionaryId) {
            this.isCurrentPlan = this.savedPlansService.isCurrentDictionary(this.selectedDictionaryId);
          }
        }
      });

    this.route.queryParams.subscribe(params => {
      const from = params['from'];
      const dictionaryId = params['dictionaryId'];
      const totalWordsParam = params['totalWords'];

      this.fromHomeplan = false;
      this.isCurrentPlan = false;

      if (from === 'vocab' && dictionaryId) {
        this.fromVocab = true;
        this.selectedDictionaryId = dictionaryId;
        if (totalWordsParam) {
          this.totalWords = Number(totalWordsParam);
          this.calculateSummary();
        }
        if (params['vocabName']) {
          this.wordbookName = params['vocabName'];
        }
        setTimeout(() => this.scrollPickerToDailyWords(false), 0);
      } else if (from === 'homeplan' && dictionaryId) {
        this.fromVocab = false;
        this.fromHomeplan = true;
        this.selectedDictionaryId = dictionaryId;
        this.wordbookName = params['planName'] || '';

        const saved = this.savedPlansService.getPlanByDictionaryId(dictionaryId);
        if (saved) {
          this.dailyWords = saved.dailyWords;
          this.dailyWordsInput = String(saved.dailyWords);
          this.totalWords = saved.totalWords;
          if (!this.wordbookName) {
            this.wordbookName = saved.name;
          }
        } else {
          this.dailyWords = this.planService.dailyWords$.value;
          this.dailyWordsInput = String(this.dailyWords);
        }

        this.isCurrentPlan = this.savedPlansService.isCurrentDictionary(dictionaryId);

        this.wordService.getTotalWordsCountForDictionary(dictionaryId).subscribe(count => {
          this.totalWords = count;
          this.calculateSummary();
        });

        setTimeout(() => this.scrollPickerToDailyWords(false), 0);
      } else {
        this.fromVocab = false;
        const profile = this.learningProfileService.getProfile();
        this.selectedDictionaryId = profile.dictionaryId || '';

        this.wordService.getTotalWordsCount().subscribe(count => {
          this.totalWords = count;
          this.calculateSummary();
        });
        this.homeService.getHomeData().subscribe(data => {
          this.wordbookName = data.planName || this.wordbookName;
        });
        setTimeout(() => this.scrollPickerToDailyWords(false), 0);
      }
      this.refreshReviewLabel();
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.scrollPickerToDailyWords(false), 0);
  }

  ngOnDestroy(): void {
    this.navSub?.unsubscribe();
    if (this.scrollEndTimer) {
      clearTimeout(this.scrollEndTimer);
    }
  }

  private refreshReviewLabel(): void {
    this.reviewMethod = this.planService.getReviewDisplayLabel();
  }

  private snapToPickerStep(n: number): number {
    const rounded = Math.round(n / PICKER_STEP) * PICKER_STEP;
    return Math.max(this.minDailyWords, Math.min(this.maxDailyWords, rounded || this.minDailyWords));
  }

  isPickerRowActive(n: number): boolean {
    return n === this.dailyWords;
  }

  pickerIndexForDailyWords(): number {
    const idx = this.pickerNumbers.indexOf(this.dailyWords);
    if (idx >= 0) return idx;
    let best = 0;
    let bestDiff = Infinity;
    this.pickerNumbers.forEach((n, i) => {
      const d = Math.abs(n - this.dailyWords);
      if (d < bestDiff) {
        bestDiff = d;
        best = i;
      }
    });
    return best;
  }

  onPickerScroll(): void {
    if (this.scrollEndTimer) {
      clearTimeout(this.scrollEndTimer);
    }
    this.scrollEndTimer = setTimeout(() => {
      const el = this.pickerList?.nativeElement;
      if (!el) return;
      const idx = Math.round(el.scrollTop / PICKER_ROW_PX);
      const clamped = Math.max(0, Math.min(this.pickerNumbers.length - 1, idx));
      const n = this.pickerNumbers[clamped];
      if (n !== this.dailyWords) {
        this.dailyWords = n;
        this.dailyWordsInput = String(n);
        this.calculateSummary();
      }
      const target = clamped * PICKER_ROW_PX;
      if (Math.abs(el.scrollTop - target) > 2) {
        el.scrollTo({ top: target, behavior: 'smooth' });
      }
    }, 120);
  }

  selectPickerValue(n: number): void {
    this.dailyWords = n;
    this.dailyWordsInput = String(n);
    this.calculateSummary();
    this.scrollPickerToDailyWords(true);
  }

  private scrollPickerToDailyWords(smooth: boolean): void {
    const el = this.pickerList?.nativeElement;
    if (!el) return;
    const idx = this.pickerIndexForDailyWords();
    const top = idx * PICKER_ROW_PX;
    if (smooth) {
      el.scrollTo({ top, behavior: 'smooth' });
    } else {
      el.scrollTop = top;
    }
  }

  onSliderChange(value: number | string): void {
    const num = Number(value);
    this.applyDailyWords(num);
  }

  startEditDailyWords(): void {
    this.isEditingDailyWords = true;
    this.dailyWordsInput = String(this.dailyWords);
  }

  onDailyWordsInputChange(value: string): void {
    this.dailyWordsInput = value;
  }

  submitDailyWordsInput(): void {
    let num = Number(this.dailyWordsInput);
    if (!Number.isFinite(num)) {
      num = this.dailyWords;
    }
    num = Math.max(this.minDailyWords, Math.min(this.maxDailyWords, Math.round(num)));
    num = this.snapToPickerStep(num);
    this.dailyWords = num;
    this.dailyWordsInput = String(num);
    this.isEditingDailyWords = false;
    this.calculateSummary();
    this.scrollPickerToDailyWords(true);
  }

  cancelDailyWordsInput(): void {
    this.isEditingDailyWords = false;
    this.dailyWordsInput = String(this.dailyWords);
  }

  openReviewMethod(): void {
    this.router.navigate(['/plan-review-cycle']);
  }

  openWordbookName(): void {
    this.router.navigate(['/home/vocab-list']);
  }

  openWordCount(): void {
    window.alert('单词量为此计划需要学习单词总量。');
  }

  openDayCount(): void {
    window.alert('总天数是根据单词量，每日新词，复习周期自动计算出来，是背完此计划所需要的天数。');
  }

  openPredictedDate(): void {
    window.alert('从今天开始背单词，每天都完成打卡，预计完成此计划的日期。');
  }

  openPlanTable(): void {
    this.router.navigate(['/plan']);
  }

  openWordList(): void {
    this.router.navigate(['/wordbook']);
  }

  setAsCurrentPlan(): void {
    const dictionaryId = this.selectedDictionaryId;
    if (!dictionaryId) return;
    this.savedPlansService.updatePlanMeta(dictionaryId, {
      dailyWords: this.dailyWords,
      totalWords: this.totalWords,
      name: this.wordbookName
    });
    this.savedPlansService.setAsCurrent(dictionaryId, this.dailyWords);
    this.isCurrentPlan = true;
    this.refreshReviewLabel();
  }

  createPlan(): void {
    const dictionaryId = this.selectedDictionaryId || this.learningProfileService.getDictionaryId() || '';
    if (!dictionaryId) {
      window.alert('请先选择词库');
      return;
    }
    this.learningProfileService.saveProfile({
      dictionaryId,
      dailyWords: this.dailyWords,
      initialized: true
    });
    this.savedPlansService.upsertPlan({
      dictionaryId,
      name: this.wordbookName,
      dailyWords: this.dailyWords,
      totalWords: this.totalWords
    });
    this.planService.adjustPlanByDailyWords(this.dailyWords);
    this.router.navigate(['/study']);
  }

  private applyDailyWords(value: number): void {
    if (!Number.isFinite(value)) return;
    const rounded = Math.round(value);
    const clamped = Math.max(this.minDailyWords, Math.min(this.maxDailyWords, rounded));
    this.dailyWords = this.snapToPickerStep(clamped);
    this.dailyWordsInput = String(this.dailyWords);
    this.calculateSummary();
    this.scrollPickerToDailyWords(true);
  }

  confirm(): void {
    const dictionaryId = this.selectedDictionaryId || this.learningProfileService.getDictionaryId() || '';

    if (this.fromHomeplan) {
      if (dictionaryId) {
        this.savedPlansService.upsertPlan({
          dictionaryId,
          name: this.wordbookName,
          dailyWords: this.dailyWords,
          totalWords: this.totalWords
        });
        if (this.isCurrentPlan) {
          this.learningProfileService.saveProfile({
            dictionaryId,
            dailyWords: this.dailyWords,
            initialized: true
          });
          this.planService.adjustPlanByDailyWords(this.dailyWords);
        }
      }
      this.router.navigate(['/study']);
      return;
    }

    if (dictionaryId) {
      this.learningProfileService.saveProfile({
        dictionaryId,
        dailyWords: this.dailyWords,
        initialized: true
      });
      this.savedPlansService.upsertPlan({
        dictionaryId,
        name: this.wordbookName,
        dailyWords: this.dailyWords,
        totalWords: this.totalWords
      });
    }
    this.planService.adjustPlanByDailyWords(this.dailyWords);
    this.router.navigate(['/study']);
  }

  cancel(): void {
    this.location.back();
  }

  goBack(): void {
    this.location.back();
  }

  private calculateSummary(): void {
    this.planService.syncIntervalsFromProfile();
    const iv = this.planService.intervals;
    const startDate = this.planService.startDate$.value || new Date().toISOString().slice(0, 10);
    const baseDate = new Date(`${startDate}T00:00:00`);

    const learningDays = this.totalWords > 0 ? Math.ceil(this.totalWords / this.dailyWords) : 0;
    const reviewTailDays = iv.length ? Math.max(...iv) : 0;

    this.totalDays = learningDays + reviewTailDays;

    const finishDate = new Date(baseDate);
    finishDate.setDate(baseDate.getDate() + Math.max(this.totalDays - 1, 0));
    this.expectedDate = `${finishDate.getFullYear()}-${String(finishDate.getMonth() + 1).padStart(2, '0')}-${String(finishDate.getDate()).padStart(2, '0')}`;
  }
}

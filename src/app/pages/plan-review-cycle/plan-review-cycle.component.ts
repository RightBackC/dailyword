import { Location } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild
} from '@angular/core';
import {
  EBINGHAUS_INTERVALS,
  REVIEW_CYCLE_PRESETS,
  ReviewCyclePresetRow,
  formatAfterMemoryReviewSentence,
  intervalsEqual,
  isEbbinghausIntervalSet
} from '../../constants/review-cycle';
import { LearningProfileService } from '../../services/learning-profile.service';
import { PlanService } from '../../services/plan.service';

const PICKER_ITEM_PX = 48;

@Component({
  selector: 'app-plan-review-cycle',
  templateUrl: './plan-review-cycle.component.html',
  styleUrls: ['./plan-review-cycle.component.css']
})
export class PlanReviewCycleComponent implements AfterViewInit, OnDestroy {
  @ViewChild('pickerList') pickerList?: ElementRef<HTMLElement>;

  readonly presets = REVIEW_CYCLE_PRESETS;
  readonly dayNumbers = Array.from({ length: 30 }, (_, i) => i + 1);
  readonly ebbinghausFootnote = '艾宾浩斯记忆法：适用于记忆力普通的人';

  selectedPresetIndex = 2;
  customDays = new Set<number>([...EBINGHAUS_INTERVALS]);

  private scrollEndTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private location: Location,
    private planService: PlanService,
    private learningProfileService: LearningProfileService
  ) {}

  get displayIntervals(): number[] {
    const row = this.presets[this.selectedPresetIndex];
    if (row.intervals) {
      return [...row.intervals];
    }
    return [...this.customDays].sort((a, b) => a - b);
  }

  get sentenceLine1(): string {
    return formatAfterMemoryReviewSentence(this.displayIntervals);
  }

  get showEbbinghausNote(): boolean {
    return isEbbinghausIntervalSet(this.displayIntervals);
  }

  ngAfterViewInit(): void {
    const profile = this.learningProfileService.getProfile();
    const saved =
      profile.reviewIntervals?.length ? profile.reviewIntervals : [...EBINGHAUS_INTERVALS];

    let found = -1;
    for (let i = 0; i < this.presets.length - 1; i++) {
      const pr = this.presets[i].intervals;
      if (pr && intervalsEqual(pr, saved)) {
        found = i;
        break;
      }
    }

    if (found >= 0) {
      this.selectedPresetIndex = found;
      this.customDays = new Set(saved);
    } else {
      this.selectedPresetIndex = this.presets.length - 1;
      this.customDays = new Set(saved);
    }

    setTimeout(() => this.scrollPickerToIndex(this.selectedPresetIndex, false), 0);
  }

  ngOnDestroy(): void {
    if (this.scrollEndTimer) {
      clearTimeout(this.scrollEndTimer);
    }
  }

  goBack(): void {
    this.location.back();
  }

  confirm(): void {
    const iv = this.displayIntervals;
    if (!iv.length) return;
    this.planService.setReviewIntervals(iv);
    this.location.back();
  }

  selectPreset(index: number, scroll = true): void {
    this.selectedPresetIndex = index;
    const row: ReviewCyclePresetRow = this.presets[index];
    if (row.intervals) {
      this.customDays = new Set(row.intervals);
    } else if (index === this.presets.length - 1 && this.customDays.size === 0) {
      this.customDays = new Set(EBINGHAUS_INTERVALS);
    }
    if (scroll) {
      this.scrollPickerToIndex(index, true);
    }
  }

  onPickerScroll(): void {
    if (this.scrollEndTimer) {
      clearTimeout(this.scrollEndTimer);
    }
    this.scrollEndTimer = setTimeout(() => {
      const el = this.pickerList?.nativeElement;
      if (!el) return;
      const idx = Math.round(el.scrollTop / PICKER_ITEM_PX);
      const clamped = Math.max(0, Math.min(this.presets.length - 1, idx));
      if (clamped !== this.selectedPresetIndex) {
        this.selectPreset(clamped, false);
      }
      const target = clamped * PICKER_ITEM_PX;
      if (Math.abs(el.scrollTop - target) > 2) {
        el.scrollTo({ top: target, behavior: 'smooth' });
      }
    }, 120);
  }

  isDayHighlighted(d: number): boolean {
    return this.displayIntervals.includes(d);
  }

  toggleDay(d: number): void {
    this.selectedPresetIndex = this.presets.length - 1;
    if (this.customDays.has(d)) {
      if (this.customDays.size > 1) {
        this.customDays.delete(d);
      }
    } else {
      this.customDays.add(d);
    }
    this.scrollPickerToIndex(this.selectedPresetIndex, true);
  }

  private scrollPickerToIndex(index: number, smooth: boolean): void {
    const el = this.pickerList?.nativeElement;
    if (!el) return;
    const top = index * PICKER_ITEM_PX;
    if (smooth) {
      el.scrollTo({ top, behavior: 'smooth' });
    } else {
      el.scrollTop = top;
    }
  }
}

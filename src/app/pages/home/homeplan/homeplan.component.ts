import { Location } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter, forkJoin, Subscription } from 'rxjs';
import { SavedPlan } from '../../../models/saved-plan.model';
import { HomeService } from '../../../services/home.service';
import { LearningProfileService } from '../../../services/learning-profile.service';
import { PlanService } from '../../../services/plan.service';
import { SavedPlansService } from '../../../services/saved-plans.service';
import { WordService } from '../../../services/word.service';

@Component({
  selector: 'app-homeplan',
  templateUrl: './homeplan.component.html',
  styleUrls: ['./homeplan.component.css']
})
export class HomeplanComponent implements OnInit, OnDestroy {
  plans: SavedPlan[] = [];
  openSwipeId: string | null = null;
  swipeOffsetPx = 0;
  private touchStartX = 0;
  private navSub?: Subscription;

  constructor(
    private location: Location,
    private router: Router,
    private savedPlansService: SavedPlansService,
    private planService: PlanService,
    private wordService: WordService,
    private homeService: HomeService,
    private learningProfileService: LearningProfileService
  ) {}

  ngOnInit(): void {
    this.reload();
    this.navSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => {
        if (this.router.url.split('?')[0].includes('home/homeplan')) {
          this.reload();
        }
      });
  }

  ngOnDestroy(): void {
    this.navSub?.unsubscribe();
  }

  reload(): void {
    const list = this.savedPlansService.getPlansSorted();
    const ids = [...new Set(list.map(p => p.dictionaryId))];
    if (ids.length === 0) {
      this.plans = [];
      return;
    }

    // 为每个词库先构建/保存 layout（确保后续进度读取有数据）
    ids.forEach(id => {
      const saved = this.savedPlansService.getPlanByDictionaryId(id);
      this.planService.buildAndSaveLayoutForDictionary(id, saved?.dailyWords || 50);
    });

    forkJoin({
      counts: forkJoin(ids.map(id => this.wordService.getTotalWordsCountForDictionary(id))),
      home: this.homeService.getHomeData()
    }).subscribe(({ counts, home }) => {
      ids.forEach((id, i) => {
        this.savedPlansService.updatePlanMeta(id, { totalWords: counts[i] });
      });
      const curDict = this.learningProfileService.getDictionaryId();
      if (curDict && home.planName) {
        this.savedPlansService.updatePlanMeta(curDict, { name: home.planName });
      }
      this.plans = this.savedPlansService.getPlansSorted();
    });
  }

  goBack(): void {
    this.location.back();
  }

  addPlan(): void {
    this.router.navigate(['/home/vocab-list']);
  }

  openPlan(p: SavedPlan): void {
    if (this.openSwipeId === p.id) {
      this.openSwipeId = null;
      this.swipeOffsetPx = 0;
      return;
    }
    if (this.openSwipeId) {
      this.openSwipeId = null;
      this.swipeOffsetPx = 0;
    }
    this.savedPlansService.touchLastActive(p.dictionaryId);
    this.router.navigate(['/plan-adjust'], {
      queryParams: {
        from: 'homeplan',
        dictionaryId: p.dictionaryId,
        planName: p.name
      }
    });
  }

  progressPercent(p: SavedPlan): number {
    return this.planService.getPlanProgressRatioForDictionary(p.dictionaryId);
  }

  isCurrent(p: SavedPlan): boolean {
    return this.savedPlansService.isCurrentDictionary(p.dictionaryId);
  }

  onTouchStart(e: TouchEvent): void {
    this.touchStartX = e.touches[0].clientX;
  }

  onTouchEnd(e: TouchEvent, p: SavedPlan): void {
    const x = e.changedTouches[0].clientX;
    const dx = x - this.touchStartX;
    if (dx < -50) {
      this.openSwipeId = p.id;
      this.swipeOffsetPx = -72;
    } else if (dx > 40) {
      this.openSwipeId = null;
      this.swipeOffsetPx = 0;
    }
  }

  rowTransform(p: SavedPlan): string {
    if (this.openSwipeId === p.id) {
      return `translateX(${this.swipeOffsetPx}px)`;
    }
    return 'translateX(0)';
  }

  deletePlan(p: SavedPlan, ev: Event): void {
    ev.stopPropagation();
    if (!window.confirm('确定删除该计划？')) {
      return;
    }
    this.savedPlansService.removePlan(p.id);
    this.openSwipeId = null;
    this.swipeOffsetPx = 0;
    this.reload();
  }
}

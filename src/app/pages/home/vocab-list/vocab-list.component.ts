import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { VocabListService } from '../../../services/vocab-list.service';
import { Category, VocabItem } from '../../../models/category.model';

@Component({
  selector: 'app-vocab-list',
  templateUrl: './vocab-list.component.html',
  styleUrls: ['./vocab-list.component.css']
})
export class VocabListComponent implements OnInit {
  isCategoryView = true;
  categories: Category[] = [];
  currentCategory: Category | null = null;
  currentItems: VocabItem[] = [];
  isLoading = false;

  constructor(
    private vocabListService: VocabListService,
    private route: ActivatedRoute,
    private router: Router,
    private location: Location
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const categoryId = params['categoryId'];
      if (categoryId) {
        this.loadCategoryItems(categoryId);
      } else {
        this.loadCategories();
      }
    });
  }

  /** 第一层括号内数字：优先 listCount（与截图一致），否则子词库个数 */
  displayCategoryCount(category: Category): number {
    if (typeof category.listCount === 'number') {
      return category.listCount;
    }
    return category.items?.length ?? 0;
  }

  onHeaderBack(): void {
    if (this.isCategoryView) {
      this.location.back();
      return;
    }
    this.goBack();
  }

  onImport(): void {
    window.alert('导入词库功能开发中');
  }

  private loadCategories(): void {
    this.isLoading = true;
    this.isCategoryView = true;
    this.currentCategory = null;
    this.currentItems = [];

    this.vocabListService.getCategories().subscribe({
      next: categories => {
        this.categories = categories;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  private loadCategoryItems(categoryId: string): void {
    this.isLoading = true;
    this.isCategoryView = false;

    this.vocabListService.getCategories().subscribe({
      next: categories => {
        this.currentCategory = categories.find(c => c.id === categoryId) || null;
        this.currentItems = this.currentCategory?.items || [];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  goToCategory(categoryId: string): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { categoryId }
    });
  }

  goBack(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {}
    });
  }

  selectVocabItem(item: VocabItem): void {
    this.router.navigate(['/plan-adjust'], {
      queryParams: {
        from: 'vocab',
        dictionaryId: item.id,
        totalWords: item.totalWords,
        vocabName: item.name
      }
    });
  }
}

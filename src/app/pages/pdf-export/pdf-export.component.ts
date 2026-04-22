import { Component, OnInit, OnDestroy, ChangeDetectorRef, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { WordItem } from '../../models/word.model';
import { PlanDay } from '../../services/plan.service';

type FieldOption = 'none' | 'blank' | 'content';
type Alignment = 'left' | 'center' | 'right';
type FieldKey = 'index' | 'word' | 'phonetic' | 'meaning' | 'note';
type DatePlanningMode = 'none' | 'daymonth' | 'specific';
type TableContentMode = 'plan' | 'word' | 'all';
type PlanDayOption = 'none' | 'blank' | 'number';
type PlanNoteOption = 'none' | 'blank';

@Component({
  selector: 'app-pdf-export',
  templateUrl: './pdf-export.component.html',
  styleUrls: ['./pdf-export.component.css']
})
export class PdfExportComponent implements OnInit, OnDestroy {
  @ViewChild('printContent') printContent!: ElementRef;

  words: WordItem[] = [];
  listName = '';
  plan: PlanDay[] = [];

  datePlanningMode: DatePlanningMode = 'none';
  startDate = this.todayISO();
  tableContentMode: TableContentMode = 'word';

  planDayOption: PlanDayOption = 'number';
  planNoteOption: PlanNoteOption = 'none';

  fieldConfig: Record<FieldKey, { label: string; value: FieldOption }> = {
    index: { label: '序号', value: 'content' },
    word: { label: '单词', value: 'content' },
    phonetic: { label: '音标', value: 'content' },
    meaning: { label: '释义', value: 'content' },
    note: { label: '备注', value: 'none' }
  };

  filterFamiliar = true;
  align: Alignment = 'right';

  pageLayout = {
    showPageNumbers: true,
    leftMargin: 0,
    rightMargin: 0,
    topMargin: 0
  };

  toastMsg = '';
  toastTimer: any = null;

  constructor(
    private router: Router,
    private location: Location,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const navigation = this.router.getCurrentNavigation();
    const navState = navigation?.extras?.state as { words?: WordItem[]; listName?: string; plan?: PlanDay[]; startDate?: string } | undefined;
    const historyState = (history.state || {}) as { words?: WordItem[]; listName?: string; plan?: PlanDay[]; startDate?: string };
    const state = navState || historyState;

    if (state?.words && Array.isArray(state.words)) {
      this.words = state.words;
      this.listName = state.listName || '单词本';
    }

    if (state?.plan && Array.isArray(state.plan)) {
      this.plan = state.plan;
      this.startDate = state.startDate || this.todayISO();
    }

    if (this.plan.length > 0 && this.words.length > 0) this.tableContentMode = 'all';
    else if (this.plan.length > 0) this.tableContentMode = 'plan';
    else if (this.words.length > 0) this.tableContentMode = 'word';
    else {
      this.showToast('无法获取导出数据，请返回重试');
      setTimeout(() => this.goBack(), 1500);
    }
  }

  ngOnDestroy(): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
  }

  private todayISO(): string {
    return new Date().toISOString().slice(0, 10);
  }

  get canShowPlanTable(): boolean {
    return this.plan.length > 0 && (this.tableContentMode === 'plan' || this.tableContentMode === 'all');
  }

  get canShowWordTable(): boolean {
    return this.words.length > 0 && (this.tableContentMode === 'word' || this.tableContentMode === 'all');
  }

  get filteredWords(): WordItem[] {
    if (!this.filterFamiliar) return this.words;
    return this.words.filter(w => (w.proficient || 0) < 10 && !w.isfamiliar);
  }

  get visibleColumns(): { key: FieldKey; label: string }[] {
    const columns: { key: FieldKey; label: string }[] = [];
    if (this.fieldConfig.index.value !== 'none') columns.push({ key: 'index', label: this.fieldConfig.index.label });
    if (this.fieldConfig.word.value !== 'none') columns.push({ key: 'word', label: this.fieldConfig.word.label });
    if (this.fieldConfig.phonetic.value !== 'none') columns.push({ key: 'phonetic', label: this.fieldConfig.phonetic.label });
    if (this.fieldConfig.meaning.value !== 'none') columns.push({ key: 'meaning', label: this.fieldConfig.meaning.label });
    if (this.fieldConfig.note.value !== 'none') columns.push({ key: 'note', label: this.fieldConfig.note.label });
    return columns;
  }

  getCellContent(item: WordItem, idx: number, columnKey: FieldKey): string {
    const config = this.fieldConfig[columnKey];
    if (config.value !== 'content') return '';
    switch (columnKey) {
      case 'index': return (idx + 1).toString();
      case 'word': return item.word;
      case 'phonetic': return item.phonetic ?? '';
      case 'meaning': return item.meaning ?? '';
      case 'note': return '';
      default: return '';
    }
  }

  getPlanTask(day: PlanDay, index: number): string {
    return day.tasks?.[index]?.name || '';
  }

  formatPlanDate(dayIndex: number): string {
    if (this.datePlanningMode === 'none') return '';
    const base = new Date(`${this.startDate}T00:00:00`);
    base.setDate(base.getDate() + dayIndex);
    if (this.datePlanningMode === 'daymonth') {
      const mm = (base.getMonth() + 1).toString().padStart(2, '0');
      const dd = base.getDate().toString().padStart(2, '0');
      return `${mm}/${dd}`;
    }
    const yyyy = base.getFullYear();
    const mm = (base.getMonth() + 1).toString().padStart(2, '0');
    const dd = base.getDate().toString().padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  getPlanDayText(day: PlanDay): string {
    if (this.planDayOption === 'number') return `Day ${day.day}`;
    return '';
  }

  generatePDF(): void {
    if (!this.printContent?.nativeElement) return;
    this.cdr.detectChanges();
    this.applyPrintStyles();
    window.print();
  }

  applyPrintStyles(): void {
    const style = document.createElement('style');
    style.id = 'pdf-print-style';
    style.textContent = `
      @media print {
        body * { visibility: hidden; }
        #print-area, #print-area * { visibility: visible; }
        #print-area { position: absolute; top: 0; left: 0; width: 100%; margin: 0; padding: 0; }
        @page { margin: ${this.pageLayout.topMargin}mm ${this.pageLayout.rightMargin}mm 0 ${this.pageLayout.leftMargin}mm; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; font-family: Arial, sans-serif; margin-bottom: 12px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: ${this.align === 'center' ? 'center' : this.align === 'right' ? 'right' : 'left'}; vertical-align: top; }
        th { background-color: #f2f2f2; font-weight: bold; }
        tr { page-break-inside: avoid; }
      }
    `;
    const existing = document.getElementById('pdf-print-style');
    if (existing) existing.remove();
    document.head.appendChild(style);
  }

  goBack(): void { this.location.back(); }

  showToast(msg: string): void {
    this.toastMsg = msg;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => (this.toastMsg = ''), 2000);
  }

  setFieldValue(field: FieldKey, value: FieldOption): void {
    this.fieldConfig[field].value = value;
  }
}

import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { EventService } from 'src/app/services/event.service';
import { Subscription } from 'rxjs';

type DayCell = {
  date: Date | null;     // null 表示空格
  iso?: string;          // ISO 日期字符串（yyyy-mm-dd），方便比较/存储
  dayNum?: number;       // 当月的日数字
  isToday?: boolean;
  punched?: boolean;
};

@Component({
  selector: 'app-clock-in',
  templateUrl: './clock-in.component.html',
  standalone: false
})
export class ClockInComponent implements OnInit, OnDestroy {
  year = 0;
  month = 0; // 0-based
  monthLabel = '';
  weeks: DayCell[][] = []; // 每周数组（7列）
  punchedSet = new Set<string>(); // 存储 ISO 日期字符串
  // 统计
  total = 0;
  longest = 0;
  current = 0;

  private subscription: Subscription | null = null;

  constructor(private router: Router, private eventService: EventService) {}

  ngOnInit(): void {
    // 监听打卡完成事件
    this.subscription = this.eventService.punchCompleted$.subscribe(() => {
      this.loadPunchedFromStorage();
      this.rebuild();
    });

    // 初始设置为今天
    const now = new Date();
    this.setMonth(now.getFullYear(), now.getMonth());
    this.loadPunchedFromStorage();
    this.rebuild();
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  // 从 localStorage 读取已打卡记录（格式：['2025-10-15','2025-10-16', ...]）
  loadPunchedFromStorage() {
    this.punchedSet.clear(); // 先清空，避免重复累积
    try {
      const raw = localStorage.getItem('punch_dates');
      if (raw) {
        const arr: string[] = JSON.parse(raw);
        arr.forEach(d => this.punchedSet.add(d));
      }
    } catch (e) {
      console.warn('punch load failed', e);
    }
  }

  savePunchedToStorage() {
    localStorage.setItem('punch_dates', JSON.stringify(Array.from(this.punchedSet)));
  }

  // 设置日历显示的年月
  setMonth(year: number, month: number) {
    this.year = year;
    this.month = month;
    this.monthLabel = `${year}年${month + 1}月`;
    this.buildMonthGrid(year, month);
  }

  // 生成年/月的网格 weeks（每个 week 是 7 个 DayCell）
  buildMonthGrid(year: number, month: number) {
    const first = new Date(year, month, 1);
    // JS 周日=0..周六=6，首行需要在 first.getDay() 前填充空格
    const startDow = first.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: DayCell[] = [];

    // 填空白
    for (let i = 0; i < startDow; i++) {
      cells.push({ date: null });
    }

    // 填日子
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(year, month, d);
      const iso = this.toISO(dt);
      const isToday = this.isSameDay(dt, new Date());
      const punched = this.punchedSet.has(iso);
      cells.push({ date: dt, iso, dayNum: d, isToday, punched });
    }

    // 末尾补空直到能被7整除（方便按周渲染）
    while (cells.length % 7 !== 0) cells.push({ date: null });

    // 切分为每周
    this.weeks = [];
    for (let i = 0; i < cells.length; i += 7) {
      this.weeks.push(cells.slice(i, i + 7));
    }
  }

  // 工具：把 Date 转成 yyyy-mm-dd
  toISO(d: Date): string {
    const y = d.getFullYear();
    const m = (d.getMonth() + 1).toString().padStart(2, '0');
    const dd = d.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${dd}`;
  }

  isSameDay(a: Date, b: Date) {
    return a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate();
  }

  // 点击左上上一月 / 下一月
  prevMonth() {
    const d = new Date(this.year, this.month - 1, 1);
    this.setMonth(d.getFullYear(), d.getMonth());
    this.rebuild(); // 重新标注 punched/isToday
  }
  nextMonth() {
    const d = new Date(this.year, this.month + 1, 1);
    this.setMonth(d.getFullYear(), d.getMonth());
    this.rebuild();
  }

  // // 标记今天已打卡（测试用）
  // punchToday() {
  //   const iso = this.toISO(new Date());
  //   if (!this.punchedSet.has(iso)) {
  //     this.punchedSet.add(iso);
  //     this.savePunchedToStorage();
  //     this.rebuild();
  //   }
  // }

  // // 取消打卡（调试用）
  // unPunchToday() {
  //   const iso = this.toISO(new Date());
  //   if (this.punchedSet.delete(iso)) {
  //     this.savePunchedToStorage();
  //     this.rebuild();
  //   }
  // }

 

  // 重新构建月份数据（重新设置每个 cell 的 punched/isToday 并更新统计）
  rebuild() {
    this.buildMonthGrid(this.year, this.month);
    this.updateStats();
  }

  // 统计：累计、最长连贯、当前连贯
  updateStats() {
    // 计算累计
    this.total = this.punchedSet.size;

    // 为了计算连贯，需要把已打卡的日期排序
    const arr = Array.from(this.punchedSet).sort(); // ISO 字符串可直接按字典序排序
    // 转换为时间戳
    const times = arr.map(s => new Date(s).getTime()).sort((a,b)=>a-b);

    // 计算最长连续段（按天）
    let longest = 0;
    let curLen = 0;
    let prev = -Infinity;
    for (const t of times) {
      if (prev === -Infinity) {
        curLen = 1;
      } else {
        // 如果当前时间恰好是 prev + 1 day
        if (t === prev + 24*3600*1000) {
          curLen++;
        } else {
          if (curLen > longest) longest = curLen;
          curLen = 1;
        }
      }
      prev = t;
    }
    if (curLen > longest) longest = curLen;
    this.longest = longest;

    // 当前连贯: 从今天往前连续的天数
    let currentStreak = 0;
    const today = new Date();
    // check today, yesterday, ...
    let check = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    while (true) {
      const iso = this.toISO(check);
      if (this.punchedSet.has(iso)) {
        currentStreak++;
        // move previous day
        check.setDate(check.getDate() - 1);
      } else {
        break;
      }
    }
    this.current = currentStreak;
  }

  // // 点击某天（可扩展为显示弹窗），现在把点击用于快速切换打卡（方便测试）
  // onDayClick(cell: DayCell) {
  //   if (!cell || !cell.date) return;
  //   const iso = cell.iso!;
  //   if (this.punchedSet.has(iso)) {
  //     // 取消打卡（调试）；生产可以禁用
  //     if (confirm(`取消 ${iso} 的打卡？`)) {
  //       this.punchedSet.delete(iso);
  //       this.savePunchedToStorage();
  //       this.rebuild();
  //     }
  //   } else {
  //     // 添加打卡（调试）
  //     if (confirm(`为 ${iso} 打卡？`)) {
  //       this.punchedSet.add(iso);
  //       this.savePunchedToStorage();
  //       this.rebuild();
  //     }
  //   }
  // }
}

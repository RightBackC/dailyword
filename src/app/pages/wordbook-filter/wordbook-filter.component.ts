import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';

type TimeRangeKey = 'today' | 'last2' | 'last3' | 'last7' | 'all' | 'custom';
type SortKey = 'timeDesc' | 'timeAsc';

@Component({
  selector: 'app-wordbook-filter',
  templateUrl: './wordbook-filter.component.html',
  styleUrls: ['./wordbook-filter.component.css']
})
export class WordbookFilterComponent implements OnInit {
  timeRange: TimeRangeKey = 'all';
  sortBy: SortKey = 'timeDesc';
  customStart = '';
  customEnd = '';

  constructor(private location: Location, private router: Router) {}

  ngOnInit(): void {
    const state = (history.state || {}) as {
      filter?: {
        timeRange?: TimeRangeKey;
        sortBy?: SortKey;
        customStart?: string;
        customEnd?: string;
      };
    };

    if (state.filter?.timeRange) this.timeRange = state.filter.timeRange;
    if (state.filter?.sortBy) this.sortBy = state.filter.sortBy;
    if (state.filter?.customStart) this.customStart = state.filter.customStart;
    if (state.filter?.customEnd) this.customEnd = state.filter.customEnd;
  }

  goBack(): void {
    this.location.back();
  }

  setTimeRange(v: TimeRangeKey): void {
    this.timeRange = v;
  }

  setSort(v: SortKey): void {
    this.sortBy = v;
  }

  apply(): void {
    this.router.navigate(['/wordbook'], {
      state: {
        filter: {
          timeRange: this.timeRange,
          sortBy: this.sortBy,
          customStart: this.customStart,
          customEnd: this.customEnd
        }
      }
    });
  }
}

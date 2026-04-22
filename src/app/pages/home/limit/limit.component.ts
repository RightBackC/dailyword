import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { HomeService } from '../../../services/home.service';

interface LimitPlan {
  label: string;
  limit: number | null; // null = unlimited
  price: number;
  unit: string;
}

@Component({
  selector: 'app-limit',
  templateUrl: './limit.component.html',
  styleUrls: ['./limit.component.css']
})
export class LimitComponent implements OnInit {
  wordLimit = 0;
  menuOpen = false;
  plans: LimitPlan[] = [];

  constructor(
    private location: Location,
    private router: Router,
    private homeService: HomeService
  ) {
    this.plans = [
      { label: '1,000 词上限', limit: 1000, price: 6, unit: '¥' },
      { label: '2,000 词上限', limit: 2000, price: 12, unit: '¥' },
      { label: '3,000 词上限', limit: 3000, price: 18, unit: '¥' },
      { label: '5,000 词上限', limit: 5000, price: 30, unit: '¥' },
      { label: '无限制', limit: null, price: 68, unit: '¥' },
    ];
  }

  ngOnInit(): void {
    this.homeService.getHomeData().subscribe(data => {
      this.wordLimit = data.wordLimit;
    });
  }

  goBack(): void {
    this.location.back();
  }

  openCoins(): void {
    this.router.navigate(['/home/coins']);
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  openWordRecord(): void {
    this.closeMenu();
    window.alert('单词记录功能开发中');
  }

  inviteFriends(): void {
    this.closeMenu();
    window.alert('邀请好友功能开发中');
  }

  selectPlan(plan: LimitPlan): void {
    window.alert(`「${plan.label}」购买功能开发中`);
  }
}

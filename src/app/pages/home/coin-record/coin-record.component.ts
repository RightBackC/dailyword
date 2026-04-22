import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CoinService, CoinRecord } from 'src/app/services/coin.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-coin-record',
  templateUrl: './coin-record.component.html',
  styleUrls: ['./coin-record.component.css']
})
export class CoinRecordComponent implements OnInit {
  records: CoinRecord[] = [];

  constructor(private router: Router, private coinService: CoinService) {}

  ngOnInit(): void {
    this.coinService.getCoinRecords().subscribe({
      next: (records) => this.records = records || [],
      error: (err) => console.error('加载硬币记录失败', err)
    });
  }

  goBack() {
    this.router.navigateByUrl('/home/coins');
  }

  formatDate(dateStr: string): string {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[0]}年${parseInt(parts[1])}月${parseInt(parts[2])}日`;
    }
    return dateStr;
  }

  getCoinIcon(coins: number): string {
    if (coins >= 7) return '🔥';
    if (coins >= 4) return '⭐';
    return '💰';
  }

  getStreakBadge(streak: number): string {
    return `连续${streak}天`;
  }

  getTotalCoins(): number {
    return this.records.reduce((sum, r) => sum + r.coins, 0);
  }
}

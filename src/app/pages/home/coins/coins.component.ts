import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { HomeService } from 'src/app/services/home.service';
import { CoinService } from 'src/app/services/coin.service';
import { EventService } from 'src/app/services/event.service';
import { Subscription } from 'rxjs';

interface Row {
  title: string;
  subtitle?: string;
}

@Component({
  selector: 'app-coins',
  templateUrl: './coins.component.html',
  styleUrls: ['./coins.component.css']
})
export class CoinsComponent implements OnInit, OnDestroy {
  coins = 0;

  // 各分组内的行（动态来自 mock）
  group1: Row[] = [];
  group2: Row[] = [];

  private subscription: Subscription | null = null;

  constructor(
    private router: Router,
    private homeService: HomeService,
    private coinService: CoinService,
    private eventService: EventService
  ) {}

  ngOnInit(): void {
    // 监听硬币更新事件
    this.subscription = this.eventService.coinsUpdated$.subscribe(() => {
      this.loadCoins();
    });

    this.loadCoins();
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  private loadCoins() {
    this.homeService.getCoinData().subscribe(res => {
      const localCoins = this.coinService.getCoins();
      this.coins = res.coins + localCoins;
      this.group1 = res.tasks.map(t => ({ title: t.title, subtitle: t.reward }));
      this.group2 = res.redeems.map(r => ({ title: r.title, subtitle: String(r.cost) }));
    });
  }

  go(route: string) {
    this.router.navigateByUrl(route);
  }

  goBack() {
    this.router.navigateByUrl('/home');
  }

  goCoinRecord() {
    this.router.navigateByUrl('/home/coin-record');
  }
}

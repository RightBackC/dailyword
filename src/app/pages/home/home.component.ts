import { Component , OnInit ,OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { WordService } from 'src/app/services/word.service';
import { HomeService } from 'src/app/services/home.service';
import { CoinService } from 'src/app/services/coin.service';
import { EventService } from 'src/app/services/event.service';
import { Subscription } from 'rxjs';

interface Row {
  title: string;
  route: string;
  subtitle?: string; // 右侧灰字（例如计划名）
  badge?: string | number; // 右侧数字
  showArrow?: boolean;
  isShare?: boolean; // 是否为分享按钮
}

@Component({
  selector: 'app-me',
  templateUrl: './home.component.html',
  standalone: false
})
export class HomeComponent implements OnInit, OnDestroy{
  username = 'wow';
  learnedCount = 0;
  coins=0;
  wordLimit=200;
  planName='';


  private subscriptions: Subscription[] = [];

  ngOnInit() {
    // 监听硬币更新事件
    const coinSub = this.eventService.coinsUpdated$.subscribe(() => {
      this.homeService.getHomeData().subscribe(res => {
        this.coins = res.coins + this.coinService.getCoins();
      });
    });
    this.subscriptions.push(coinSub);

    const sub = this.homeService.getHomeData().subscribe(res => {
      this.username = res.username;
      this.planName = res.planName;
      this.coins = res.coins + this.coinService.getCoins();
      this.wordLimit = res.wordLimit;
      this.learnedCount = res.learnedCount;
    });

    this.subscriptions.push(sub);
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  // 各分组内的行（便于渲染分组）
  groupAccount: Row[] = [
    { title: '账号', route: '/home/account', showArrow: true }
  ];

  get groupVocabPlan(): Row[] {
  return [
    { title: '词库', route: '/home/vocab-list', showArrow: true },
    {
      title: '计划',
      route: '/home/homeplan',
      subtitle: this.planName,
      showArrow: true
    }
  ];
}

  get groupStats(): Row[] {
  return [
    { title: '硬币', route: '/home/coins', badge: this.coins, showArrow: true },
    { title: '单词上限', route: '/home/limit', badge: this.wordLimit, showArrow: true },
    { title: '已背单词量', route: '/home/learned', badge: this.learnedCount, showArrow: true }
  ];
}

  groupHelpShare: Row[] = [
    { title: '帮助与反馈', route: '/home/help', showArrow: true },
    { title: '分享给朋友', route: '', showArrow: true, isShare: true }
  ];

  sharePopupVisible = false;
  sharePopupMessage = '';

  groupSettings: Row[] = [
    { title: '设置', route: '/home/settings', showArrow: true }
  ];

  constructor(
    private router: Router,
    private wordService: WordService,
    private homeService: HomeService,
    private coinService: CoinService,
    private eventService: EventService
  ) {}

  go(route: string, isShare?: boolean) {
    if (isShare) {
      this.shareToFriends();
    } else {
      this.router.navigateByUrl(route);
    }
  }

  shareToFriends() {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      this.sharePopupMessage = '已复制当前网页网址';
      this.sharePopupVisible = true;
    }).catch(() => {
      // 降级方案：使用 prompt 让用户手动复制
      window.prompt('请复制以下网址分享给朋友：', url);
      this.sharePopupMessage = '已复制当前网页网址';
      this.sharePopupVisible = true;
    });
  }

  closeSharePopup() {
    this.sharePopupVisible = false;
  }

}

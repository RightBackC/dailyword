import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EventService {
  // 打卡完成事件
  punchCompleted$ = new Subject<void>();

  // 硬币更新事件
  coinsUpdated$ = new Subject<void>();
}

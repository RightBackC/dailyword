import { Component } from '@angular/core';
import { Location } from '@angular/common';

@Component({
  selector: 'app-help',
  templateUrl: './help.component.html',
  styleUrls: ['./help.component.css']
})
export class HelpComponent {

  constructor(private location: Location) {}

  goBack(): void {
    this.location.back();
  }

  openTutorial(): void {
    // TODO: 跳转到使用教程页面
  }

  openFAQ(): void {
    // TODO: 跳转到常见问题页面
  }

  openFeedback(): void {
    // TODO: 打开写邮件反馈
  }
}

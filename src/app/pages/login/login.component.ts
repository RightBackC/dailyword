import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  standalone: false
})
export class LoginComponent {
  showOtherModal = false;
  agreedToTerms = false; 

  constructor(private router: Router) {}

  // 点击“其他登录方式”按钮，显示弹窗
  openOtherLogin() {
    if (!this.checkAgreement()) {
      return;
    }
    this.showOtherModal = true;
  }

  closeOtherLogin() {
    this.showOtherModal = false;
  }

  // 当选择“账号密码登录”时，导航到新的 route
  goToAccountLogin() {
    if (!this.checkAgreement()) {
      return;
    }
    this.closeOtherLogin();
    // 导航到账号密码登录页面
    this.router.navigate(['/account-login']);
  }

  // 这里我们仅放占位动作（微信登录）
  wechatLogin() {
    if (!this.checkAgreement()) {
      return;
    }
    // 这里放第三方登录逻辑：例如调用微信 SDK / oauth
    alert('这里将触发微信登录（目前为占位）');
  }

  // 检查是否同意条款
  private checkAgreement(): boolean {
    if (!this.agreedToTerms) {
      this.showAgreementAlert();
      return false;
    }
    return true;
  }

  // 显示未同意条款提示
  private showAgreementAlert() {
    alert('请先阅读并同意相关条款');
    
  }
}

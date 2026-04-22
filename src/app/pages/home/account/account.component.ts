import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { OnInit } from '@angular/core';
import { UserService } from 'src/app/services/user.service';

interface Row {
  title: string;
  subtitle?: string; // 右侧灰字（例如计划名）
}

@Component({
  selector: 'app-me',
  templateUrl: './account.component.html',
  standalone: false
})
export class AccountComponent implements OnInit{
  username = 'wow';
  loading = true;
  user: any = null;

  // 各分组内的行（便于渲染分组）
  get group(): Row[] {
    return [
      { title: 'ID', subtitle: this.user?.userCode },
      { title: '昵称', subtitle: this.user?.nickname },
      { title: '注册日期', subtitle: this.user?.registerDate },
      { title: '登录方式', subtitle: this.user?.loginType }
    ];
  }

  ngOnInit() {
    this.userService.getUser().subscribe(res => {
      this.user = res;
      this.loading = false;
    });
  }

  constructor(private router: Router,private userService: UserService) {}

  go(route: string) {
    this.router.navigateByUrl(route);
  }

  logout() {
    // 退出登录逻辑
    localStorage.removeItem('token'); 
    this.loading = false;
    this.router.navigateByUrl('/login');
  }

  goBack() {
    this.router.navigateByUrl('/home');
  }

  deleteAccount() {
    const confirmDelete = confirm('确定要注销账号吗？此操作不可恢复！');

    if (!confirmDelete) return;

    this.userService.deleteUser(1).subscribe({
      next: () => {
        alert('账号已注销');

        // 清除登录状态（后面做登录会用到）
        localStorage.removeItem('token');

        // 跳转登录页
        this.router.navigateByUrl('/login');
      },
      error: err => {
        console.error(err);
        alert('注销失败');
      }
    });
  }
}

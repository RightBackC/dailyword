import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LearningProfileService } from '../../services/learning-profile.service';

@Component({
  selector: 'app-account-login',
  templateUrl: './account-login.component.html',
  standalone: false
})
export class AccountLoginComponent implements OnInit {
  loginForm!: FormGroup;
  loading = false;
  errorMsg = '';

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private learningProfileService: LearningProfileService
  ) {}

  navigateToLogin(): void {
    this.router.navigate(['/login']);
  }
  ngOnInit(): void {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(4)]]
    });
  }

  get f() { return this.loginForm.controls; }

  onSubmit() {
    this.errorMsg = '';
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    const { username, password } = this.loginForm.value;
    this.loading = true;
    this.auth.login(username, password).subscribe({
      next: res => {
        this.loading = false;
        this.auth.saveToken(res.token);
        // 检查用户是否已创建计划
        const profile = this.learningProfileService.getProfile();
        if (profile.initialized && profile.dictionaryId) {
          // 已有计划，跳转到首页
          this.router.navigate(['/home']);
        } else {
          // 未创建计划，跳转到创建计划页面
          this.router.navigate(['/plan']);
        }
      },
      error: err => {
        this.loading = false;
        this.errorMsg = err.message || '登录失败';
      }
    });
  }
}

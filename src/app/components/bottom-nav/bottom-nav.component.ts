import { Component } from '@angular/core';
import { Router } from '@angular/router';

interface NavItem { label: string; path: string; icon: string; }

@Component({
  selector: 'app-bottom-nav',
  templateUrl: './bottom-nav.component.html',
  styleUrls: ['./bottom-nav.component.css']
})
export class BottomNavComponent {


  private readonly allowedRoutes = [
    '/study',
    '/wordbook', 
    '/clock-in',
    '/home'
  ];


  constructor(public router: Router) {}

  isActive(route: string) : boolean{
    return this.router.url === route;
  }

  shouldShowNav(): boolean {
    const currentPath = this.router.url.split('?')[0].split('#')[0];
    // 与 study 页一致：仅在四个主页面展示底部导航
    return this.allowedRoutes.includes(currentPath);
  }
  
}

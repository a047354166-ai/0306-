import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sidebar', // 必須是這個名字
  imports: [CommonModule, MatIconModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
  constructor(private router: Router) {}

  // 導航功能
  navigate(path: string) {
    this.router.navigate([path]);
  }

  // 登出功能 (範例)
  logout() {
    // 這裡可以加入清除 token 的邏輯
    console.log('登出中...');
    this.router.navigate(['/index']); // 假設登入頁路由是 /index
  }

}

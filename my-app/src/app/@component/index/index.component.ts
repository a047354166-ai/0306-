import { AuthService } from './../../@service/authservice.service';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-index',
  imports: [CommonModule, FormsModule],
  standalone: true,
  providers: [],
  templateUrl: './index.component.html',
  styleUrl: './index.component.scss'
})
export class IndexComponent {
   // 綁定輸入框（選用，若要檢查帳密）
  email = '';
  password = '';
  showError = false;
errorMessages: string[] = [];


  constructor(private router: Router,
              private authService: AuthService
    ) {}
  // 控制錯誤視窗顯示 (true=顯示, false=隱藏)


  // 按下登入按鈕觸發
   onLogin() {
    this.errorMessages = [];

    const email = (this.email || '').trim();
    const password = (this.password || '').trim();

    // 只做必填，不做格式/長度驗證
    if (!email) this.errorMessages.push('請輸入帳號(電子郵件)');
    if (!password) this.errorMessages.push('請輸入密碼');

    // 空白 => 你的錯誤視窗
    if (this.errorMessages.length > 0) {
      this.showError = true;
      return;
    }

    // 有填 => 直接登入成功
    this.authService.setLoginStatus(true);

    // 成功 Swal，關閉後導頁
    Swal.fire({
      title: "登入成功!",
      icon: "success",
      draggable: true,
      confirmButtonText: "確定",
    }).then(() => {
      this.router.navigate(['/table']);
    });
  }

  closeModal() {
    this.showError = false;
  }



}

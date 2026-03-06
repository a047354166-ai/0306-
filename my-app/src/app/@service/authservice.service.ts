// auth.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
@Injectable({ providedIn: 'root' })
export class AuthService {
  // 使用 BehaviorSubject 存放登入狀態
  private _isLoggedIn = new BehaviorSubject<boolean>(false);

  // 暴露給外部訂閱
  isLoggedIn$ = this._isLoggedIn.asObservable();

  // 取得當前值 (給不需要訂閱的地方用)
  get isLoggedIn(): boolean {
    return this._isLoggedIn.value;
  }

  toggleLogin() {
    this._isLoggedIn.next(!this._isLoggedIn.value);
  }

  // 新增一個強制設定狀態的方法
  setLoginStatus(status: boolean) {
    this._isLoggedIn.next(status);
  }
}

import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../../component/sidebar/sidebar.component';
import { Router } from '@angular/router'; // 1. 引入 Router
import { QuestionService } from '../../service/question.service'; // 1. 引入 Service
@Component({
  selector: 'app-add',
  imports: [FormsModule, CommonModule, SidebarComponent, ],
  templateUrl: './add.component.html',
  styleUrl: './add.component.scss'
})
export class AddComponent {
  // 綁定輸入框的變數
  surveyName: string = '';
  surveyDesc: string = '';
  startDate: string = '';
  endDate: string = '';



  // 儲存錯誤訊息的陣列
  errorMessages: string[] = [];

  // *** 修正點 1：加入 constructor 並注入 Router ***
  // 加上 private 關鍵字，TypeScript 就會自動幫你建立 this.router 屬性
  constructor(
    private router: Router,
    private questionService: QuestionService // 2. 注入 Service
  ) {

  }

  // 點擊下一步時觸發的驗證
  onNext() {
  this.errorMessages = [];

  const name = this.surveyName.trim();
  const desc = this.surveyDesc.trim();
  const start = this.startDate;
  const end = this.endDate;

  // 必填
  if (!name) this.errorMessages.push('問卷名稱尚未填寫');
  if (!desc) this.errorMessages.push('問卷說明尚未填寫');
  if (!start) this.errorMessages.push('開始日期尚未選擇');
  if (!end) this.errorMessages.push('結束日期尚未選擇');

  // 日期邏輯（兩者都有才比）
  if (start && end && end < start) {
    this.errorMessages.push('結束日期必須在開始日期之後');
  }

  // 有錯就停止（彈窗由 template 的 *ngIf 控制）
  if (this.errorMessages.length > 0) return;

  // 通過才存 + 跳轉
  this.questionService.setBasicInfo(name, desc, start, end);
  this.router.navigate(['/add2']);
}

  // 關閉錯誤彈窗
  closeModal() {
    this.errorMessages = [];
  }

  onCancel() {
    this.surveyName = '';
    this.surveyDesc = '';
    this.startDate = '';
    this.endDate = '';
    this.errorMessages = [];
  }

 onStartDateChange() {
  if (!this.startDate) return;

  const date = new Date(this.startDate);
  date.setDate(date.getDate() + 7);

  const y = date.getFullYear();
  const m = ('0' + (date.getMonth() + 1)).slice(-2);
  const d = ('0' + date.getDate()).slice(-2);
  const autoEnd = `${y}-${m}-${d}`;

  // 若 endDate 空或 endDate < startDate，就自動帶入
  if (!this.endDate || this.endDate < this.startDate) {
    this.endDate = autoEnd;
  }
}
}

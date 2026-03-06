import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router'; // 1. 匯入 Router
import { QuestionService } from '../../service/question.service';

import {  PeriodicElement } from '../../service/question.service';
import { AuthService } from '../../@service/authservice.service';
@Component({
  selector: 'app-only-read',
  standalone: true, // 你的寫法看起來是 Standalone Component
  imports: [CommonModule],
  templateUrl: './only-read.component.html',
  styleUrl: './only-read.component.scss'
})
export class OnlyReadComponent implements OnInit {
  currentSurvey: any; // 用來存標題、日期
  questions: any[] = []; // 用來存題目
  // 1. 宣告用來綁定 HTML 的變數
  surveyTitle: string = '';
  startDate: string = '';
  endDate: string = '';

  constructor(
    private questionService: QuestionService,
    private router: Router,
    private authService: AuthService,
  private route: ActivatedRoute)
   {}

  isEditMode = false;

ngOnInit() {
  // 題目
  this.questions = this.questionService.getQuestions();

  // 基本資料（只取一次）
  const info = this.questionService.getSurveyData();
  this.currentSurvey = info;

  if (info) {
    this.surveyTitle = info.title ?? '';
    this.startDate = info.startDate ?? '';
    this.endDate = info.endDate ?? '';
  } else {
    // 沒資料時可導回基本資料頁，避免空白預覽
    // this.router.navigate(['/add']);
  }

  // 模式（edit / preview）
  const mode = this.route.snapshot.queryParamMap.get('mode');
  this.isEditMode = (mode === 'edit');
}

  // 按下「修改問卷」
  onRevise() {
  this.router.navigate(['/add2'], { queryParams: { mode: 'edit' } });
}

  // 按下「僅儲存」
  onSave() {
    // 1. 取得目前 Service 內的資料長度，加上 20 (因為假資料有 20 筆) 當作新編號
    const currentList = this.questionService.getTableData();
    const newId = currentList.length + 21;

    // 2. 判斷狀態 (與 onPublish 邏輯共用，或儲存草稿直接設為 '未開始')
    const todayStr = new Date().toISOString().split('T')[0]; // 取得 YYYY-MM-DD
    let status = '未開始';
    if (todayStr > this.currentSurvey.endDate) {
      status = '完成';
    } else if (todayStr >= this.currentSurvey.startDate) {
      status = '進行中';
    }

    // 3. 建立符合 front-table 格式的資料物件
    // ⚠️ 注意：這裡的屬性名稱 (start, end) 必須與 front-table 的介面一致
    const newRow = {
      position: newId,
      name: this.currentSurvey.title,
      state: status,
      start: this.currentSurvey.startDate,
      end: this.currentSurvey.endDate,
      fillIn: '填寫' // 預設顯示文字
    };

    // 4. 存入 Service
    this.questionService.addSurveyToTable(newRow as any); // 如果型別報錯，可以用 as any 暫時接過

    alert('問卷已儲存！');

    // 5. 導向 front-table 頁面 (請確認你的路由名稱是否為 'front-table')
    this.router.navigate(['/front-table']);
  }

  // 按下「儲存並發布」

   onPublish() {
    // 1. 取得目前列表長度 (產生 ID)
    const currentList = this.questionService.getTableData();
    const newId = currentList.length + 1;

    // --- 【新增邏輯】計算狀態 ---

    // A. 取得「今天」的日期物件，並將時間歸零 (只比較年月日)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // B. 取得「開始」與「結束」日期物件
    const start = new Date(this.currentSurvey.startDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(this.currentSurvey.endDate);
    end.setHours(0, 0, 0, 0);

    // C. 進行比對
    let status = '';

    if (today < start) {
      // 今天還沒到開始日期
      status = '尚未開始';
    } else if (today >= start && today <= end) {
      // 今天在開始與結束之間 (含當天)
      status = '進行中';
    } else {
      // 今天已經超過結束日期
      status = '已結束';
    }

    // ---------------------------

    // 2. 組合資料 (把算好的 status 放進 state 欄位)
    const newRow: PeriodicElement = {
      position: newId,
      name: this.currentSurvey.title,
      state: status, // <--- 這裡填入剛剛計算的狀態
      startDate: this.currentSurvey.startDate,
      endDate1: this.currentSurvey.endDate,
      operate: '編輯',
      result: '',
      selected: false
    };

    console.log('準備新增資料：', newRow);

    // 3. 呼叫 Service 新增
    this.questionService.addSurveyToTable(newRow);

    alert('發布成功！');
    this.router.navigate(['/table']);
  }

  goAdd2() {
  this.router.navigate(['/add2']); // 回題目設定頁
}

goTable() {
  this.router.navigate(['/table']); // 回列表頁
}

logout() {
  this.authService.setLoginStatus(false);
  this.router.navigate(['/index']); // 回登入頁（依你路由調整）
}


}

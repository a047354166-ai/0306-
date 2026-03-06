import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router'; // 記得引入 Router
import { FillRecordService } from '../@service/fill-record.service';
@Component({
  selector: 'app-survey-result',
  imports: [CommonModule],
  templateUrl: './survey-result.component.html',
  styleUrl: './survey-result.component.scss'
})
export class SurveyResultComponent implements OnInit {
  resultData: any;
  isReadOnly: boolean = false; // 新增變數來判斷是否為唯讀模式
  constructor(private router: Router,
              private fillRecordService: FillRecordService // 注入 Service
  ) {
    const navigation = this.router.getCurrentNavigation();

    // 統一從 navigation.extras.state 或 history.state 取得資料
    const state = navigation?.extras.state || history.state;

    if (state && state.data) {
      this.resultData = state.data;
      // 2. 從 state 中讀取 isReadOnly，如果沒有則預設為 false
      this.isReadOnly = !!state.isReadOnly;
    }
  }

  ngOnInit() {
    if (!this.resultData) {
      alert('找不到資料，為您導回表格頁！');
      this.router.navigate(['/front-table']);
    }
    console.log('接收到的完整資料:', this.resultData);
  if (!this.resultData) {
    // ...


  }
  }

  goBack() {
    this.router.navigate(['/front-table']);
  }
  submitResult() {
    // 1. 取得目前的紀錄總數，用來產生下一個 ID
    const currentRecords = this.fillRecordService.getRecords();
    const newId = currentRecords.length + 1;

    // 2. 組裝要存進表格的資料
    const newRecord = {
      position: newId,
      name: this.resultData?.surveyTitle || '未命名問卷',
      fillTime: new Date().toISOString().split('T')[0], // 取得今天日期
      look: '查看'
    };

    // 3. 呼叫 Service 新增資料
    this.fillRecordService.addRecord(newRecord);

    alert('已成功送出並加入填寫紀錄！');

    // 4. 跳轉到填寫紀錄頁面
    this.router.navigate(['/fill-record']);
  }
}

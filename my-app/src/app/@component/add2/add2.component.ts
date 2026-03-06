import { Component, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';

import { QuestionService } from '../../service/question.service';
import { AuthService } from '../../@service/authservice.service';

@Component({
  selector: 'app-add2',
  standalone: true,
  imports: [CommonModule, MatIconModule, FormsModule],
  templateUrl: './add2.component.html',
  styleUrl: './add2.component.scss'
})
export class Add2Component implements OnInit {
  questionTitle = '';
  isRequired = false;
  currentType = '單選題';
  options: string[] = [''];

  savedQuestions: any[] = [];

  surveyTitle = '';
  startDate = '';
  endDate = '';

  isEditMode = false;
  private editingIndex: number | null = null; // 用來支援「編輯題目」

  constructor(
    private questionService: QuestionService,
    private router: Router,
    private authService: AuthService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // 1) 模式
    const mode = this.route.snapshot.queryParamMap.get('mode');
    this.isEditMode = (mode === 'edit');

    // 2) 基本資料
    const info = this.questionService.getSurveyData();
    if (info) {
      this.surveyTitle = info.title ?? '';
      this.startDate = info.startDate ?? '';
      this.endDate = info.endDate ?? '';
    }

    // 3) ✅ 關鍵：載入題目到右側列表
    this.savedQuestions = [...(this.questionService.getQuestions() ?? [])];

    // 4) (可選) 確保 id 連續
    this.savedQuestions = this.savedQuestions.map((q: any, i: number) => ({ ...q, id: i + 1 }));
  }

  setType(type: string) {
    this.currentType = type;
    if (type === '簡答題') this.options = ['']; // 簡答題不需要選項（保守處理）
  }

  addOption() {
    this.options.push('');
  }

  removeOption(index: number) {
    if (this.options.length > 1) this.options.splice(index, 1);
    else alert('至少要有一個選項！');
  }

  saveQuestion() {
    const title = (this.questionTitle || '').trim();
    if (!title) {
      alert('請輸入題目！');
      return;
    }

    const q = {
      id: 0, // 後面統一重編
      title,
      type: this.currentType,
      required: this.isRequired,
      options: this.currentType === '簡答題'
        ? []
        : (this.options || []).map(x => (x || '').trim()).filter(x => x.length > 0)
    };

    // ✅ 編輯模式：更新既有題目；否則新增
    if (this.editingIndex !== null) {
      this.savedQuestions[this.editingIndex] = { ...this.savedQuestions[this.editingIndex], ...q };
      this.editingIndex = null;
    } else {
      this.savedQuestions.push(q);
    }

    // 統一重編號
    this.savedQuestions = this.savedQuestions.map((item: any, i: number) => ({ ...item, id: i + 1 }));

    // ✅ 每次變更都同步回 Service（這樣回 only-read 或重回 add2 都一致）
    this.questionService.setQuestions([...this.savedQuestions]);

    // 清空編輯器
    this.questionTitle = '';
    this.isRequired = false;
    this.currentType = '單選題';
    this.options = [''];
  }

  deleteRow(index: number) {
    this.savedQuestions.splice(index, 1);
    this.savedQuestions = this.savedQuestions.map((q: any, i: number) => ({ ...q, id: i + 1 }));

    // ✅ 同步回 Service
    this.questionService.setQuestions([...this.savedQuestions]);
  }

  editQuestion(i: number) {
    const q = this.savedQuestions[i];
    this.editingIndex = i;

    this.questionTitle = q.title;
    this.currentType = q.type;
    this.isRequired = q.required;
    this.options = q.options && q.options.length ? [...q.options] : [''];
  }

  onSend() {
    // ✅ 送出前再同步一次（保險）
    this.questionService.setQuestions([...this.savedQuestions]);
    this.router.navigate(['/only-read']);
  }

  goPreview() {
    // 你的唯讀頁路由是 /only-read（從截圖看到）
    this.router.navigate(['/only-read']);
  }

  goTable() {
    this.router.navigate(['/table']);
  }

  logout() {
    this.authService.setLoginStatus(false);
    this.router.navigate(['/index']);
  }
}

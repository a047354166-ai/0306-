import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router'; // 引入 ActivatedRoute
import { QuestionService } from '../../service/question.service';
import { FormsModule } from '@angular/forms';



@Component({
  selector: 'app-fill-survey',
  imports: [CommonModule, FormsModule],
  templateUrl: './fill-survey.component.html',
  styleUrl: './fill-survey.component.scss'
})
export class FillSurveyComponent implements OnInit {
  surveyId: string | null = null;
  surveyTitle: string = '';
  startDate: string = '';
  endDate: string = '';
  questions: any[] = [];

  // 1. 宣告用來裝使用者輸入資料的變數
  userName: string = '';
  userPhone: string = '';
  userEmail: string = '';
  userAge: string = '';

  constructor(
    private route: ActivatedRoute, // 用來取得網址參數
    private router: Router,
    private questionService: QuestionService
  ) {}

  ngOnInit() {
    // 1. 取得網址上的問卷 ID (例如 /fill-survey/21，就會抓到 '21')
    this.surveyId = this.route.snapshot.paramMap.get('id');
    console.log('目前正在填寫的問卷 ID：', this.surveyId);

    // 2. 這裡應該要透過 ID 跟 Service 拿特定的問卷資料
    // (目前先用你原本的 getSurveyData 與 getQuestions 頂替顯示畫面)
    const info = this.questionService.getSurveyData();
    if (info) {
      this.surveyTitle = info.title;
      this.startDate = info.startDate;
      this.endDate = info.endDate;
    }
    this.questions = this.questionService.getQuestions();
  }

 // 2. 實作「取消」：把變數全部設為空字串，畫面就會瞬間清空！
  onCancel() {
    if (confirm('確定要清空所有已填寫的資料嗎？')) {
      this.userName = '';
      this.userPhone = '';
      this.userEmail = '';
      this.userAge = '';
      // 如果你的題目也有綁定 ngModel，也可以在這裡一併清空 (例如: this.questions.forEach(q => q.answer = ''))
    }
  }

  // 處理多選題的勾選與取消勾選
  onCheckboxChange(question: any, option: string, event: any) {
    // 如果這題還沒有答案陣列，就初始化一個空的
    if (!question.answer) {
      question.answer = [];
    }

    // 如果打勾，就把選項加進陣列；如果取消打勾，就把選項從陣列移除
    if (event.target.checked) {
      question.answer.push(option);
    } else {
      question.answer = question.answer.filter((val: string) => val !== option);
    }
  }

  // 修改確認送出按鈕
  onConfirm() {
    if (!this.userName) {
      alert('請至少輸入名稱！');
      return;
    }

    // 將資料打包，這次把 questions 也整理進去
    const submitData = {
      surveyTitle: this.surveyTitle,
      name: this.userName,
      phone: this.userPhone,
      email: this.userEmail,
      age: this.userAge,
      // 將題目陣列整理過後傳過去
      questions: this.questions.map(q => ({
        title: q.title,
        type: q.type,
        // 如果是多選題 (陣列)，就用逗號把選項串接成字串；如果沒有作答就回傳空字串
        answer: Array.isArray(q.answer) ? q.answer.join(', ') : (q.answer || '')
      }))
    };

    alert('問卷填寫完成，即將進入預覽頁面！');

    // 透過 Router 的 state 功能，把資料「暗中」傳給下一個網頁
    this.router.navigate(['/survey-result'], { state: { data: submitData } });
  }
}

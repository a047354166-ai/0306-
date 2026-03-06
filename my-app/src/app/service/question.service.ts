import { Injectable } from '@angular/core';

// 定義表格資料的介面 (TableComponent 和 OnlyReadComponent 都會用到)
export interface PeriodicElement {
  name: string;
  position: number;
  state: string;
  startDate: string;
  endDate1?: string;
  operate: string;
  result: string;
  selected?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class QuestionService {

  // --- 1. [Table頁面] 的資料庫 ---
  private tableData: PeriodicElement[] = [
    {position: 1, name: 'Hydrogen', state: '進行中',  startDate: '2024-06-01', endDate1: '2024-06-08', operate: '編輯', result: '' },
    {position: 2, name: 'Helium', state: '尚未開始',  startDate: '2024-06-02', endDate1: '2024-06-09', operate: '編輯', result: '' },
    {position: 3, name: 'Lithium', state: '已結束',   startDate: '2024-06-03', endDate1: '2024-06-10', operate: '查看', result: '結果' },
    {position: 4, name: 'Beryllium', state: '已結束', startDate: '2024-06-04', endDate1: '2024-06-11', operate: '查看', result: '結果' },
    {position: 5, name: 'Boron', state: '已結束',  startDate: '2024-06-05', endDate1: '2024-06-12', operate: '編輯', result: '' },
  ];

  // --- 2. [Add/Add2頁面] 的暫存資料 (問卷精靈) ---
  private surveyData = {
    title: '',        // 問卷名稱
    description: '',  // 說明
    startDate: '',    // 開始日期
    endDate: '',      // 結束日期
    questions: [] as any[] // 題目列表
  };



  constructor() { }

  // ==============================
  //  方法區：Table (列表頁)
  // ==============================

  // 取得表格資料
  getTableData() {
    return this.tableData;
  }

  // 新增一筆資料到表格 (OnlyRead 發布時呼叫)
  addSurveyToTable(newSurvey: PeriodicElement) {
    this.tableData.push(newSurvey);
  }

  // ==============================
  //  方法區：Wizard (新增流程)
  // ==============================

  // [第一步 Add] 設定基本資料
  setBasicInfo(title: string, desc: string, start: string, end: string) {
    this.surveyData.title = title;
    this.surveyData.description = desc;
    this.surveyData.startDate = start;
    this.surveyData.endDate = end;
  }

  // [第二步 Add2] 設定題目 (修正：這就是你之前缺少的)
  setQuestions(questions: any[]) {
    this.surveyData.questions = questions;
  }

  // [預覽頁 OnlyRead] 取得題目 (修正：這就是報錯的原因)
  getQuestions() {
    return this.surveyData.questions;
  }

  // [預覽頁 OnlyRead] 取得所有暫存資料 (包含標題、日期)
  getSurveyData() {
    return this.surveyData;
  }
}

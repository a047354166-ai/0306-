import {AfterViewInit, ApplicationConfig, Component, ViewChild} from '@angular/core';
import {MatPaginator, MatPaginatorModule} from '@angular/material/paginator';
import {MatTableDataSource, MatTableModule} from '@angular/material/table';
import {MatIconModule} from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { Router } from '@angular/router';
import { QuestionService } from '../../service/question.service'; // 路徑請依你專案為主
export const appConfig: ApplicationConfig = {
  providers: [
    provideAnimationsAsync() // <--- 加入這個提供者
  ]
};
@Component({
  selector: 'app-front-table',
  imports: [MatPaginatorModule, MatTableModule, MatIconModule, FormsModule, CommonModule],
  templateUrl: './front-table.component.html',
  styleUrl: './front-table.component.scss'
})
export class FrontTableComponent implements AfterViewInit {
  displayedColumns: string[] = ['position', 'name', 'state', 'start', 'end', 'fillIn'];
  // 這裡引用下方的 ELEMENT_DATA
 dataSource = new MatTableDataSource<PeriodicElement>(ELEMENT_DATA);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  // 綁定輸入框的三個變數
  inputData: string = '';
  startDate: string = '';
  endDate: string = '';

  constructor(
    private questionService: QuestionService,
    private router: Router
  ) {}

  ngOnInit() {
    // 1. 先處理假資料的動態狀態
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const todayStr = `${yyyy}-${mm}-${dd}`;

    const updatedDummyData = ELEMENT_DATA.map(item => {
      if (todayStr < item.start) {
        item.state = '未開始';
      } else if (todayStr > item.end) {
        item.state = '完成';
      } else {
        item.state = '進行中';
      }
      return item;
    });

    // 2. 從 Service 取得新儲存的問卷資料
    const newSurveys = this.questionService.getTableData();

    // ⭐️ 新增這段：把 Service 拿來的資料，轉換成本地 PeriodicElement 規定的格式
    // 使用 any 避開 Service 型別衝突，並兼容各種可能的欄位名稱
    const formattedNewSurveys: PeriodicElement[] = newSurveys.map((item: any) => ({
      position: item.position,
      name: item.name,
      state: item.state || '未開始',
      start: item.start || item.startDate || '', // 兼容不同命名
      end: item.end || item.endDate || item.endDate1 || '', // 兼容不同命名
      fillIn: item.fillIn || '填寫' // 如果沒有就補上預設文字
    }));

    // 3. 將假資料與「格式化後」的新資料合併
    const allData = [...updatedDummyData, ...formattedNewSurveys];

    // 4. 將合併後的資料丟給 table，這次就不會報錯了！
    this.dataSource.data = allData;
    // 覆寫預設的過濾邏輯
    this.dataSource.filterPredicate = (data: PeriodicElement, filter: string) => {
      // 1. 將傳進來的 JSON 字串轉回物件
      const searchTerms = JSON.parse(filter);

      // 2. 檢查名稱 (如果沒有輸入，就視為通過；有輸入則轉小寫比對)
      const matchName = !searchTerms.name ||
                        data.name.toLowerCase().includes(searchTerms.name.toLowerCase());

      // 3. 檢查開始日期 (篩選出資料的 start >= 搜尋的 startDate)
      const matchStart = !searchTerms.start || data.start >= searchTerms.start;

      // 4. 檢查結束日期 (篩選出資料的 end <= 搜尋的 endDate)
      const matchEnd = !searchTerms.end || data.end <= searchTerms.end;

      // 三個條件都必須符合 (AND 邏輯) 才顯示該筆資料
      return matchName && matchStart && matchEnd;
    };
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }

  // 新增這個方法：當開始日期改變時自動計算結束日期
  onStartDateChange(newStartDate: string) {
    if (!newStartDate) return; // 如果清空了日期，就不執行

    // 1. 將字串轉換為 JavaScript 的 Date 物件
    const startDateObj = new Date(newStartDate);

    // 2. 加上 7 天 (setDate 會自動處理跨月、跨年的進位問題)
    startDateObj.setDate(startDateObj.getDate() + 7);

    // 3. 將計算後的 Date 物件轉回 'YYYY-MM-DD' 格式，好讓 <input type="date"> 可以正確顯示
    const year = startDateObj.getFullYear();
    // getMonth() 回傳 0-11，所以要加 1。padStart(2, '0') 是為了讓個位數前面補 0 (例如 9 -> 09)
    const month = String(startDateObj.getMonth() + 1).padStart(2, '0');
    const day = String(startDateObj.getDate()).padStart(2, '0');

    // 4. 將結果賦值給 endDate，畫面上就會自動填入了！
    this.endDate = `${year}-${month}-${day}`;

    // (選用) 如果你希望選完開始日期，自動填入結束日期後就直接觸發搜尋，可以把下面這行加上去：
    // this.search();
  }

  // ... (保留你原有的 search, clearSearch 等方法)
  // 按下搜尋圖示時觸發
  search() {
    // 將當下的搜尋條件打包成一個物件
    const filterValue = {
      name: this.inputData.trim(),
      start: this.startDate,
      end: this.endDate
    };

    // 因為 Material Table 的 filter 只吃字串，所以我們把它轉成 JSON 字串
    // 只要這裡一賦值，就會自動觸發上面的 filterPredicate
    this.dataSource.filter = JSON.stringify(filterValue);

    // 搜尋後若有分頁，切換回第一頁
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  // 實作清除搜尋按鈕
  clearSearch() {
    this.inputData = '';
    this.startDate = '';
    this.endDate = '';
    this.search(); // 清空變數後，重新觸發一次搜尋以還原表格
  }

  getStateColor(state: string): string {
    switch (state) {
      case '完成':
        return '#4caf50'; // 綠色 (Material Green)
      case '進行中':
        return '#2196f3'; // 藍色 (Material Blue)
      case '未開始':
        return '#9e9e9e'; // 灰色 (Material Gray)
      default:
        return '#000000'; // 預設黑色
    }
  }
  goToFillSurvey(element: any) {
    // 防呆機制：如果狀態不是「進行中」，就跳出提示並中斷執行
    if (element.state !== '進行中') {
      alert('此問卷目前非開放期間，無法填寫！');
      return;
    }

    console.log('準備填寫問卷：', element.name);

    // 實際跳轉邏輯
    this.router.navigate(['/fill-survey']);
  }
}

// 1. 定義介面
export interface PeriodicElement {
  name: string;
  position: number;
  state: string;
  start: string;
  end: string;
  fillIn: string; // <--- 新增欄位


} // <--- 修正：這裡必須加上大括號來結束 interface

export class IconOverviewExample {}

// 2. 定義資料 (放在 interface 之外)
const ELEMENT_DATA: PeriodicElement[] = [
  {position: 1, name: 'Hydrogen', state: '完成', start: '2026-03-01', end: '2026-03-08', fillIn: '填寫'},
  {position: 2, name: 'Helium', state: '完成', start: '2024-01-11', end: '2024-01-20', fillIn: '填寫'},
  {position: 3, name: 'Lithium', state: '未開始', start: '2024-01-21', end: '2024-01-30', fillIn: '填寫'},
  {position: 4, name: 'Beryllium', state: '進行中', start: '2024-02-01', end: '2024-02-10', fillIn: '填寫'},
  {position: 5, name: 'Boron', state: '完成', start: '2024-02-11', end: '2024-02-20', fillIn: '填寫'},
  {position: 6, name: 'Carbon', state: '未開始', start: '2024-02-21', end: '2024-02-28', fillIn: '填寫'},
  {position: 7, name: 'Nitrogen', state: '進行中', start: '2024-03-01', end: '2024-03-10', fillIn: '填寫'},
  {position: 8, name: 'Oxygen', state: '完成', start: '2024-03-11', end: '2024-03-20', fillIn: '填寫'},
  {position: 9, name: 'Fluorine', state: '未開始', start: '2024-03-21', end: '2024-03-30', fillIn: '填寫'},
  {position: 10, name: 'Neon', state: '進行中', start: '2024-03-31', end: '2024-04-10', fillIn: '填寫'},
  {position: 11, name: 'Sodium', state: '完成', start: '2024-04-11', end: '2024-04-20', fillIn: '填寫'},
  {position: 12, name: 'Magnesium', state: '未開始', start: '2024-04-21', end: '2024-04-30', fillIn: '填寫'},
  {position: 13, name: 'Aluminum', state: '進行中', start: '2024-05-01', end: '2024-05-10', fillIn: '填寫'},
  {position: 14, name: 'Silicon', state: '完成', start: '2024-05-11', end: '2024-05-20', fillIn: '填寫'},
  {position: 15, name: 'Phosphorus', state: '未開始', start: '2024-05-21', end: '2024-05-30', fillIn: '填寫'},
  {position: 16, name: 'Sulfur', state: '進行中', start: '2024-06-01', end: '2024-06-10', fillIn: '填寫'},
  {position: 17, name: 'Chlorine', state: '完成', start: '2024-06-11', end: '2024-06-20', fillIn: '填寫'},
  {position: 18, name: 'Argon', state: '未開始', start: '2024-06-21', end: '2024-06-30', fillIn: '填寫'},
  {position: 19, name: 'Potassium', state: '進行中', start: '2024-07-01', end: '2024-07-10', fillIn: '填寫'},
  {position: 20, name: 'Calcium', state: '完成', start: '2024-07-11', end: '2024-07-20', fillIn: '填寫'},
];



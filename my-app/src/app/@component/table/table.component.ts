import { ChangeDetectionStrategy, Component, ViewChild, AfterViewInit } from '@angular/core';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatCheckboxModule } from '@angular/material/checkbox'; // <--- 1. 新增匯入

import { QuestionService, PeriodicElement } from '../../service/question.service';
import { OnInit } from '@angular/core'; // <--- 2. 匯入 OnInit
import { CommonModule } from '@angular/common'; // <--- 1. 記得匯入這行
import { AuthService } from '../../@service/authservice.service';
import { Router } from '@angular/router';
// table.component.ts
import { AsyncPipe } from '@angular/common'; // 記得匯入 AsyncPipe

import { ChangeDetectorRef, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-table',
  standalone: true,
  imports: [
    MatTableModule,
    MatInputModule,
    MatFormFieldModule,
    MatDatepickerModule,
    FormsModule,
    MatIconModule,
    MatPaginatorModule,
    MatCheckboxModule,

    CommonModule
    , AsyncPipe,


  ],
  providers: [provideNativeDateAdapter()],
  changeDetection: ChangeDetectionStrategy.OnPush, // 注意：使用 OnPush 可能需要手動觸發變更偵測
  templateUrl: './table.component.html',
  styleUrl: './table.component.scss'
})
// *** 關鍵修改 2：加上 OnInit ***
export class TableComponent implements AfterViewInit, OnInit, OnDestroy {
  dataSource = new MatTableDataSource<PeriodicElement>([]);

  inputData: string = '';
  startDate: string | null = null;
  endDate: string | null = null;

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  // 1) 統一欄位管理（不要用 getter）
  private readonly baseColumns = ['position', 'name', 'state', 'startDate', 'endDate1', 'operate', 'result'];
  displayedColumns: string[] = this.baseColumns;

  // 2) 用本地狀態讓 template 好控制
  isLoggedIn = false;

  private sub = new Subscription();

  constructor(
    public authService: AuthService,
    private router: Router,
    private questionService: QuestionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    // A) 監聽登入狀態：更新欄位 + 觸發 OnPush 變更
    this.sub.add(
      this.authService.isLoggedIn$.subscribe(v => {
        this.isLoggedIn = v;
        this.displayedColumns = v ? ['delete', ...this.baseColumns] : this.baseColumns;
        this.cdr.markForCheck();
      })
    );

    // B) 載入資料 + 重算狀態
    let data = this.questionService.getTableData();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    data = data.map(item => {
      const start = new Date(item.startDate);
      const end = item.endDate1 ? new Date(item.endDate1) : null;
      start.setHours(0,0,0,0);
      if (end) end.setHours(0,0,0,0);

      let newState = item.state;

      if (end) {
        if (today < start) newState = '尚未開始';
        else if (today >= start && today <= end) newState = '進行中';
        else newState = '已結束';
      }

      return { ...item, state: newState };
    });

    this.dataSource.data = data;
    this.cdr.markForCheck();
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;

    this.dataSource.filterPredicate = (data: PeriodicElement, filter: string) => {
      let searchTerms: any;
      try { searchTerms = JSON.parse(filter); } catch { return true; }

      // 文字比對：避免 result 為 undefined 時爆掉
      const safe = (v: any) => (v ?? '').toString().toLowerCase();

      let textMatch = true;
      if (searchTerms.text) {
        const textFilter = searchTerms.text.toLowerCase();
        textMatch =
          safe(data.name).includes(textFilter) ||
          safe(data.position).includes(textFilter) ||
          safe(data.state).includes(textFilter) ||
          safe(data.operate).includes(textFilter) ||
          safe((data as any).result).includes(textFilter);
      }

      // 日期比對：若你的日期都是 YYYY-MM-DD，字串比大小可行；想更穩就轉 Date
      let dateMatch = true;
      const rowDate = data.startDate; // YYYY-MM-DD
      if (searchTerms.start && searchTerms.end) {
        dateMatch = rowDate >= searchTerms.start && rowDate <= searchTerms.end;
      } else if (searchTerms.start) {
        dateMatch = rowDate >= searchTerms.start;
      } else if (searchTerms.end) {
        dateMatch = rowDate <= searchTerms.end;
      }

      return textMatch && dateMatch;
    };
  }

  // 顯示已選取數量（用在刪除按鈕顯示/disable）
  get selectedCount(): number {
    return this.dataSource.data.filter(x => x.selected).length;
  }

  get canDelete(): boolean {
    return this.isLoggedIn && this.selectedCount > 0;
  }

  onSearch() {
    const filterConditions = {
      text: this.inputData ? this.inputData.trim() : '',
      start: this.startDate || '',
      end: this.endDate || ''
    };
    this.dataSource.filter = JSON.stringify(filterConditions);
    this.dataSource.paginator?.firstPage();
    this.cdr.markForCheck();
  }

  // 新增：清除篩選
  onReset() {
    this.inputData = '';
    this.startDate = null;
    this.endDate = null;
    this.dataSource.filter = '';
    this.dataSource.paginator?.firstPage();
    this.cdr.markForCheck();
  }

  deleteSelected() {
    if (!this.isLoggedIn) return;

    const selectedItems = this.dataSource.data.filter(item => item.selected);
    if (selectedItems.length === 0) return;

    const confirmDelete = confirm(`確定要刪除這 ${selectedItems.length} 筆資料嗎？`);
    if (!confirmDelete) return;

    this.dataSource.data = this.dataSource.data.filter(item => !item.selected);
    this.dataSource.paginator?.firstPage();
    this.cdr.markForCheck();
  }

  onStartDateChange(newDate: string) {
    this.startDate = newDate;

    if (newDate) {
      const dateObj = new Date(newDate);
      dateObj.setDate(dateObj.getDate() + 7);
      this.endDate = dateObj.toISOString().split('T')[0];
    } else {
      this.endDate = null;
    }
    this.cdr.markForCheck();
  }

  viewResult(element: any) {
    alert(`正在查看 ${element.name} 的詳細結果...`);
  }

  getStateColor(state: string): string {
    switch (state) {
      case '已結束': return '#4caf50';
      case '進行中': return '#2196f3';
      case '尚未開始':
      case '未開始': return '#9e9e9e';
      default: return '#000000';
    }
  }

  handleLogin() {
    if (!this.isLoggedIn) this.router.navigate(['/index']);
    else this.authService.toggleLogin();
  }
  // TableComponent 內新增
goCreate() {
  this.router.navigate(['/add']);  // 你的新增問卷頁路由
}
}

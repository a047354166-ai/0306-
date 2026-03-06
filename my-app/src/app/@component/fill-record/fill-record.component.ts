import { Component, ViewChild, AfterViewInit } from '@angular/core'; // 1. 加入 ViewChild, AfterViewInit
import { MatTableModule, MatTableDataSource } from '@angular/material/table'; // 2. 加入 MatTableDataSource
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator'; // 3. 加入 MatPaginator
import { FillRecordService } from '../../@service/fill-record.service';
import { Router } from '@angular/router';


export interface PeriodicElement {
  name: string;
  position: number;
  fillTime: string; // 新增填寫時間欄位
  look: string; // 新增查看欄位
  // 建議加上這些欄位以供結果頁使用
  // 補上這些欄位，讓資料更完整
  phone?: string;
  email?: string;
  age?: number;
  surveyTitle?: string;
  questions?: any[]; // 這裡存放題目與回答的結構，可以是陣列或物件，視實際需求而定
}

const ELEMENT_DATA: PeriodicElement[] = [
  {position: 1, name: 'Hydrogen', fillTime: '2024-06-01', look: '查看',phone: '0912345678',email: 'test@example.com',age: 25,surveyTitle: 'Hydrogen 問卷',questions: [
      { title: '範例題目', type: '單選題', answer: '選項A' },
      { title: '滿意度', type: '簡答題', answer: '很棒' }
    ]
  },
  {position: 2, name: 'Helium', fillTime: '2024-06-02', look: '查看'},
  {position: 3, name: 'Lithium', fillTime: '2024-06-03', look: '查看'},
  {position: 4, name: 'Beryllium', fillTime: '2024-06-04', look: '查看'},
  {position: 5, name: 'Boron', fillTime: '2024-06-05', look: '查看'},
  {position: 6, name: 'Carbon', fillTime: '2024-06-06', look: '查看'},
  {position: 7, name: 'Nitrogen', fillTime: '2024-06-07', look: '查看'},
  {position: 8, name: 'Oxygen', fillTime: '2024-06-08', look: '查看'},
  {position: 9, name: 'Fluorine', fillTime: '2024-06-09', look: '查看'},
  {position: 10, name: 'Neon', fillTime: '2024-06-10', look: '查看'},
  {position: 11,name: 'Hydrogen',fillTime: '2024-06-01',look: '查看',phone: '0912345678',email: 'test@example.com',age: 25,surveyTitle: 'Hydrogen 問卷',questions: [
      { title: '範例題目', type: '單選題', answer: '選項A' },
      { title: '滿意度', type: '簡答題', answer: '很棒' }
    ]
  },
];
@Component({
  selector: 'app-fill-record',
  imports: [MatTableModule, MatPaginatorModule], // 4. 加入 MatPaginatorModule
  templateUrl: './fill-record.component.html',
  styleUrl: './fill-record.component.scss'
})
export class FillRecordComponent implements AfterViewInit { // 5. 實作 AfterViewInit


  // 1. 這裡補上這一行定義
  displayedColumns: string[] = ['position', 'name', 'fillTime', 'look'];
  dataSource = new MatTableDataSource<PeriodicElement>([]);

  constructor(private fillRecordService: FillRecordService,
              private router: Router // 2. 注入 Router
  ) {
    // 1. 取得所有紀錄
  const allRecords = this.fillRecordService.getRecords();

  // 2. 進行排序：利用 sort 比較日期
  // b - a 會讓日期大的（新的）排在前面
  allRecords.sort((a, b) => {
    return new Date(b.fillTime).getTime() - new Date(a.fillTime).getTime();
  });

  // 3. 將排序後的資料賦值給 dataSource
  this.dataSource.data = allRecords;
  }
  // 7. 取得分頁器 DOM 的參考
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  // 8. 當視圖初始化完成後，將分頁器綁定給 dataSource
  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }

 viewDetail(element: PeriodicElement) {
  // 檢查一下傳過去的 element 是否包含 questions 等屬性
  console.log('正在傳送的資料:', element);

  this.router.navigate(['/survey-result'], {
    state: { data: element, isReadOnly: true } // 加入這個旗標，告訴結果頁這是唯讀的
  });

}
}

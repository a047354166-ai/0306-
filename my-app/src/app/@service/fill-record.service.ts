import { Injectable } from '@angular/core';

export interface PeriodicElement {
  position: number;
  name: string;
  fillTime: string;
  look: string;
}
@Injectable({
  providedIn: 'root'
})
export class FillRecordService {

  constructor() { }

  // 初始化一些假資料
  private records: PeriodicElement[] = [
    {position: 1, name: 'Hydrogen', fillTime: '2024-06-01', look: '查看'},
    {position: 2, name: 'Helium', fillTime: '2024-06-02', look: '查看'},
    {position: 3, name: 'Lithium', fillTime: '2024-06-03', look: '查看'},
    {position: 4, name: 'Beryllium', fillTime: '2024-06-04', look: '查看'},
    {position: 5, name: 'Boron', fillTime: '2024-06-05', look: '查看'},
    {position: 6, name: 'Carbon', fillTime: '2024-06-06', look: '查看'},
    {position: 7, name: 'Nitrogen', fillTime: '2024-06-07', look: '查看'},
    {position: 8, name: 'Oxygen', fillTime: '2024-06-08', look: '查看'},
    {position: 9, name: 'Fluorine', fillTime: '2024-06-09', look: '查看'},
    {position: 10, name: 'Neon', fillTime: '2024-06-10', look: '查看'},
  ];

  getRecords(): PeriodicElement[] {
    return this.records;
  }

  addRecord(newRecord: PeriodicElement) {
    this.records.push(newRecord);
  }
}

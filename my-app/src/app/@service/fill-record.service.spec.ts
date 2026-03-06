import { TestBed } from '@angular/core/testing';

import { FillRecordService } from './fill-record.service';

describe('FillRecordService', () => {
  let service: FillRecordService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FillRecordService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

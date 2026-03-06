import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SettimeoutComponent } from './settimeout.component';

describe('SettimeoutComponent', () => {
  let component: SettimeoutComponent;
  let fixture: ComponentFixture<SettimeoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SettimeoutComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SettimeoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

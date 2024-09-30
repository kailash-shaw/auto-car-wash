import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DailySummaryReportPage } from './daily-summary-report.page';

describe('DailySummaryReportPage', () => {
  let component: DailySummaryReportPage;
  let fixture: ComponentFixture<DailySummaryReportPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(DailySummaryReportPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

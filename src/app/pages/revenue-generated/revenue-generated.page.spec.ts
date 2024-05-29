import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RevenueGeneratedPage } from './revenue-generated.page';

describe('RevenueGeneratedPage', () => {
  let component: RevenueGeneratedPage;
  let fixture: ComponentFixture<RevenueGeneratedPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueGeneratedPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScanACarPage } from './scan-a-car.page';

describe('ScanACarPage', () => {
  let component: ScanACarPage;
  let fixture: ComponentFixture<ScanACarPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ScanACarPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

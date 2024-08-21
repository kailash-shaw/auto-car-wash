import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WashCompletedPage } from './wash-completed.page';

describe('WashCompletedPage', () => {
  let component: WashCompletedPage;
  let fixture: ComponentFixture<WashCompletedPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(WashCompletedPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

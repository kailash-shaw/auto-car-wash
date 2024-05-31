import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CarsQueuePage } from './cars-queue.page';

describe('CarsQueuePage', () => {
  let component: CarsQueuePage;
  let fixture: ComponentFixture<CarsQueuePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CarsQueuePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

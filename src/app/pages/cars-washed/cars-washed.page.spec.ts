import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CarsWashedPage } from './cars-washed.page';

describe('CarsWashedPage', () => {
  let component: CarsWashedPage;
  let fixture: ComponentFixture<CarsWashedPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CarsWashedPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

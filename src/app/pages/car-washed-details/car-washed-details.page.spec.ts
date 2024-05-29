import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CarWashedDetailsPage } from './car-washed-details.page';

describe('CarWashedDetailsPage', () => {
  let component: CarWashedDetailsPage;
  let fixture: ComponentFixture<CarWashedDetailsPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CarWashedDetailsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

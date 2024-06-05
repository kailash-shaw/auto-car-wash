import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CarSearchPage } from './car-search.page';

describe('CarSearchPage', () => {
  let component: CarSearchPage;
  let fixture: ComponentFixture<CarSearchPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CarSearchPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

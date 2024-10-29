import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductsRefreshmentsPage } from './products-refreshments.page';

describe('ProductsRefreshmentsPage', () => {
  let component: ProductsRefreshmentsPage;
  let fixture: ComponentFixture<ProductsRefreshmentsPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ProductsRefreshmentsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

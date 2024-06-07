import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WashTypePage } from './wash-type.page';

describe('WashTypePage', () => {
  let component: WashTypePage;
  let fixture: ComponentFixture<WashTypePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(WashTypePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

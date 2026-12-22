import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductDetailsAdditionalComponent } from './product-details-additional.component';

describe('ProductDetailsAdditionalComponent', () => {
  let component: ProductDetailsAdditionalComponent;
  let fixture: ComponentFixture<ProductDetailsAdditionalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductDetailsAdditionalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductDetailsAdditionalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

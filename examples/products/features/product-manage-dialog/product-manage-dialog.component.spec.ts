import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductManageDialogComponent } from './product-manage-dialog.component';

describe('ProductManageDialogComponent', () => {
  let component: ProductManageDialogComponent;
  let fixture: ComponentFixture<ProductManageDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductManageDialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductManageDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

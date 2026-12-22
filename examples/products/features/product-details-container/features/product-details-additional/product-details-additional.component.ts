import { Component, DestroyRef, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { tap } from 'rxjs';

import { FormErrorMessageModule } from '@controls/form-error-message';
import { AppInputNumberComponent } from '@controls/input-number';

import { PageViewMode } from '@common/page-view-mode.model';

import { Product } from '../../../../models';

import { MIN_MAX_VALIDATION_MESSAGE_CONFIG } from './configs';
import { ProductDetailsAdditionalFormService } from './services';
import { ProductDetailsAdditionalFormGroup, ProductDetailsAdditionalFormState } from './types';

@Component({
  selector: 'app-product-details-additional',
  standalone: true,
  imports: [AppInputNumberComponent, FormErrorMessageModule, FormsModule, ReactiveFormsModule],
  templateUrl: './product-details-additional.component.html',
  providers: [ProductDetailsAdditionalFormService],
})
export class ProductDetailsAdditionalComponent implements OnInit {
  @Input({ required: true }) set productData(value: Pick<Product, 'timeoutInMinutes'> | null) {
    if (value) {
      this.formService.patchProductDetailsAdditionalFormValue(value);
    }
  }

  @Input({ required: true }) set viewMode(value: PageViewMode | null) {
    if (value) {
      this._viewMode = value;

      // Create mode has no entity to patch, so the initial form state is emitted for change tracking
      if (value === PageViewMode.Create) {
        this.emitFormState();
      }

      if (value === PageViewMode.View) {
        this.formService.disableFormControls();
      } else {
        this.formService.enableFormControls();
      }
    }
  }
  get viewMode(): PageViewMode {
    return this._viewMode;
  }
  private _viewMode: PageViewMode = PageViewMode.View;

  @Output() formStateUpdated = new EventEmitter<ProductDetailsAdditionalFormState>();

  protected readonly form: ProductDetailsAdditionalFormGroup = this.formService.form;
  protected readonly validationConfig = MIN_MAX_VALIDATION_MESSAGE_CONFIG;

  constructor(
    private readonly formService: ProductDetailsAdditionalFormService,
    private readonly destroyRef: DestroyRef
  ) {}

  ngOnInit() {
    this.form.valueChanges
      .pipe(
        tap(() => this.emitFormState()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  get isViewMode(): boolean {
    return this.viewMode === PageViewMode.View;
  }

  private emitFormState(): void {
    this.formStateUpdated.emit({
      value: this.form.getRawValue(),
      valid: this.form.valid,
      dirty: this.form.dirty,
    });
  }
}

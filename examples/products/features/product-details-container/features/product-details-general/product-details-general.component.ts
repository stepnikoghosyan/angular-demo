import { CommonModule } from '@angular/common';
import { Component, DestroyRef, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { tap } from 'rxjs';

import { provideComponentStore } from '@ngrx/component-store';
import { InputTextModule } from 'primeng/inputtext';

import { ButtonComponent } from '@controls/buttons/button';
import { AppCalendarComponent } from '@controls/calendar';
import {
  FormErrorMessageModule,
  ValidationMessageConfig,
  ValidationMessageType,
} from '@controls/form-error-message';
import { HistoryComponent } from '@controls/history';
import { AppSelectComponent } from '@controls/select';

import { PageViewMode } from '@common/page-view-mode.model';
import { Permissions, PermissionsDirective } from '@common/permissions';

import { Product } from '../../../../models';

import { ProductDetailsFormService } from './services';
import { PRODUCT_DETAILS_GENERAL_STATE_PROVIDER, ProductDetailsGeneralStore } from './state';
import { ProductDetailsFormGroup, ProductDetailsFormState } from './types';

@Component({
  standalone: true,
  selector: 'app-product-details-general',
  templateUrl: './product-details-general.component.html',
  styleUrls: ['./product-details-general.component.scss'],
  imports: [
    CommonModule,
    HistoryComponent,
    ReactiveFormsModule,
    AppCalendarComponent,
    InputTextModule,
    ButtonComponent,
    PermissionsDirective,
    AppSelectComponent,
    FormsModule,
    FormErrorMessageModule,
  ],
  providers: [
    ProductDetailsFormService,
    PRODUCT_DETAILS_GENERAL_STATE_PROVIDER,
    provideComponentStore(ProductDetailsGeneralStore),
  ],
})
export class ProductDetailsGeneralComponent implements OnInit {
  @Input({ required: true }) set productData(
    value: Pick<
      Product,
      | 'description'
      | 'categoryCode'
      | 'categoryName'
      | 'createdDate'
      | 'modifiedDate'
      | 'modifiedBy'
      | 'activationDate'
      | 'terminationDate'
      | 'timeoutInMinutes'
    > | null
  ) {
    this.store.setProductData(value);
    if (value) {
      this.formService.patchProductDetailsFormValue(value);
    }
  }

  @Input({ required: true }) set viewMode(value: PageViewMode | null) {
    if (value) {
      this.store.setMode(value);

      // Create mode has no entity to patch, so the initial form state is emitted for change tracking
      if (value === PageViewMode.Create) {
        this.emitFormState();
      }
    }
  }

  @Output() formStateUpdated = new EventEmitter<ProductDetailsFormState>();

  protected readonly createdDate$ = this.store.createdDate$;
  protected readonly modifiedDate$ = this.store.modifiedDate$;
  protected readonly modifiedBy$ = this.store.modifiedBy$;
  protected readonly selectOptions$ = this.store.categoriesForSelect$;
  protected readonly showHistory$ = this.store.showHistory$;
  protected readonly isViewMode$ = this.store.isViewMode$;

  protected readonly form: ProductDetailsFormGroup = this.formService.form;

  protected readonly PERMISSIONS = Permissions;

  protected readonly validationMessageConfig: ValidationMessageConfig = {
    moreThanStartDate: {
      type: ValidationMessageType.Text,
      value: '"Termination Date" should be after "Activation Date"',
    },
  };

  constructor(
    private readonly store: ProductDetailsGeneralStore,
    private readonly formService: ProductDetailsFormService,
    private readonly destroyRef: DestroyRef
  ) {}

  ngOnInit(): void {
    this.form.valueChanges
      .pipe(
        tap(() => this.emitFormState()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  protected setTerminationDate(shiftInYears: number): void {
    this.store.updateTerminationDateFormControlEffect({ shiftInYears });
  }

  private emitFormState(): void {
    this.formStateUpdated.emit({
      value: this.form.getRawValue(),
      valid: this.form.valid,
      dirty: this.form.dirty,
    });
  }
}

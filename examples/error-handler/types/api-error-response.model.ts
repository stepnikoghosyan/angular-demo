export interface ApiValidationError {
  attemptedValue: any | null;
  customState: any | null;
  errorCode: any | null;
  errorMessage: string | null;
  formattedMessagePlaceholderValues: any | null;
  propertyName: string | null;
  severity: number;
}

export interface ApiErrorResponse {
  statusCode: number;
  detail?: string;
  errors?: ApiValidationError[];
}

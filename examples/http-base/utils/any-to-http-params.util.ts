import { HttpParams } from '@angular/common/http';

export function anyToHttpParams(obj?: { [key: string]: any }): HttpParams {
  let param = new HttpParams();

  if (!obj) {
    return param;
  }

  for (const key in obj) {
    // Array is sent to API like this: propertyName1=value1&propertyName1=value2&propertyName1=value3
    // If array is empty => removes it from query params
    // If array item is null or undefined => removes it from array
    if (obj[key] && Array.isArray(obj[key])) {
      param = appendArrayToHttpParams(param, key, obj[key]);
    } else if (obj[key] || obj[key] === '0' || obj[key] === false || obj[key] === 'false') {
      param = param.set(key, obj[key]);
    }
  }

  return param;
}

function appendArrayToHttpParams(params: HttpParams, underKey: string, array?: any[]): HttpParams {
  if (!array || !array.length) {
    return params;
  }

  const arrayNotNullValues = array.filter((val) => val !== null && val !== undefined);
  if (!arrayNotNullValues.length) {
    return params;
  }

  let newParams = params;

  arrayNotNullValues.forEach((value) => {
    newParams = newParams.append(underKey, value);
  });

  return newParams;
}

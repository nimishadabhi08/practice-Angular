import { Injectable } from '@angular/core';

@Injectable()
export class PrinterUtility {
  constructor() { }

  public isExpiredIn30Days(expirationDate: string): boolean {
    const objExpirationDate = new Date(expirationDate);
    const compareDate = new Date();
    compareDate.setDate(compareDate.getDate() + 30);
    if (objExpirationDate < compareDate) {
      return true;
    }

    return false;
  }

  public getPurchasePrice(value: any): number {
    if (Number.isInteger(value))
      return value;
    else
      return value.toFixed(2);
  }

  public formatMB(mb: number): string | number {
    const size = mb * 1024 * 1024;
    const sizes = [' (Bytes)', ' (KiB)', ' (MiB)', ' (GiB)', ' (TiB)', ' (PiB)', ' (EiB)', ' (ZiB)', ' (YiB)'];

    for (let i = 1; i < sizes.length; i++) {
      if (size < Math.pow(1024, i)) {
        return (Math.round((size / Math.pow(1024, i - 1)) * 100) / 100) + sizes[i - 1];
      }
    }

    return size;
  }

}
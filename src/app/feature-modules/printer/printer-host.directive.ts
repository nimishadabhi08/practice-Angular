import { Directive, ViewContainerRef } from '@angular/core';

@Directive({
  selector: '[appPrinterHost]'
})
export class PrinterHostDirective {

  constructor(
    public viewContainerRef: ViewContainerRef
  ) { }

}

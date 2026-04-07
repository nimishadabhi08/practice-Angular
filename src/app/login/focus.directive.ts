import { AfterContentChecked, AfterViewInit, Directive, ElementRef, Input } from "@angular/core";

@Directive({
    selector: 'input[autofocus]'
})
export class FocusDirective implements AfterViewInit, AfterContentChecked {
    @Input('autofocus') private autofocus: boolean = false;

    constructor(public element: ElementRef<HTMLElement>) {}

    ngAfterViewInit(): void {
        if (this.autofocus) {
            this.element.nativeElement.focus();
        }
    }

    ngAfterContentChecked(): void {
        
    }
}
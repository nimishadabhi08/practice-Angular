import { Component, Input, Output, EventEmitter, AfterViewChecked } from '@angular/core';

@Component({
    selector: 'copy-to-clipboard-modal',
    templateUrl: './copy-to-clipboard-modal.template.html',
    styleUrls: ['.././loader/loader.style.scss']
})

export class CopyToClipboardModal implements AfterViewChecked {
    @Input() Show = false;
    @Input() Message = '';
    @Input() MessageHeader = '';
    @Input() TextToCopy = '';
    @Input() MessageIsHTML: boolean = false;
    @Input() NoteCreator: string;
    @Input() NoteDate: string;

    @Output() copy: EventEmitter<boolean> = new EventEmitter<boolean>();
    @Output() cancel: EventEmitter<boolean> = new EventEmitter<boolean>();
    top: any = scrollY;

    constructor() {}

    ngAfterViewChecked(): void {
        if (this.Show) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'initial';
        }
    }

}

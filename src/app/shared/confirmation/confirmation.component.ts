import { Component, Input, Output, EventEmitter, AfterViewChecked } from '@angular/core';
import md from 'markdown-it';

@Component({
  selector: 'app-confirmation',
  templateUrl: './confirmation.template.html',
  styleUrls: ['.././loader/loader.style.scss']
})

export class ConfirmationComponent implements AfterViewChecked {
  @Input() Show = false;
  @Input() Message = '';
  @Input() MessageHeader = '';
  @Input() Id = '';
  @Input() WithoutCancel: boolean = false;
  @Input() MessageIsHTML: boolean = false;
  @Input() NoteCreator: string;
  @Input() NoteDate: string;
  @Input() ShowUpOnceADay: string;
  @Input() height: string = "";
  @Input() isDelete: boolean = false;
  @Output() confirm: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() cancel: EventEmitter<boolean> = new EventEmitter<boolean>();
  top: any = scrollY;

  constructor() { }

  ngAfterViewChecked(): void {
    if (this.Show) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'initial';
    }
  }
  renderMarkdownToHtml(content) {
    if (content) {
      const markdown = md();
      // Check if markdown, very simple check here.
      if (content.includes('<span id="markdown" style="display:none">')) {
        const rendered = markdown.render(content
          .replace(/<\/p>/g, '\n')
          .replace(/<.*?>/g, '')
          .replace(/(\[*.+\]\(*.+\))/g, '\n$1\n')
        );
        return rendered;
      }
      else {
        return content;
      }
    }
    return "";
  }
}

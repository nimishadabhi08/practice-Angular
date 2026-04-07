import { Component, OnInit, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

import { ObjectNote } from '../models/object-note.model';
import { SharedService } from '../shared.service';
import md from 'markdown-it';
import { LoaderService } from '../../components/loader/loader.service';

declare let moment: any;

@Component({
  selector: 'detailed-notes',
  templateUrl: './detailed-notes.component.html'
})

export class DetailedNotesComponent implements OnInit {
  constructor(
    private sharedService: SharedService,
    private loader: LoaderService,
    private sanitizer: DomSanitizer,
  ) { }

  detailedNotes: ObjectNote[];
  moment = moment;

  ngOnInit() {

  }

  getDetailedNotes(itemId, clietnId, itemType) {
    this.detailedNotes = [];
    this.loader.show();
    this.sharedService.getDetailedNotes(itemId, clietnId, 'View', itemType)
      .subscribe(response => {
        if (response) {
          this.detailedNotes = response;
        }
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  renderMarkdownToHtml(content) {
    if (content == null)
      content = "";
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
}

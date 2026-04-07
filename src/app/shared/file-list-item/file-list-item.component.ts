import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { FileOpenSelectionComponent } from '../../shared/file-open-selection/file-open-selection.component'
import { SharedService } from '../shared.service';

@Component({
  selector: 'file-list-item',
  templateUrl: './file-list-item.component.html',
  styleUrls: ['./file-list-item.component.scss']
})
export class FileListItemComponent implements OnInit {
  @Input() public object: any;
  @Input() public objectType: any;
  @Input() public isPublic: boolean = false;
  @Input() public showFileTitle: boolean = true;
  @Output() public downloadFileEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() public navigateToO365Event: EventEmitter<any> = new EventEmitter<string>();
  @ViewChild('fileOpenSelection', { static: true }) fileOpenSelection: FileOpenSelectionComponent;
  @Input() public documentOpenLink: any = '';
  isdocumentOpenLink: boolean = false;
  constructor(private sharedService: SharedService, public router: Router) { }
  choice: any='';
  ngOnInit() {
    if (this.isPublic == false) {
      this.sharedService.getFileOpenSelection().subscribe(response => {
        if (response) {
          if (response['Login'] == 'Failed') {
            this.router.navigate(['/login']);
          }
          else {
            this.choice = response.Choice;
          }
        }
      }, error => {
        console.log('error', error);
      });
    }
    else {
      this.choice = "download";
    }
  }

  public downloadFile(object: any) {
    this.downloadFileEvent.emit(object);
  }

  public navigateToO365(link: string) {
    this.navigateToO365Event.emit(link);
  }

  openSelectionModal(item, event?) {
    if (event)
      event.preventDefault();

    this.isdocumentOpenLink = true;
    this.fileOpenSelection.show(item);
  }

  public getSizeText(size: number): string {
    if (size == null) {
      return '';

    }
    if (size / 1024 >= 1024) {
      if (parseInt((size / 1024 / 1024).toString()) == parseFloat((size / 1024 / 1024).toString())) {
        return '(' + parseInt((size / 1024 / 1024).toString()) + ' MB)';
      }
      return '(' + parseFloat((size / 1024 / 1024).toString()).toFixed(2) + ' MB)';
    } else {
      return '(' + (size / 1024).toFixed(0) + ' KB)';
    }

  }

  getUrl() {
    if (!this.isdocumentOpenLink)
      return this.documentOpenLink;
  }
}

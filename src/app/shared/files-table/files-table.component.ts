import { Component, OnInit, Input, Output, EventEmitter, ViewChild, AfterContentChecked } from '@angular/core';
import { AppConfig } from '../../app.config';
declare let moment: any;
import { SharedService } from '../../shared/shared.service';
import { Router } from '@angular/router';
import { FileOpenSelectionComponent } from '../../shared/file-open-selection/file-open-selection.component'
import { Utilities } from '../../services/utilities';
import { GeneralDisabledFeatures } from '../models/enums/general-disabled-features.enum';
import Swal from 'sweetalert2';
import { DateFormatService } from '../../services/date-format.service';

@Component({
  selector: 'files-table',
  templateUrl: './files-table.component.html',
  styleUrls: ['./files-table.component.scss']
})
export class FilesTableComponent implements OnInit, AfterContentChecked {
  moment = moment;

  @Input() public isPublic: true;
  @Input() public folder: any;
  @Input() public dateFormatForMoment: string;
  @Output() public navigateToO365Event: EventEmitter<string> = new EventEmitter<string>();
  @Output() public onDownloadPublicFile: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('fileOpenSelection', { static: true }) fileOpenSelection: FileOpenSelectionComponent;
  config: any;
  downloadfile: boolean = false;
  private baseURL = '';

  constructor(
    private _config: AppConfig,
    protected sharedService: SharedService,
    public router: Router,
    private utilities: Utilities,
    private _dateFormatService: DateFormatService
  ) {
    this.config = _config.getConfig();
    this.baseURL = this.config.rootURL;
  }

  ngOnInit() {
    const currentUserStr = localStorage.getItem('current_user');
    if (currentUserStr) {
      const currentUser = JSON.parse(currentUserStr);
      if (currentUser && currentUser.GeneralDisabledFeatures.includes('DisplayInBrowser')) {
        this.downloadfile = true;
      }
    }
  }

  ngAfterContentChecked() {
    // Only show non deleted files
    if (this.folder) {
      this.folder.Files = this.folder.Files.filter(f => f.Deleted === false);
    }
  }

  public parseFileSize(_size: string) {
    let size = +_size;
    let pow = 1;
    const units = ['Byte', 'KB', 'MB', 'GB'];

    while (size >= 1024) {
      size = size / 1024;
      pow++;
    }

    // round to two decimals
    size = Math.round(size * 100) / 100;

    return size.toString() + units[pow - 1];
  }

  navigateToO365(link: string) {
    this.navigateToO365Event.emit(link);
  }

  openSelectionModal(item) {
    this.fileOpenSelection.show(item);
  }

  downloadFile(item) {
    const url = '/portal3/ajax-updates/?rID=FolderFileObject&FolderFileID=' + item.FolderFileID;
    window.open(url, '_blank');
  }

  downloadPublicFile(item) {
    this.onDownloadPublicFile.emit(item);
  }

  InoutClick(item) {
    var html = item.InOutNotes + "<br><br><pre>" + moment(item.InOutDatetime).format(this.dateFormatForMoment) + "<pre>";
    Swal.fire({
      icon: 'info',
      html: html,
      showCloseButton: true,
      showCancelButton: true,
    })
  }

  getPublicThumbnail(thumbNail) {
    var parts = thumbNail.split("?");
    return (parts && parts.length > 1) ? '/api/portal4/public/?' + parts[1] : '';
  }

  view(item) {
    const url = '/portal3/ajax-updates/?rID=FolderFileObject&FolderFileID=' + item.FolderFileID + '&Type=View';
    window.open(url, '_blank');
  }

  download(item) {
    const url = '/portal3/ajax-updates/?rID=FolderFileObject&FolderFileID=' + item.FolderFileID + '&Type=Download';
    window.open(url, '_blank');
  }

  isImagePDF(contentType: string): boolean {
    if (contentType.startsWith('image/') || contentType === 'application/pdf')
    return true;
  }

}


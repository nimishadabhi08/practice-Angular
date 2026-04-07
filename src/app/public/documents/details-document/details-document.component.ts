
import {
  Component,
  OnInit, ViewChild, ElementRef, ChangeDetectorRef, Injector, ViewEncapsulation
} from '@angular/core';

import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { Utilities } from '../../../services/utilities';
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { KEYS } from '../../../services/keys';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { PortalListingBase } from '../../../portal/base-classes/portal-listing-base';
import { BsModalService } from 'ngx-bootstrap/modal';
import { PublicService } from '../../public.service';
import { finalize, take } from 'rxjs/operators';
import { Subscription, timer } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AppConfig } from '../../../app.config';
import { SharedService } from '../../../shared/shared.service';
import { DomSanitizer } from '@angular/platform-browser';
import { Helpers } from '../../../core/helpers/customHelpers';

declare let moment: any;

@Component({
  selector: 'app-public-details-document',
  templateUrl: './details-document.component.html',
  styleUrls: ['../../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})

export class DetailsDocumentComponent implements OnInit {

  private paramsSub: Subscription;
  documentId: string = "";
  ClientID: any = 0;

  loading: boolean;
  isPublicPasswordRequired: boolean;
  isEncryptionKeyRequired: boolean;
  isGlobalPublicPasswordRequired: boolean;
  isError: boolean;
  errorMessage: any;
  document: any = null;

  dateFormatForMoment: string = "M/D/YYYY";
  showFileRevisions: boolean = false;
  displayFileRevisions: boolean = false;
  FileRevisions = [];

  moment = moment;

  notes: any = null;
  showRevision: boolean = false;
  revisedText: any;
  showRevisedText: boolean = false;
  folderValue: any;
  activeFolderTab: string = 'list';

  showDiv: boolean = true;

  templateTabs: any[] = [];
  isTemplateTab: boolean = false;
  templateTabId: any;
  activeTabId: any;
  documentOpenLink: any;
  constructor(config: AppConfig,
    private storageManager: LocalStoreManager,
    el: ElementRef,
    router: Router,
    private cdref: ChangeDetectorRef,
    protected utilities: Utilities,
    private service: PublicService,
    private toastr: ToastrService,
    private translate: TranslateService,
    private sharedService: SharedService,
    private sanitizer: DomSanitizer,
    private route: ActivatedRoute) {

    this.paramsSub = route.queryParams.subscribe(params => {
      this.documentId = params['Data'] ? params['Data'] : "";
    });
  }

  ngOnInit() {
    this.getObjectDetails();
  }

  public async getObjectDetails(isSubmit = false) {
    try {

      this.loading = true;

      const response = await this.service.getPublicObject("Document", this.documentId).toPromise();

      this.document = response;

      if (response.Success === false) {
        this.loading = false;

        if (isSubmit)
          this.toastr.error(response.Message);

        if (response.hasOwnProperty("GlobalPublicPassword")) {
          this.isGlobalPublicPasswordRequired = true;
        }
        else if (response.hasOwnProperty("EncryptionKey")) {
          this.isEncryptionKeyRequired = true;
        }
        else if (response.hasOwnProperty("PublicPassword")) {
          this.isPublicPasswordRequired = true;
        }

      }
      else {
        this.isEncryptionKeyRequired = false;
        this.isPublicPasswordRequired = false;
        this.isGlobalPublicPasswordRequired = false;
        this.handleDocumentResponse(response);
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingPublicDocError'));
      throw error;
    } finally {
      this.loading = false;
    }
  }

  async handleDocumentResponse(response: any, val?: any) {
    if (response) {
      if (response.Error) {
        this.isError = true;
        this.errorMessage = response.Error;
      } else {
        this.document = response;
        this.isError = false;
        this.generateDocumentOpenLink(this.document);
        localStorage.setItem('userID', this.document.UserID);

        this.changeDocTitle();
        this.document.Doc = (this.document.Doc == null || this.document.Doc == 'null') ? '' : this.document.Doc;

        if (this.document.FilesRevisionCount > 0 && !this.document.FileDeleted)
          this.showFileRevisions = true;
        else
          this.showFileRevisions = false;

        const generalTab = document.getElementById('tab-General-detail');
        const generalTabContent = document.getElementById('tab-General');
        if (generalTab && generalTabContent) {
          generalTab.className = 'nav-link active';
          generalTabContent.className = 'tab-pane show active';
        }

        if (this.document.Tabs) {
          this.document.Tabs.filter(x => {
            if (document.getElementById('tab-' + x.TabName)) {
              document.getElementById('tab-' + x.TabName).className = 'tab-pane';
            }

            if (x.TabName == 'Folders')
              this.getFolders();
          });

          this.templateTabs = this.document.Tabs.filter(x => x.TabType === 'Templates');
          this.document.Tabs = this.document.Tabs.filter(x => x.TabType !== 'Templates');
        }

        this.sharedService.setTitle(response.HTMLTitle);

        //this.getFileRevisions(response);
        //this.getNotesRevisions(response);
      }

    }
  }

  changeDocTitle() {
    const index = this.document.Title.indexOf('-');
    this.document.Title = this.document.Title.substr(0, index - 1);
  }

  getFileRevisions(response) {
    if (response.FileRevisionURL) {
      
      this.service.getRevisions(response.FileRevisionURL)
        .subscribe(response => {
          if (response) {
            this.FileRevisions = response;
            if (this.FileRevisions.length > 0) {
              this.showFileRevisions = true;
            }
            
          }
        }, error => {
          console.log(error);
        });
    }
  }

  getNotesRevisions(response) {
    if (response.NotesRevisionURL) {

      this.service.getRevisions(response.NotesRevisionURL)
        .subscribe(response => {
          if (response) {
            this.notes = response;
          }
        }, error => {
          console.log(error);
        });
    }
  }

  onChange(val) {
    this.showRevisedText = true;
    this.revisedText = this.sanitizer.bypassSecurityTrustHtml(val);

    const successMessageList = document.querySelectorAll('.copySuccessMessage');
    successMessageList.forEach(i => {
      if (i && !i.classList.contains('d-none')) {
        i.classList.add('d-none');
      }
    });
  }

  downloadFile(document) {
    window.open(document.DownloadFileURL + "&ClientID=" + document.ClientID, '_blank');
  }

  downloadRevisionFile(item) {
    const url = item.v4Href + "&ClientID=" + this.document.ClientID;
    window.open(url, '_blank');
  }

  copyTextToClipboard(event, htmlString: string) {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = htmlString;

    const selBox = document.createElement('textarea');
    selBox.style.position = 'fixed';
    selBox.style.left = '0';
    selBox.style.top = '0';
    selBox.style.opacity = '0';
    selBox.value = wrapper.firstElementChild.innerHTML;
    document.body.appendChild(selBox);
    selBox.focus();
    selBox.select();
    document.execCommand('copy');
    document.body.removeChild(selBox);

    const clickedButton = event.target;
    const successMessage = clickedButton.nextElementSibling;
    successMessage.classList.remove('d-none');
  }

  getFolders() {
    this.loading = true;
    this.service.getFolders(
      'Document',this.documentId).subscribe(response => {
        if (response) {
          response.Folders = response.Folders.filter(x => !x.Deleted);
          response.Folders.map((folder) => {
            folder.Files.map((file) => {
              if (file.thumbNail) {
                file.thumbNail = this.service.API_URL + "/public/?rID=FolderFileThumbnailObject&FolderFileID=" + file.FolderFileID + "&Permalink=" + GlobalConstants.public.permalink
              }
            });
          });
          this.folderValue = response;
        }
        this.loading = false;
      }, error => {
        console.log('error: ', error);
        this.loading = false;
      });
  }



  expandAll() {
    this.showDiv = !this.showDiv;
  }

  expandSingle(i) {
    const folder = document.getElementById(`name_${i}`);
    folder.style.display = folder.style.display == 'block' ? 'none' : 'block';
  }

  downloadFolderFile(item) {
    this.service.downloadFolderFile(this.document.DocumentID, item.FolderID, item.FolderFileID, this.document.ClientID, item.FileName, "Document")
    //window.open(url, '_self');
  }

  templateTab(tabId) {
    this.activeTabId = tabId;
  }

  /**
   * Checks if the content is markdown and renders it properly when that is the case.
   * 
   * @param content is the content to be checked and parsed if contains markdown content.
   * @returns the rendered content
   */
  renderMarkdownToHtml(content) {
    return Helpers.renderMarkdownToHtml(content);
  }

  getIcon(record) {
    if (record) {
      let icon = record.itemImage || record.img || record.icon;
      if (icon) {
        if (icon.indexOf("fa ") > -1 || icon.indexOf("fas ") > -1 || icon.indexOf("far ") > -1) {
          return icon;
        } else {
          return "fa " + icon;
        }
      }
    }
    return "";
  }

  generateDocumentOpenLink(document) {
    this.documentOpenLink = document.DownloadFileURL + "&ClientID=" + document.ClientID;
  }
}

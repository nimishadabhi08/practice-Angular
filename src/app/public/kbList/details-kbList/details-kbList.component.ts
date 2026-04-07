
import {
  Component,
  OnInit, ViewChild, ElementRef, ChangeDetectorRef, Injector, ViewEncapsulation
} from '@angular/core';

import { Utilities } from '../../../services/utilities';
import { PublicService } from '../../public.service';
import { Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AppConfig } from '../../../app.config';
import { SharedService } from '../../../shared/shared.service';
import { DomSanitizer } from '@angular/platform-browser';
import { Helpers } from '../../../core/helpers/customHelpers';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../../components/loader/loader.service';
declare let moment: any;

@Component({
  selector: 'app-public-details-kb',
  templateUrl: './details-kbList.component.html',
  styleUrls: ['../../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})

export class DetailsKbListComponent implements OnInit {

  private paramsSub: Subscription;
  kbId: string = "";
  ClientID: any = 0;

  loading: boolean;
  isGlobalPublicPasswordRequired: boolean;
  isEncryptionKeyRequired: boolean;
  isPublicPasswordRequired: boolean;
  isError: boolean;
  errorMessage: any;

  dateFormatForMoment: string = "M/D/YYYY";
  showFileRevisions: boolean = false;
  displayFileRevisions: boolean = false;
  FileRevisions = [];

  moment = moment;

  notes: any = null;
  showRevision: boolean = false;
  revisedText: any;
  showRevisedText: boolean = false;

  kb: any;
  kbValue: any;

  private readonly baseURL = this._config.config.rootURL;
  isHttp: boolean = false;

  bKBPermalink: boolean = false;
  KBPermalinkClientID: any = "";
  KBPermalinkKBID: any = "";
 templateTabs: any[] = [];
  isTemplateTab: boolean = false;
  templateTabId: any;
  activeTabId: any;
  folderValue: any;
  showDiv: boolean = true;
  activeFolderTab: string = 'list';
  documentOpenLink: any;

  constructor(config: AppConfig,
    private _config: AppConfig,
    private cdref: ChangeDetectorRef,
    protected utilities: Utilities,
    private service: PublicService,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private sanitizer: DomSanitizer,
    private helpers: Helpers,
    private route: ActivatedRoute,
    private translate: TranslateService,
    private loader: LoaderService) {


    this.paramsSub = route.params.subscribe(params => {

      this.KBPermalinkClientID = params['id'] ? params['id'] : 0;
      this.KBPermalinkKBID = params['kbid'] ? params['kbid'] : 0;

      if (this.KBPermalinkKBID != 0)
        this.bKBPermalink = true;
      else
        this.bKBPermalink = false;

      this.paramsSub = route.queryParams.subscribe(params => {
        this.kbId = params['Data'] ? params['Data'] : "";
      });

    })
    
  }

  ngOnInit() {
    this.getKbDetails();
  }

  /**
   * This function will make sure to call the required endpoint, if it is a Public Link or Permalink.
   */
  getKbDetails(isSubmit = false) {
    if (this.bKBPermalink === true) {
      this.getKBPermalink(isSubmit);
    }
    else {
      this.getObjectDetails(isSubmit);
    }
  }

  public async getObjectDetails(isSubmit = false) {
    try {

      this.loading = true;

      const response = await this.service.getPublicObject("KB", this.kbId).toPromise();

      this.kb = response;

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
        this.handleKbResponse(response);
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingKBDetailError'));
      throw error;
    } finally {
      this.loading = false;
    }
  }

  public async getKBPermalink(isSubmit = false) {
    try {

      this.loading = true;

      const response = await this.service.getKBPermalink(this.KBPermalinkClientID,this.KBPermalinkKBID).toPromise();

      this.kb = response;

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
        this.handleKbResponse(response);
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingKBDetailError'));
      throw error;
    } finally {
      this.loading = false;
    }
  }

  handleKbResponse(response: any, val?: any): any {
    if (response) {
      if (response.Error) {
        this.errorMessage = response.Error;
        this.isError = true;
      } else if (response.AccessDenied) {
        this.isError = true;
        this.errorMessage = response.Message;
      } else {
        this.isError = false;
        this.kb = response;
        this.generateDocumentOpenLink(this.kb);
        if (this.kb.FilesRevisionCount > 0 && !this.kb.FileDeleted)
          this.showFileRevisions = true;
        else
          this.showFileRevisions = false;

        this.kbValue = response;
        const re = new RegExp('^(http|https)://', 'i');
        this.kb.Link = this.kb.Link == 'null' || this.kb.Link == null ? '' : this.kb.Link;
        if (this.kb.Link) {
          const str = this.kb.Link;
          this.isHttp = re.test(str);
        }

        this.kb.Link2 = this.kb.Link ? this.isHttp ? this.kb.Link : `//${this.kb.Link}` : '';
        this.kb.KB = (this.kb.KB == null || this.kb.KB == 'null') ? "" : this.kb.KB

        const generalTab = document.getElementById('tab-General-detail');
        const generalTabContent = document.getElementById('tab-General');
        if (generalTab && generalTabContent) {
          generalTab.className = 'nav-link active';
          generalTabContent.className = 'tab-pane show active';
        }

        if (this.kb.Tabs) {
          this.kb.Tabs.filter(x => {
            if (document.getElementById('tab-' + x.TabName)) {
              document.getElementById('tab-' + x.TabName).className = 'tab-pane';
            }
          });

          if (!val) {
            const index = this.kb.Tabs.findIndex(x => x.TabName == 'General')
            if (index == -1) {
              if (document.getElementById('tab-General-detail')) {
                document.getElementById('tab-General-detail').className = 'nav-link active';
              }
              if (document.getElementById('tab-General')) {
                document.getElementById('tab-General').className = 'tab-pane show active';
              }
            }
          }
         this.templateTabs = this.kb.Tabs.filter(x => x.TabType === 'Templates');
          this.kb.Tabs = this.kb.Tabs.filter(x => x.TabType !== 'Templates');

        }
        this.sharedService.setTitle(response.HTMLTitle);
        //this.getFileRevisions(response);
        //this.getNotesRevisions(response);
      }
    }
  }

  showFile() {
    this.showFileRevisions = false;
    this.displayFileRevisions = true;
  }

  getFileRevisions(response) {
    if (response.FileRevisionURL) {
      
      this.service.getRevisions(response.FileRevisionURL)
        .subscribe(response => {
          if (response) {
            this.FileRevisions = response;
            if (this.FileRevisions.length > 0)
              this.showFileRevisions = true;
            else
              this.showFileRevisions = false;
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

  downloadFile(item) {
    window.open(item.DownloadFileURL + "&ClientID=" + item.ClientID, '_blank');
  }

  downloadRevisionFile(item) {
    const url = item.v4Href + "&ClientID=" + this.kb.ClientID;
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

  /**
   * Checks if the content is markdown and renders it properly when that is the case.
   * 
   * @param content is the content to be checked and parsed if contains markdown content.
   * @returns the rendered content
   */
  renderMarkdownToHtml(content) {
    return Helpers.renderMarkdownToHtml(content);
  }
 templateTab(tabId) {
    this.activeTabId = tabId;
  }


  getFolders() {
    this.loading = true;
    this.folderValue = null;
    this.service.getFoldersForView(this.KBPermalinkClientID, this.KBPermalinkKBID).subscribe(response => {
      if (response) {
        response.Folders = response.Folders.filter(x => !x.Deleted)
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


  setFolderTab(tab: 'list' | 'gallery') {
    this.activeFolderTab = tab;
  }

  generateDocumentOpenLink(kb) {
    this.documentOpenLink = kb.DownloadFileURL + "&ClientID=" + kb.ClientID;
  }

  downloadFolderFile(item) {
    this.service.downloadFolderFile(this.KBPermalinkKBID, item.FolderID, item.FolderFileID, this.KBPermalinkClientID, item.FileName, "KB")
    //window.open(url, '_self');
  }
}

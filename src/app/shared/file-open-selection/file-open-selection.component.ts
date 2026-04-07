import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { AppConfig } from '../../app.config';
import { ModalDirective } from 'ngx-bootstrap/modal';
declare let moment: any;
import { SharedService } from '../../shared/shared.service';
import { ActivatedRoute, Router } from '@angular/router';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
@Component({
  selector: 'file-open-selection',
  templateUrl: './file-open-selection.component.html',
  styleUrls: ['./file-open-selection.component.scss']
})
export class FileOpenSelectionComponent implements OnInit {

  moment = moment;
  rememberChoice: boolean = false;
  choice: string = "";
  selectedItem: any = null;
  current_user: any;
  enableO365Editor: boolean = false;
  isModalShow: boolean = false;
  @Output() public navigateToO365Event: EventEmitter<string> = new EventEmitter<string>();
  @Output() public downloadFileEvent: EventEmitter<any> = new EventEmitter<any>();

  @ViewChild('selection', { static: true }) selection: ModalDirective;

  constructor(
    private _config: AppConfig,
    protected sharedService: SharedService,
    public router: Router,
    private toastr: ToastrService,
    private storageManager: LocalStoreManager,
    private translate: TranslateService
  ) {

    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (this.current_user)
      this.enableO365Editor = this.current_user.O365IsEnabled;
  }

  ngOnInit() {

  }

  navigateToO365(link: string) {
    this.navigateToO365Event.emit(link);
    //this.editor365Unavailable();
  }

  show(item) {
    this.isModalShow = false;
    if (item.o365editorCoreLink) {
      if (this.choice != "" && this.choice != null) {
        this.selectedItem = item;
        this.selectChoice(this.choice, false);
      }
      else {
        this.sharedService.getFileOpenSelection().subscribe(response => {
          if (response) {
            if (response['Login'] == 'Failed') {
              this.router.navigate(['/login']);
            }
            else {
              this.choice = response.Choice;
              this.selectedItem = item;
              if (this.choice != "" && this.choice != null) {
                this.selectChoice(this.choice, false);
              }
              else {
                this.isModalShow = true;
                this.selection.show();
              }
            }
          }
        }, error => {
          console.log('error', error);
        });
      }
    }
    else {
      this.selectedItem = item;
      this.selectChoice("download", false);
    }
  }

  closeSelectionModal() {
    this.selection.hide();
  }

  async selectChoice(choice, save) {
    if (choice == "o365" || choice == "o365View") {
      // check is O365 is enable or not.
      if (this.enableO365Editor) {
        if (choice == "o365") {
          var response = await this.sharedService.testOnPrem(this._config.config.rootURL).toPromise();
          if (response) {
            if (response.Success)
              this.navigateToO365Event.emit(this.selectedItem.o365editorCoreLink);
            else {
              this.toastr.error(response.Message, "", {
                enableHtml: true,
                timeOut: 3000
              });
          }
             }
        }
        else
          this.navigateToO365Event.emit(this.selectedItem.o365editorCoreLink + "&view=1");
      }
      else {
        if (this.isModalShow)
          this.toastr.error(this.translate.instant('lang365EditorEnableContactAdmin'), "", {
            timeOut: 4000
          });

        this.downloadFileEvent.emit(this.selectedItem);
      }
      //this.editor365Unavailable();
    }
    else {
      this.downloadFileEvent.emit(this.selectedItem);
    }

    if (this.rememberChoice && save) {
      this.sharedService.saveFileOpenSelection(choice).subscribe(response => {
        if (response) {
          if (response['Login'] == 'Failed') {
            this.router.navigate(['/login']);
          }
          else
            this.choice = choice;
        }
      }, error => {
        console.log('error', error);
      });
    }

    this.closeSelectionModal();
  }

  editor365Unavailable() {
    var htmlMessage = '<h3><b>|   Service Unavailable   |</b></h3><br><p>We apologize for the inconvenience.We are waiting for Microsoft to recertify our integration, and because of this, our Microsoft online editor will be unavailable for an estimated three to four weeks.</p><p>During this time, you will not be able to use this feature. We appreciate your patience and understanding.</p><p>If you have any questions or need assistance with other aspects of our web app, please don \'t hesitate to contact our support team at<a target="_blank" href="support@itportal.com"> support@itportal.com.</a></p><p>Thank you for your understanding.</p><br><p>Support Team - Nov 24th 2023</p>';
    Swal.fire({
      icon: 'warning',
      title: "Warning",
      html: htmlMessage
    });
  }
}

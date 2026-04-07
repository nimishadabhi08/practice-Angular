import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { KEYS } from '../../services/keys';
import { SharedService } from '../shared.service';
import { ToastrService } from 'ngx-toastr';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { CurrentCompanyService } from '../../services/current-company.service';
import { catchError } from 'rxjs/operators';
import { of, throwError } from 'rxjs';
import { LoaderService } from '../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';

@Component({
  selector: 'delete-object',
  templateUrl: './delete-object.template.html',
  styleUrls: ['../../portal/portal.style.scss'],
})

export class DeleteObjectModalComponent {
  clientId: any;
  ItemID;
  loading: boolean = false;
  user: any;
  clients: any[] = [];
  type: any;
  clientError: boolean = false;

  @ViewChild('deleteObjectModal', { static: true }) public deleteObjectModal: ModalDirective;

  isRelationshipSearch: boolean = false;
  deleteType: any = '';
  userList: any[] = [];
  selectedUser: any;
  deleteUserObject: any;
  get documentBody() {

    return document.body;
  }

  constructor(
    private router: Router,
    protected sharedService: SharedService,
    private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private currentCompanyService: CurrentCompanyService,
    private loader: LoaderService,
    private translate: TranslateService
  ) {
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  show(type, itemID, res?:any) {
    if (type != 'UserDelete') {
      this.clients = [];
      this.type = type;
      this.ItemID = itemID;
      this.deleteObjectModal.show();
    }
    else {
      this.deleteType = type;
      this.deleteUserObject = res
      this.userList = res.Users.map(s => ({
        label: s.User,
        value: s.UserID,
      }));
      this.deleteObjectModal.show();
    }
  }

  deleteCompany() {
    this.loader.show();
    this.sharedService.deleteItem(this.type, this.ItemID)
      .pipe(
        catchError(err => {
          this.toastr.error(this.translate.instant('langDeleteCompanyError'));
          return throwError(err);
        })
      )
      .subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.currentCompanyService.clearCurrentCompany();
            this.toastr.success(`${this.type} deleted successfully`);
            this.router.navigate(['/app/dashboard']);
          }
          else if (response.Status == "Failed") {
            this.toastr.error(response.Error, "", {
              enableHtml: true,
              timeOut: 3000
            });
          }
          else if (response.Status == false) {
            this.toastr.warning(response.Message);
          }
          else {
            this.toastr.error(this.translate.instant('langDeleteCompanyError'));
          }
        }
        this.loader.hide();          
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  moveCompany(ConfirmSync?) {
    this.loader.show();
    if (this.clientId) {
      this.clientError = false;
      this.sharedService.deleteItem(this.type, this.ItemID, this.clientId, ConfirmSync)
        .pipe(
          catchError(err => {
            this.toastr.error(this.translate.instant('langDeleteCompanyError'));
            return throwError(err);
          })
        )
        .subscribe(response => {
          if (response) {
            if (response.Status == 'false' || response.Status == false) {
              Swal.fire({
                icon: 'info',
                html: response.Message,
                confirmButtonText: 'OK',
                showCancelButton: true,
              }).then((result) => {
                if (result.isConfirmed) {
                  this.moveCompany(1);
                }
              })
            }
            else if (response.Status == 'Success') {
              this.currentCompanyService.clearCurrentCompany();
              this.toastr.success(`${this.type} deleted successfully and objects moved`);
              this.router.navigate(['/app/dashboard']);
            }
            else if (response.Status == "Failed") {
              this.toastr.error(response.Error, "", {
                enableHtml: true,
                timeOut: 3000
              });
            }
            else {
              this.toastr.error(`Error deleting ${this.type}`);
            }
          }
          this.loader.hide();            
        }, error => {
          console.log('Error: ', error);
          this.loader.hide();
        });
    } else {
      this.loader.hide();
      this.clientError = true;
    }
  }

  close() {
    this.deleteObjectModal.hide();
  }

  selectCompany(company: any) {
    this.clientId = company.id;
  }

  clearCompany() {
    this.clientId = null;
  }

  moveUser() {
    this.sharedService.deleteUser(this.deleteUserObject.ID, this.selectedUser)
      .pipe(
        catchError(err => {
          this.toastr.error(this.translate.instant('langUserDeletingError'));
          return throwError(err);
        })
      )
      .subscribe(response => {
        if (response) {
          if (response.Status == 'success') {
            this.toastr.success(`${response.Type} deleted successfully and objects moved`);
            this.router.navigate(['/app/dashboard']);
            this.close();
          } else {
            this.toastr.error(this.translate.instant('langUserDeletingError'));
          }
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }
}

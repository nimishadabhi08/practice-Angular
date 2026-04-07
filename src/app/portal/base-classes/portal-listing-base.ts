import { HostListener, Injector, ViewChild, Directive } from '@angular/core';
import { SubscriptionType } from '../../shared/models/enums/subscription-type.enum';
import { SharedService } from '../../shared/shared.service';
import { SubscriptionState } from '../../shared/models/enums/subscription.enum';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs/internal/operators/finalize';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { KEYS } from '../../services/keys';
import { LoaderService } from '../../components/loader/loader.service';
import { take } from 'rxjs/operators';
import { ColumnTypesEnum, getColumnsByType } from '../utils/datagrid-columns';
import { Helpers } from '../../core/helpers/customHelpers';
import { ModalsService } from '../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../core/services/modals/default-priorities.enum';
import { SetDefaultColumnComponent } from '../../shared/set-default-columns/set-default-columns.component';
import { ReviewInteractionModal } from '../../shared/review-interaction/review-interaction.component';

@Directive()
export class PortalListingBase {
  @ViewChild('reviewInteraction', { static: true }) reviewInteraction: ReviewInteractionModal;
  @ViewChild('SetDefaultColumn', { static: true }) public SetDefaultColumn: SetDefaultColumnComponent;
  protected subscriptionState = SubscriptionState;
  protected subscriptionType = SubscriptionType;
  public sharedService = this._injector.get(SharedService);
  protected toastr = this._injector.get(ToastrService);
  private _translate = this._injector.get(TranslateService);
  protected loader = this._injector.get(LoaderService);
  private _modals = this._injector.get(ModalsService);
  width: any;
  @HostListener('window:resize', ['$event'])
  onWindowResize() {
    this.width = window.innerWidth;
  }
  public _router = this._injector.get(Router);
  reportName: string = '';
  isDoAllEdit: boolean = false;
  editObjectCount: number = 0;

  editShow: boolean = true;
  cancelSaveShow: boolean = false;
  isValidate: boolean = true;

  siteList = [];

  numError: boolean = false;
  siteNumberLength: boolean = false;
  siteNumberLimit: boolean = false;
  oldType: string = '';
  oldTypeUpdated: boolean = false;
  advanceFilter: boolean = false;
  advanceFilterLoad: boolean = false;
  orderChange: boolean = false;
  isHide: boolean = false;
  columnTypes: string;
  selectedColumnForAll: any = [];
  selectedColumnForType: any = [];

  showHideOutOfServiceObject?: boolean = null;
  objectType: any;
  ismarkoutConfirmation: boolean = false;
  inOutNotes: string = '';
  paginationObj: any;
  hidePortalSavePrintOptionColumn: boolean;
  hidePortalObjectListOptionsColumn: boolean;
  shouldGetPasswords: any;
  constructor(
    private _injector: Injector,
  ) {

    setTimeout(() => {
      localStorage.setItem('requestedPage', this._router.url);
    }, 500);

    this.width = window.innerWidth;
    if (Helpers.getParameterByName('reportName') != null) {
      this.reportName = "- " + Helpers.getParameterByName('reportName');
    }

    this.hidePortalSavePrintOptionColumn = this.sharedService.hidePortalSavePrintOptionColumn();
    this.hidePortalObjectListOptionsColumn = this.sharedService.hidePortalObjectListOptionsColumn();
  }

  protected switchSubscription(subscriptionType: SubscriptionType, listinResponse: any, clientId: number | string): void {
    this.loader.show();
    const status = listinResponse.Subscription === SubscriptionState.OFF ? 1 : 0;
    this.sharedService.switchSubscription(subscriptionType, '', status, clientId).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      listinResponse.Subscription = listinResponse.Subscription === SubscriptionState.OFF
        ? SubscriptionState.ON
        : SubscriptionState.OFF;

      this.toastr.success(response.Message);
    }, error => {
      this.toastr.error(this._translate.instant('langErrorWhileChangingSubscription'));
      throw error;
    });
  }

  /**
   * Gets the query string parameters from the activated route to filter datagrids.
   * 
   * @param route is the activated route for this component.
   * @returns a string containing the query parameters for the route.
   */
  protected getDatagridQueryParamsString(route: ActivatedRoute) {
    const state = route.snapshot.data;
    let queryParams = [];

    for (const p of Object.keys(state)) {
      queryParams.push(`${p}=${state[p]}`);
    }

    return queryParams.join('&');
  }

  /**
 * Gets the state parameters from the activated route to filter datagrids.
 * 
 * @param route is the activated route for this component.
 * @returns an object containing the query parameters for filtering datagrid.
 */
  protected getDatagridQueryParams(router: Router) {
    if (router.getCurrentNavigation()) {
      const state = router.getCurrentNavigation().extras.state;
      return state;
    }
    return "";
  }

  /**
   * Gets the query string parameters from the activated route.
   * 
   * @param route is the ActivatedRoute of this component
   * @returns a string containing the query parameters.
   */
  protected getQueryParamsString(route: ActivatedRoute) {
    const params = route.snapshot.queryParams;
    let queryprms = '';

    if (!params) {
      return queryprms;
    }

    // Avoid setting TypeID and ClassID at same time.
    // If TypeID is provided, ClassID would be removed
    if (params.TypeID && params.ClassID) {
      delete params.ClassID;
    }

    if (params["O"]) {
      delete params.O;
    }

    for (const p of Object.keys(params)) {
      if (p.toLocaleLowerCase() != 'clientid' && (p.toLocaleLowerCase() != 'o')) {
        if (p === 'Date') {
          queryprms += `&date=${params[p]}`;
        }
        else if (p === 'UserID') {
          queryprms += `&userid=${params[p]}`;
        }
        else {
          queryprms += `&${p}=${params[p]}`;
        }
      }
    }

    return queryprms;
  }

  /**
   * Indicates if an Account or Device should display a request access for security tab.
   * 
   * @param response is the response from the object details endpoint
   * @returns true if it should display request access button, otherwise false
   */
  public shouldRequestAccess(response: any) {
    if ((response.CredentialAccess === 'false' || response.CredentialAccess === false)
      && (response.CredentialsAllowRequest === 'true' || response.CredentialsAllowRequest === true)
      && (response.CredentialsNotAvailable === 'false' || response.CredentialsNotAvailable === false)
      && response.CredentialsRequestValue && response.CredentialsRequestValue.length > 0) {
      return true;
    }
    else if (response.hasOwnProperty("AccessDenied") && response.AccessDenied === true)
      return true;

    return false;
  }

  /**
   * Ask the user for request access, show a modal with an input. Can be dismissed.
   * 
   * @param clientId is the client id to be passed to the request.
   * @param request is a value provided by the property CredentialsRequestValue of the view object data.
   */
  public async requestAccess(clientId: number | string, objectResponse: any) {
    const modalResponse = await Swal.fire({
      title: this._translate.instant('langRequestAccess'),
      input: 'text',
      inputLabel: this._translate.instant('langSpecifywhyyouneedaccess'),
      inputValue: '',
      showCancelButton: true,
      backdrop: true,
      icon: 'warning',
      inputValidator: (value) => {
        if (!value || value.length === 0) {
          return this._translate.instant('langRequestAccessEnterReason');
        }
      }
    });

    if (modalResponse.isConfirmed && modalResponse.value) {
      try {
        const requestAccessResponse = await this.sharedService.requestAccess(objectResponse.CredentialsRequestValue, modalResponse.value, clientId).toPromise();
        if (requestAccessResponse && requestAccessResponse.Success === true) {
          await Swal.fire({
            title: this._translate.instant('langAccessRequested'),
            text: requestAccessResponse.Message,
            icon: 'success',
            confirmButtonText: this._translate.instant('langOk'),
          });
        }
      }
      catch (err) {
        this.toastr.error(this._translate.instant('langRequestAccessError'));
        console.error(err);
      }
    }
  }
  /**
     * Saves the columns configuration into the database and in the localStorage.
     * 
     * @param type is the type of the object being saved
     * @param columns is the columns structure
     */
  saveColumns(type: ColumnTypesEnum, columns: any[], istoasterShow: boolean=false) {
 
    // We will need to save all the columns for the selected property
    // Obtain all the columns from the given type
    const defaultColumns = getColumnsByType(type);
    for (const c of defaultColumns) {
      // Find the column in the columns array passed (we assume this was generated by the p-multiSelect and 
      // every entry represents a selected column)
      const foundColumn = columns.find(cs => cs.field === c.field);
      // When found, update the default columns.
      // This way we ensure that if a column is repeated in the array for any reason, we still
      // we save it only one time.
      if (foundColumn) {
        c.selected = foundColumn.selected;
        c.order = foundColumn.order;
      }
      // If not found, we assume this is not selected and should be passed it as is with the selected
      // property updated accordinly.
      else {
        c.selected = false;
      }
    }

    this.reorderColumns(defaultColumns);

    // Save the columns with the updated order
    this.sharedService.setColumns(type, defaultColumns)
      .subscribe(response => {
        if (response && response.status != "success") {
          this.toastr.error(this._translate.instant('langUnableSaveColumns'), this._translate.instant('langSomethingWentWrong'));
        }
        else {
          // Update column order on current_user configuration object
          try {
            const userStr = localStorage.getItem(KEYS.CURRENT_USER);
            if (userStr) {
              const user = JSON.parse(userStr);

              // Save the columns structure again in localStorage
              user[`SelectedColumns${type}`] = JSON.stringify(defaultColumns);
              localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
              if (istoasterShow)
                this.toastr.success(this._translate.instant('langColumnSetSuccessfully'));
            }
          }
          catch (error) {
            console.log("Error: ", error);
          }
        }
      }, (error) => {
        console.log("Error: ", error)
      })
  }

  /**
   * Restore the columns state from the login response.
   * 
   * @param type is the type of the object being retrieved
   * @param columns is the columns structure to be modified
   * @return an ordered version of the columns structure by the order property
   */
  restoreSavedColumns(type: string, columns: any[]) {
    let orderedColumns = columns;

    try {
      const userStr = localStorage.getItem(KEYS.CURRENT_USER);
      if (userStr) {
        const user = JSON.parse(userStr);
        const userColumns = user[`SelectedColumns${type}`];
        // Ensure that user columns from the given type exist before parsing
        if (userColumns) {
          const savedColumns = JSON.parse(userColumns);
          for (const c of columns) {
            // Find and update column from the saved
            const column = savedColumns.find(col => c.field === col.field);
            if (column) {
              if (column.order !== undefined && column.order !== null) {
                c.order = column.order;
              }
              if (column.selected !== undefined && column.selected !== null) {
                c.selected = column.selected;
              }
            }
            else {
              c.selected = false;
            }
          }
        }

        // Sort by order property
        orderedColumns = columns.sort((a, b) => {
          if (a.order > b.order) return 1;
          if (a.order < b.order) return -1;
          else return 0;
        });
      }
    }
    catch (error) {
      console.log("Error: ", error);
    }

    return orderedColumns;
  }

  /**
   * Reorder by the order property of the columns array.
   * It will change in place the value of the passed columns.
   * 
   * @param columns the structure to reorder
   */
  reorderColumns(columns: { order: number }[]) {
    columns = columns.sort((a, b) => {
      if (a.order > b.order) return 1;
      if (a.order < b.order) return -1;
      else return 0;
    });
  }

  /** Clears the expiry notifications on the backend for the selected item type.
   * It will prompt the user to confirm the action.
   * 
   * @param itemType is the item type to clear expiry notifications
   * @param clientId is the optional client id to pass
   */
  async clearExpiryNotifications(itemType: string, clientId: string) {
    const result = await Swal.fire({
      title: this._translate.instant('langClearExpirationsModalTitle'),
      text: this._translate.instant('langClearExpirationsModalDescription'),
      footer: `<b>${this._translate.instant('langClearExpirationsModalFooter')} ${itemType}</b>`,
      icon: 'warning',
      showCancelButton: true,
      showConfirmButton: false,
      showDenyButton: true,
      denyButtonText: this._translate.instant('langClearExpirations'),
    });

    if (result.isDenied) {
      this.sharedService.deleteExpiryNotifications(itemType, clientId)
        .subscribe((res) => {
          if (res.Status === true) {
            this.toastr.success(this._translate.instant('langClearExpirationsSuccess'));
          }
          else {
            this.toastr.error(this._translate.instant(res.Message));
          }
        },
          (err) => {
            this.toastr.error(this._translate.instant('langClearExpirationsError'));
          });
    }
  }

  /**
   * Performs sorting using a given prop.
   * 
   * @param arr is the array to sort
   * @param prop is the property name to extract the value from
   * @param direction is the direction of the ordering function
   * @returns the ordered array
   */
  public sortByProperty(arr, prop, direction: 'asc' | 'desc' = 'asc') {
    return arr.sort((a, b) => {
      const a1 = a[prop] ? a[prop].toString().toLowerCase() : '';
      const b1 = b[prop] ? b[prop].toString().toLowerCase() : '';

      if (direction === 'asc') {
        if (a1 > b1) return 1;
        else if (a1 < b1) return -1;
        else return 0;
      }
      else if (direction === 'desc') {
        if (a1 < b1) return 1;
        else if (a1 > b1) return -1;
        else return 0;
      }
      else {
        if (a1 > b1) return 1;
        else if (a1 < b1) return -1;
        else return 0;
      }
    });
  }

  /**
   * Orders an array by the two first columns of the selectedColumns array.
   * 
   * @param selectedColumns is the array of selected columns
   * @param array is the array to be sorted
   * @returns the array sorted
   */
  public sortDefault(selectedColumns, array) {
    let orderedArray = [...array];
    // Assuming selectedColumns array is ordered
    if (selectedColumns) {
      const cols = selectedColumns.slice(0, 3);

      if (cols[2] && cols[2].field)
        orderedArray = this.sortByProperty(orderedArray, cols[2].field);
      if (cols[1] && cols[1].field)
        orderedArray = this.sortByProperty(orderedArray, cols[1].field);
      if (cols[0] && cols[0].field)
        orderedArray = this.sortByProperty(orderedArray, cols[0].field);
    }

    return orderedArray;
  }

  /**
   * Saves the default items per page for the given datagrid type.
   * This will subscribe to an observable that will make the request.
   * 
   * @param defaultItems is the default items per page
   * @param itemType is the item type to be modified
   * @param notifyUser indicates if the user should be notified of the success of this (failure always be notified)
   */
  public async saveDefaultItemsPerPage(defaultItems: string, itemType: string, notifyUser: boolean = false) {
    let items = 0;

    if (defaultItems === 'All') {
      items = -1;
    }
    else {
      try {
        items = parseInt(defaultItems);
      }
      catch (err) {
        console.error('Error while setting default items per page: ' + err);
        return false;
      }
    }

    try {
      const res = await this.sharedService.saveDefaultItemsPerPage(items, itemType)
        .pipe(take(1))
        .toPromise();

      if (res.Success !== true && res.Message) {
        this.toastr.error(res.Message);
      }
      else if (res.Success === true && notifyUser === true) {
        this.toastr.success(this._translate.instant('langSuccessfullySavedDefaultItemsPerPage'));
      }

      return true;
    }
    catch (err) {
      console.error(err);
      return false;
    }
  }

  /**
   * Parses the default items per page to set into the datagrid. 
   * 
   * @param response is the endpoint response for this datagrid
   * @returns an object containing the items per page and the selection.
   */
  public parseDefaultItemsPerPage(response: any): { itemsPerPage, itemsPerPageSelection } {
    let itemsPerPage = 0;
    let itemsPerPageSelection = '';

    // Set default items per page based on the response
    if (response.DefaultItemsPerPage) {
      if (response.DefaultItemsPerPage === -1 || response.DefaultItemsPerPage === '-1') {
        itemsPerPage = response.dataGrid.length;
        itemsPerPageSelection = 'All';
      }
      else {
        try {
          const items = parseInt(response.DefaultItemsPerPage);
          itemsPerPage = items;
        }
        catch (err) {
          // Set default if errors out
          itemsPerPage = 25;
        }
        itemsPerPageSelection = itemsPerPage.toString();
      }
    }
    else {
      // In case the property does not exist, set the default selection to 25
      itemsPerPage = 25;
      itemsPerPageSelection = itemsPerPage.toString();
    }

    return {
      itemsPerPage,
      itemsPerPageSelection,
    };
  }

  public onChangeColumns(selectedColumns, type?) {
    if (type) {
      selectedColumns.filter(x => {
        if (!x.selected) x.selected = true;
      });
      //const columns = Object.assign([], selectedColumns);

      //this.saveColumns(type, columns);
    }

    this.orderChange = true;
    this.reorderColumns(selectedColumns);
  }


  public prompt2FA(credentialID, credentialType, clientId = null, twoFAType = "", isOTP: boolean = false) {
    var self = this;
    var promise = new Promise((resolve, reject) => {
      this._modals.enqueue({
        title: this._translate.instant('langEnter2FA'),
        input: 'text',
        inputAttributes: {
          autocapitalize: 'off'
        },
        showCancelButton: false,
        confirmButtonText: 'Submit',
        showLoaderOnConfirm: true,
        preConfirm: (reason) => {
          return new Promise(function (resolve, reject) {
            if (reason) {
              if (isOTP) {
                self.sharedService.getOTP(clientId,credentialType, credentialID, twoFAType, reason)
                  .subscribe(response => {
                    if (response) {
                      if (response.hasOwnProperty("2FARequired")) {
                        reject(response.Error || "Invalid OTP / 2FA");
                      }
                      else {
                        resolve(response)
                      }
                    }
                    else {
                      reject('Some error occurs while submit OTP / 2FA!');
                    }
                  }, error => {
                    reject(error);
                  });
              }
              else {
                self.sharedService.getPassword(credentialID, credentialType, clientId, twoFAType, reason)
                  .subscribe(response => {
                    if (response) {
                      if (response.hasOwnProperty("2FARequired")) {
                        reject(response.Error || "Invalid OTP / 2FA");
                      }
                      else {
                        resolve(response)
                      }
                    }
                    else {
                      reject('Some error occurs while submit OTP / 2FA!');
                    }
                  }, error => {
                    reject(error);
                  });
              }
            }
            else
              reject("Please input OTP / 2FA");
          }).catch(error => {
            Swal.showValidationMessage(error)
          });
        },
        allowOutsideClick: () => !Swal.isLoading()
      }, DefaultPriorities.TWOFA_INPUT_PROMPT).subscribe(({ result }) => {
        if (result.isConfirmed) {
          resolve(result.value);
        }
        else
          reject("");
      });
    })

    return promise;

  }

  async getSiteListForEdit(data, itemType) {
    this.siteList = [];
    this.loader.show();
    await this.sharedService.getPortalObjects('Site', data.value)
      .subscribe(response => {
        data.record.Sites = [{ label: 'Select Site', value: '' }];

        if (response && response.Sites.length > 0) {
          response.Sites.filter(x => {
            data.record.Sites.push({ label: x.Name, value: +x.SiteID });
          });
        }

        //if (itemType == "Device" || itemType == "Account" || itemType == "Agreement") {
        //  if (!data.record.SiteID) {
        //    data.record.SiteID = data.record.Sites[0].value
        //    data.record.oldData.SiteID = data.record.Sites[0].value;
        //  }
        //}
        //else if (itemType == "Contact" || itemType == "IPNetwork") {
        //  if (!data.record.siteid) {
        //    data.record.siteid = data.record.Sites[0].value
        //    data.record.oldData.siteid = data.record.Sites[0].value;
        //  }
        //}
        //else if (itemType == "Cabinet") {
        //  if (!data.record.CabinetSiteID) {
        //    data.record.CabinetSiteID = data.record.siteList[0].value
        //    data.record.oldData.CabinetSiteID = data.record.siteList[0].value;
        //  }
        //}

        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  async getAssignedContactsForEdit(data, itemType) {
    await this.sharedService.getPortalObjects('Contact', data.value)
      .subscribe(response => {

        data.record.AssignedContacts = [{ label: 'Select AssignedContacts', value: 0 }];

        if (response && response.Contacts.length > 0) {
          response.Contacts.filter(x => {
            data.record.AssignedContacts.push({ label: x.FullName, value: x.ContactID });
          });
        }

        //if (itemType == "Device") {
        //  if (!data.record.ACContactID) {
        //    data.record.ACContactID = data.record.AssignedContacts[0].value
        //    data.record.oldData.ACContactID = data.record.AssignedContacts[0].value
        //  }
        //}

        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  async getFacilityListForEdit(data, itemType) {
    await this.sharedService.getPortalObjects('Facility', data.value)
      .subscribe(response => {
        data.record.Facilities = [{ label: 'Select Facility', value: 0 }];
        if (response && response.Facilities.length > 0) {
          response.Facilities.filter(x => {
            data.record.Facilities.push({ label: x.Name, value: x.FacilityID });
          });
        }


        //if (itemType == "Device") {
        //  if (!data.record.FacilityID) {
        //    data.record.FacilityID = data.record.Facilities[0].value
        //    data.record.oldData.FacilityID = data.record.Facilities[0].value
        //  }
        //}
        //else if (itemType == "Cabinet") {
        //  if (!data.record.CabinetFacilityID) {
        //    data.record.CabinetFacilityID = data.record.facilityList[0].value
        //    data.record.oldData.CabinetFacilityID = data.record.facilityList[0].value
        //  }
        //}

        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }


  async getFacilityListBySiteForEdit(data) {
    await this.sharedService.getFacilityBySiteList(data.SiteID, data.ClientID)
      .subscribe(response => {
        data.record.Facilities = [];
        if (response[0] && response[0].SiteFacilities.length > 0) {
          response[0].SiteFacilities.filter(x => {
            data.record.Facilities.push({ label: x.Name, value: x.FacilityID });
          });
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  async getCabinetListForEdit(data, itemType) {
    await this.sharedService.getPortalObjects('Cabinet', data.value)
      .subscribe(response => {
        data.record.Cabinets = [{ label: 'Select Cabinet', value: 0 }];
        if (response && response.Cabinets.length > 0) {
          response.Cabinets.filter(x => {
            data.record.Cabinets.push({ label: x.Name, value: +x.SiteID });
          });
        }

        //if (itemType == "Device") {
        //  if (!data.record.CabinetID) {
        //    data.record.CabinetID = data.record.Cabinets[0].value;
        //    data.record.oldData.CabinetID = data.record.Cabinets[0].value;
        //  }
        //}

        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  async getContactListForEdit(data, itemType) {
    await this.sharedService.getPortalObjects('Contact', data.value)
      .subscribe(response => {
        data.record.contactList = [{ label: 'Select Contact', value: '' }];

        if (itemType == "Client")
          data.record.accountManagerList = [{ label: 'Select Account Manager', value: '' }]

        if (response && response.Contacts.length > 0) {
          response.Contacts.filter(x => {
            data.record.contactList.push({ label: x.FullName, value: x.ContactID });
            if (itemType == "Client") {
              data.record.accountManagerList.push({ label: x.FullName, value: x.ContactID });
            }
          });
        }

        //if (itemType == "Cabinet") {
        //  if (!data.record.ContactID) {
        //    data.record.ContactID = data.record.contactList[0].value
        //    data.record.oldData.ContactID = data.record.contactList[0].value
        //  }
        //}
        //else if (itemType == "Client" || itemType == "Facility" || itemType == "Site") {
        //  if (!data.record.contactid) {
        //    data.record.contactid = data.record.contactList[0].value;
        //    data.record.oldData.contactid = data.record.contactList[0].value;
        //  }
        //  if (!data.record.AccountManagerID) {
        //    data.record.AccountManagerID = data.record.accountManagerList[0].value;
        //    data.record.oldData.AccountManagerID = data.record.accountManagerList[0].value;
        //  }
        //}

        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  async getAddressListForEdit(data, itemType) {
    await this.sharedService.getPortalObjects('Address', data.value)
      .subscribe(response => {
        if (response) {
          data.record.addressList = [{ label: 'Select Address', value: '' }];
          response.Addresss.filter(x => {
            data.record.addressList.push({ label: x.Address, value: x.AddressID });
          });

          //if (itemType == "Cabinet" || itemType == "Client" || itemType == "Facility" || "Site") {
          //  if (!data.record.addressID) {
          //    data.record.addressID = data.record.addressList[0].value;
          //    data.record.oldData.addressID = data.record.addressList[0].value;
          //  }
          //}

        }
        this.updateAddressText(data.record.addressList);

        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  onSiteChange($event, record, arrayField, field) {
    this.onRecoredChange($event, record, arrayField, field);
    this.getFacilityListBySiteForEdit({ ClientID: record.ClientID, SiteID: record.SiteID, record: record });
    record.FacilityID = '';
    record.Facility = '';
  }

  onRecoredChange($event, record, arrayField, field) {
    var selectedObject = record[arrayField].find((obj) => obj.value == $event.value);
    if (selectedObject.value != '' && selectedObject.value != '0')
      record[field] = selectedObject.label;
    else
      record[field] = '';
  }

  getCabinetOfFacility($event, record, arrayField, field) {
    var selectedObject = record[arrayField].find((obj) => obj.value == $event.value);
    if (selectedObject.value != '' && selectedObject.value != '0')
      record[field] = selectedObject.label;
    else
      record[field] = '';

    record.CabinetID = '';
    record.Cabinet = '';
    this.getFacilityCabinets(record.FacilityID, record.ClientID, record);
  }

  async getFacilityCabinets(FacilityID, ClientID, record) {
    await this.sharedService.getCabinetByFacilityList(FacilityID, ClientID)
      .subscribe(response => {
        // record.Cabinets = [{ label: 'Select Cabinet', value: 0 }];
        record.Cabinets = [];
        response.filter(x => {
          if (x.FacilityCabinets.length > 0) {
            x.FacilityCabinets.filter(y => {
              var siteID = y.SiteID ? y.SiteID : y['C.SiteID'];
              record.Cabinets.push({
                label: y.Name, value: +siteID
              });
            });
          }
        });
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  getInlineEditField(key, itemType) {
    if (itemType == "Account") {
      switch (key) {
        case 'itemTypeID':
          return 'AccountTypeID';

        case 'item':
          return 'Name';

        case 'description':
          return 'Description';

        case 'SiteID':
          return 'SiteID';

        case 'expireDate':
          return 'ExpireDate';

        case 'WebSite':
          return 'WebSite';

        case 'DeviceID':
          return 'DeviceID'

        default:
          return '';
      }
    }
    else if (itemType == "Agreement") {
      switch (key) {
        case 'agreementtypeid':
          return 'AgreementTypeID';

        case 'AgreementSubTypeID':
          return 'AgreementSubTypeID';

        case 'item':
          return 'Name';

        case 'Description':
          return 'Description';

        case 'SiteID':
          return 'SiteID';

        case 'Vendor':
          return 'Vendor';

        case 'Number':
          return 'Number';

        case 'Consumed':
          return 'Consumed';

        case 'UnUsed':
          return 'UnUsed';

        case 'PurchasePrice':
          return 'PurchasePrice';

        case 'SalePrice':
          return 'SalePrice';

        case 'IssueDate':
          return 'IssueDate';

        case 'ExpireDate':
          return 'ExpireDate';

        case 'cost':
          return 'Cost';

        default:
          return '';
      }
    }
    else if (itemType == "Client") {
      switch (key) {
        case 'ClientTypeID':
          return 'ClientTypeID';

        case 'contactid':
          return 'ContactID';

        case 'clientname':
          return 'ClientName';

        case 'slogan':
          return 'Slogan';

        case 'addressID':
          return 'addressID';

        case 'Industry':
          return 'Industry';

        case 'Abbreviation':
          return 'Abbreviation';

        case 'AccountManagerID':
          return 'AccountManagerID';

        case 'status':
          return 'status';

        default:
          return '';
      }
    }
    else if (itemType == "Configuration") {
      switch (key) {

        case 'ciDescription':
          return 'ciDescription';

        case 'item':
          return 'ciName';

        case 'ConfigObjectTypeID':
          return 'ConfigObjectTypeID';

        case 'DeviceID':
          return 'DeviceID';

        case 'SiteID':
          return 'SiteID';

        case 'AssignedContactID':
          return 'ContactID'

        default:
          return '';
      }
    }
    else if (itemType == "Contact") {
      switch (key) {
        case 'contacttypeid':
          return 'ContactTypeID';

        case 'firstName':
          return 'FirstName';

        case 'LastName':
          return 'LastName';

        case 'MiddleInitial':
          return 'MiddleInitial';

        case 'Description':
          return 'Description';

        case 'ContactRating':
          return 'ContactRating';

        case 'siteid':
          return 'SiteID';

        case 'email':
          return 'Email';

        case 'cell':
          return 'Cell';

        case 'ext':
          return 'Ext';

        default:
          return '';
      }
    }
    else if (itemType == "Device") {
      switch (key) {
        case 'DeviceTypeID':
          return 'DeviceTypeID';

        case 'name':
          return 'Name';

        case 'hostname':
          return 'HostName';

        case 'Description':
          return 'Description';

        case 'ACContactID':
          return 'ContactID';

        case 'domain':
          return 'Domain';

        case 'FacilityID':
          return 'FacilityID';

        case 'SiteID':
          return 'SiteID';

        case 'location':
          return 'Location';

        case 'installDate':
          return 'InstallDate';

        case 'Make':
          return 'Make';

        case 'Model':
          return 'Model';

        case 'tag':
          return 'Tag';

        case 'serial':
          return 'Serial';

        case 'WarrantyExpires':
          return 'WarrantyExpires';

        case 'os':
          return 'os';

        case 'version':
          return 'Version';

        case 'ServicePack':
          return 'ds#@@#ServicePack';

        case 'vendor':
          return 'Vendor';

        case 'CPU':
          return 'ds#@@#CPU';

        case 'Memory':
          return 'ds#@@#Memory';

        case 'HardDiskInfo':
          return 'ds#@@#HardDiskInfo';

        case 'PurchaseOrderNumber':
          return 'PurchaseOrderNumber';

        case 'PurchasePrice':
          return 'PurchasePrice';

        case 'PurchaseDate':
          return 'PurchaseDate';

        case 'InvoiceNumber':
          return 'InvoiceNumber';

        case 'leaseEndDate':
          return 'LeaseEndDate';

        case 'retireDate':
          return 'RetireDate';

        case 'CabinetID':
          return 'CabinetID';

        case 'LastLoggedInUser':
          return 'lastLoggedInUser';

        default:
          return '';
      }
    }
    else if (itemType == "Document") {
      switch (key) {
        case 'documenttypeid':
          return 'DocumentTypeID';

        case 'DocName':
          return 'DocName';

        case 'Description':
          return 'Description';

        case 'classification':
          return 'Classification';

        default:
          return '';
      }
    }
    else if (itemType == "KB") {
      switch (key) {
        case 'KBCategoryID':
          return 'KBCategoryID';

        case 'kbsubcategoryid':
          return 'KBSubCategoryID';

        case 'kbname':
          return 'KBName';

        case 'description':
          return 'Description';

        default:
          return '';
      }
    }
    else if (itemType == "Cabinet") {
      switch (key) {
        case 'Name':
          return 'Name';

        case 'Description':
          return 'Description';

        case 'addressID':
          return 'addressID';

        case 'CabinetSiteID':
          return 'CabinetSiteID';

        case 'CabinetFacilityID':
          return 'CabinetFacilityID';

        case 'ContactID':
          return 'ContactID';

        default:
          return '';
      }
    }
    else if (itemType == "Facility") {
      switch (key) {
        case 'FacilityTypeID':
          return 'FacilityTypeID';

        case 'Name':
          return 'Name';

        case 'Description':
          return 'Description';

        case 'AddressID':
          return 'AddressID';

        case 'FacilityNumberOfPCs':
          return 'FacilityNumberOfPCs';

        case 'ContactID':
          return 'ContactID';

        case 'siteid':
          return 'SiteID';

        default:
          return '';
      }
    }
    else if (itemType == "IPNetwork") {
      switch (key) {
        case 'subnetName':
          return 'SubnetName';

        case 'network':
          return 'Network';

        case 'vlanid':
          return 'VLANID';

        case 'siteid':
          return 'SiteID';

        case 'Description':
          return 'Description';


        default:
          return '';
      }
    }
    else if (itemType == "Site") {
      switch (key) {
        case 'name':
          return 'Name';

        case 'description':
          return 'description';

        case 'addressID':
          return 'addressID';

        case 'sitenumberofpcs':
          return 'SiteNumberOfPCs';

        case 'contactid':
          return 'ContactID';


        default:
          return '';
      }
    }
  }

  getEditValue(value) {
    if (value)
      return value;
    else
      return "!<ac>!";
  }

  changeRepersentative(record) {
    if (!(/^-?(0|[1-9]\d*)?$/.test(record)) && record && record != '') {
      this.numError = true;
    } else {
      this.numError = false;
      if (record >= 0) {
        this.siteNumberLimit = false;
      } else {
        this.siteNumberLimit = true;
      }
    }


    if (record.length == 10) {
      this.siteNumberLength = true;
    } else {
      this.siteNumberLength = false;
    }
  }


  getIconHeader(icon) {
    if (icon) {
      if (icon.indexOf("fa ") > -1 || icon.indexOf("fas ") > -1 || icon.indexOf("far ") > -1) {
        return icon;
      } else {
        return "fas " + icon;
      }
    }
    return "";
  }


  updateAddressText(address) {
    if (address) {
      address.forEach((add) => {
        var string = '';
        var splitArray = add.label.split(',');
        if (splitArray && (splitArray[0] == ' ' || splitArray[0] == "  ")) {
          splitArray.forEach((str) => {
            string += str;
          });
          add.label = string.trim();
        }
        else
          add.label = add.label;

      });
    }
  }


  setColorForGrid() {
    
  }

  saveSortColumn(field, sortType, type, sortData) {
    if (sortData) {
      if (sortData.field != field || sortData.sortType != sortType || sortData.type != type)
        this.sortColSet(field, sortType, type)
    }
    else {
      this.sortColSet(field, sortType, type)
    }
  }
  sortColSet(field, sortType, type) {
    var obj = {
      field: field,
      sortType: sortType,
      type: type
    }

    const userStr = localStorage.getItem(KEYS.CURRENT_USER);
    const user = JSON.parse(userStr);

    const SelectedSortingForUser = localStorage.getItem(KEYS.SELECTED_SORTING + '_' + user.UserID);
    const SelectedSortingItem = SelectedSortingForUser ? JSON.parse(SelectedSortingForUser) : [];

    if (SelectedSortingItem && SelectedSortingItem.length > 0) {
      var index = SelectedSortingItem.findIndex((obj) => obj.type == type);
      if (index != -1) {
        SelectedSortingItem[index]['field'] = field;
        SelectedSortingItem[index]['sortType'] = sortType;
      }
      else {
        SelectedSortingItem.push(obj);
      }
    }
    else {
      SelectedSortingItem.push(obj);
    }
   
    localStorage.setItem(KEYS.SELECTED_SORTING + '_' + user.UserID, JSON.stringify(SelectedSortingItem));
  }

  restoreSortColumn(type: string) {
    try {
      const userStr = localStorage.getItem(KEYS.CURRENT_USER);
      const user = JSON.parse(userStr);

      const SelectedSortingForUser = localStorage.getItem(KEYS.SELECTED_SORTING + '_' + user.UserID);
      var userSaveColumn = null;
      const SelectedSortingItem = JSON.parse(SelectedSortingForUser);
      if (SelectedSortingItem) {
        if (SelectedSortingItem && SelectedSortingItem.length > 0) {
          userSaveColumn = SelectedSortingItem.find((obj) => obj.type == type);
          if (userSaveColumn) {
            return userSaveColumn;
          }
          else {
            return null;
          }
        }
        else {
          return null;
        }
      }
      else
        return null;
    }
    catch (error) {
      console.log("Error: ", error);
    }
  }

  openDefaultColumnSetModal(objectName, name, typeId, selectedColumns, columnTypesEnum, isKb: boolean = false) {
    if (typeId && !isKb) {
      var types = name.split('-');
      this.SetDefaultColumn.show(objectName, types[1], typeId, selectedColumns);
    }
    else if (typeId && isKb) {
      if (typeId == 'AllGlobal')
        this.saveColumns(columnTypesEnum, selectedColumns, true);
      else
        this.SetDefaultColumn.show(objectName, name, typeId, selectedColumns);
    }
    else {
      const object = {
        selectedColumns:selectedColumns,
        setColumnObjectValue:objectName + '-All',
        objectName:objectName
      }
      this.saveDefalutColumnData(object);
    }
  }
 
  saveDefalutColumnData(object) {
    const defaultColumns = getColumnsByType(object.objectName);
    for (const c of defaultColumns) {
      const foundColumn = object.selectedColumns.find(cs => cs.field === c.field);
      if (foundColumn) {
        c.selected = foundColumn.selected;
        c.order = foundColumn.order;
      }
      else {
        c.selected = false;
      }
    }

    const defaultColumnObj = {
      defaultColumns: defaultColumns,
      Date: new Date(),
    }

    const data = {
      Data: {
        Value: JSON.stringify(defaultColumnObj),
        selectedColumns: object.selectedColumns,
      }
    };
    this.sharedService.updateSetting(object.setColumnObjectValue, data).subscribe(response => {
      if (response) {
        this.toastr.success(this._translate.instant('langColumnSetSuccessfully'));
      }
    }, error => {
      this.toastr.error(this._translate.instant('langErrorSettingColumns'));
      throw error;
    });
  }

  onReview(ID,ClientId,type,TypeId) {
    this.reviewInteraction.show(ID, ClientId, type, TypeId);
  }

  canShowHideOutServiceObjects(user) {
    if (user && user.GeneralDisabledFeatures) {
      if (user.GeneralDisabledFeatures.includes("HideOutOfServiceObjects")) {
        this.showHideOutOfServiceObject = false;
      }
    }
    //this.showHideOutOfServiceObject = null;
  }

  //getInOutServiceValue(UserID,Type) {
  //  if (localStorage.getItem(Type+'InOutHide_' + UserID))
  //    this.showHideOutOfServiceObject = JSON.parse(localStorage.getItem(Type +'InOutHide_' + UserID));
  //  else
  //    this.showHideOutOfServiceObject = false;
  //}

  //setInOutServiceValue(UserID, Type) {
  //  localStorage.setItem(Type +'InOutHide_' + UserID, JSON.stringify(this.showHideOutOfServiceObject));
  //}

  changePaginationPage(event) {
    this.paginationObj = event;
  }

  getInOutNote(inOut) {
    var inOutValue = inOut == null ? true : inOut
    return (inOutValue && inOutValue == true) ? 'Checked out/Marked inactive' : 'Checked in/Marked active';
  }

}

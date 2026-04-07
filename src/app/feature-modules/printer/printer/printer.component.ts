import { Component, ComponentRef, EventEmitter, Input, OnInit, Output, ViewChild, ViewContainerRef } from '@angular/core';
import { PrinterHostDirective } from '../printer-host.directive';
import { PrinterService } from '../printer.service';
import { IObject } from '../../../shared/models/iobject.interface';
import { Relationship } from '../../../shared/models/relationship.model';
import { Folder } from '../../../shared/models/folder.model';
import { Interaction } from '../../../shared/models/interaction.model';
import { LocalCredential } from '../../../shared/models/local-credential.model';
import { Skill } from '../../../shared/models/skill.interface';
import { ContactDevice } from '../../../shared/models/contact-device.model';
import { ContactConfiguration } from '../../../shared/models/contact-configuration.model';
import { AppConfig } from '../../../app.config';
import { from, fromEvent, Observable, of, throwError } from 'rxjs';
import { catchError, concatMap, map, toArray } from 'rxjs/operators';
import { PrintableCustomTemplate } from '../../../shared/models/printable-custom-template.model';
import { ObjectNote } from '../../../shared/models/object-note.model';
import { Configuration } from '../../../shared/models/device.model';
import { Service } from '../../../shared/models/service.model';
import { NetworkInterface } from '../../../shared/models/network-interface.model';
import { RelatedForm } from '../../../shared/models/related-form.model';
import { RelatedDevice } from '../../../shared/models/related-device.model';
import { RelatedFacility } from '../../../shared/models/related-facility.model';
import { CabinetDatagridItem } from '../../../shared/models/cabinet-datagrid-item';
import { IPNetworkDatagridItem } from '../../../shared/models/ip-network-datagrid-item';
import { AccountDatagridItem } from '../../../shared/models/account-datagrid-item';
import { ContactDatagridItem } from '../../../shared/models/contact-datagrid-item';
import { AgreementDatagridItem } from '../../../shared/models/agreement-datagrid-item';
import { v4 as uuidv4 } from 'uuid';
import Swal from 'sweetalert2';
import { LayoutService } from '../../../layout/layout.service';
import { PrintOptions } from '../../../portal/company-dashboard/models/print-options.model';
import { PasswordSection, PasswordSubSection } from '../templates/passwords/models/passwords-section.model';
import { ObjectType } from '../../../shared/models/enums/object-type.enum';
import { TranslateService } from '@ngx-translate/core';
import { ListingType } from '../../../shared/models/enums/listing-type.enum';
import { ConfigDatagridItem } from '../../../shared/models/config-datagrid-item';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { KEYS } from '../../../services/keys';
import { LoaderService } from '../../../components/loader/loader.service';
import { ReportOptionModal } from '../../../shared/report-option/report-option.component';

@Component({
  selector: 'printer',
  templateUrl: './printer.component.html',
  styleUrls: ['./printer.component.scss']
})
export class PrinterComponent implements OnInit {
  private _instance: ComponentRef<any>;
  @ViewChild(PrinterHostDirective, { static: true }) printerHost: PrinterHostDirective;
  @ViewChild(ReportOptionModal) child: ReportOptionModal; // Access child component
  @Output() printReportClose: EventEmitter<number> = new EventEmitter<number>();
  @Output() closeProgressBar: EventEmitter<number> = new EventEmitter<number>();
  @Input() object: IObject;
  companyName: any;
  private currentIframeName: string;

  private objectTypes = [
    {
      itemType: ObjectType.Document,
      langKey: 'langDocuments',
    },
    {
      itemType: ObjectType.Contact,
      langKey: 'langContacts',
    },
    {
      itemType: ObjectType.FormInstance,
      langKey: 'langFormInstances',
    },
    {
      itemType: ObjectType.KB,
      langKey: 'langKBs',
    },
    {
      itemType: ObjectType.Account,
      langKey: 'langAccounts',
    },
    {
      itemType: ObjectType.Agreement,
      langKey: 'langAgreements',
    },
    {
      itemType: ObjectType.Configuration,
      langKey: 'langConfigurations',
    },
    {
      itemType: ObjectType.Device,
      langKey: 'langDevices',
    },
    {
      itemType: ObjectType.Company,
      langKey: 'langCompanies',
    },
    {
      itemType: ObjectType.Cabinet,
      langKey: 'langCabinets',
    },
    {
      itemType: ObjectType.Facility,
      langKey: 'langFacilitys',
    },
    {
      itemType: ObjectType.Site,
      langKey: 'langSites',
    },
    {
      itemType: ObjectType.IPNetwork,
      langKey: 'langIPNetworks',
    },
  ];

  constructor(
    private _printerService: PrinterService,
    private _appConfig: AppConfig,
    private layoutService: LayoutService,
    private translate: TranslateService,
    private storageManager: LocalStoreManager,
    private loader: LoaderService
  ) { }

  ngOnInit() {

  }

  /**
   * Gets the object id from its type.
   * 
   * @param name is the name of the object (from ObjectType)
   * @param object is the object to be obtained the id from
   * @returns the id of the given object
   */
  public getObjectName(name: string, object: any) {
    if (!name || !object) {
      return '';
    }

    switch (name) {
      case ObjectType.Account:
        return object.Name || object.name;
      case ObjectType.Agreement:
        return object.Name || object.name;
      case ObjectType.Contact:
        return object.FullName || object.fullName;
      case ObjectType.Configuration:
        return object.ciName || object.ciname;
      case ObjectType.Device:
        return object.Name || object.name;
      case ObjectType.Document:
        return object.DocName || object.docName;
      case ObjectType.KB:
        return object.KBName || object.kbName;
      case ObjectType.FormInstance:
        return object.Name || object.name;
      case ObjectType.Site:
        return object.Name || object.name;
      case ObjectType.Facility:
        return object.Name || object.name;
      case ObjectType.Cabinet:
        return object.Name || object.name;
      case ObjectType.IPNetwork:
        return object.SubnetName || object.subnetName;
      default:
        console.warn('Object name was not found. Getting default...');
        return '';
    }
  }

  public async printPDF(
    object: IObject,
    relationships: Relationship[],
    folders: Folder[],
    interactions: Interaction[],
    credentials: LocalCredential[],
    customTemplates?: PrintableCustomTemplate[],
    skills?: Skill[],
    contactDevices?: ContactDevice[] | RelatedDevice[],
    contactConfigurations?: ContactConfiguration | Configuration,
    objectNotes?: ObjectNote[],
    services?: Service[],
    networkInterfaces?: NetworkInterface[],
    relatedForms?: RelatedForm[],
    relatedFacilities?: RelatedFacility[],
    relatedCabinets?: CabinetDatagridItem[],
    relatedIPNetworks?: IPNetworkDatagridItem[],
    relatedAccounts?: AccountDatagridItem[],
    relatedContacts?: ContactDatagridItem[],
    relatedAgreements?: AgreementDatagridItem[],
    relatedDevices?: RelatedDevice[],
    relatedConfiguration?: ConfigDatagridItem[]) {

    this._instance = await this._printerService.loadComponent(
      this.getViewContainerRef(),
      object,
      relationships,
      folders,
      interactions,
      credentials,
      customTemplates,
      skills,
      contactDevices,
      contactConfigurations,
      objectNotes,
      services,
      networkInterfaces,
      relatedForms,
      relatedFacilities,
      relatedCabinets,
      relatedIPNetworks,
      relatedAccounts,
      relatedContacts,
      relatedAgreements,
      relatedDevices,
      relatedConfiguration).toPromise();

    const content: HTMLElement = this._instance.instance.content.nativeElement;

    await this.printHtmlInIframe$(this.cleanHtml(content.innerHTML)).toPromise();

    await new Promise<void>((resolve, reject) => {
      setTimeout(function () {
        resolve();
      }, 500);
    });
  }


  public printMultiplePDF(items: any[], printOptions: PrintOptions = {} as any,
    synopsisResult: any = null, listingResult: any = null, passwordList?: any,
    companyName: any = null, type?, objectType?) {
    items = items.filter((i) => i !== null && typeof i !== 'undefined');
    items = items.filter((i) => i.object !== null);

    let printContent: string = '';
    let headerContent: string = '';
    this.companyName = companyName;
    if (printOptions.PortalLogo || printOptions.Header) {
      var setting = this.storageManager.localStorageGetItem(KEYS.LOGIN_SETTING);
      var image = this.layoutService.settings ? this.layoutService.settings.image : setting.image
      const logoSrc = this._appConfig.config.rootURL
        + (image ? image : '/img/ITportal-small-v4.png?ID=2');
      headerContent += `<div class="content-body">
        ${printOptions.PortalLogo ? '<img class="center mb-1 logo" src="' + logoSrc + '" alt="Logo">' : ''}
        ${printOptions.Header ? '<h1 class="text-center mb-5">' + printOptions.HeaderContent + '</h1>' : ''}
        </div>`;
    }

    if (printOptions.TableOfContentsSections && printOptions.TableOfContentsSections.length > 0) {
      let htmlContent = '';
      for (const s of printOptions.TableOfContentsSections) {
        htmlContent += `
          <h2 class="mb-1">${s.name}</h2>
          ${s.contents.map(c => '<p class="d-block mb-1 ml-2">' + c + '</p>').join('')}
        `;
      }
      headerContent += '<div class="content-body d-flex flex-column">' +
        htmlContent +
        '</div>';
    }



    return from(items).pipe(
      concatMap(item => this._printerService.loadComponent(
        this.getViewContainerRef(),
        item.object,
        item.relationships,
        item.folders,
        item.interactions,
        item.credentials,
        item.customTemplates,
        item.skills ? item.skills : null,
        item.contactDevices ? item.contactDevices : null,
        item.contactConfigurations ? item.contactConfigurations : null,
        item.notes ? item.notes : null,
        item.services ? item.services : null,
        item.networkInterfaces ? item.networkInterfaces : null,
        item.relatedForms ? item.relatedForms : null,
        item.relatedFacilities ? item.relatedFacilities : null,
        item.relatedCabinets ? item.relatedCabinets : null,
        item.relatedIPNetworks ? item.relatedIPNetworks : null,
        item.relatedAccounts ? item.relatedAccounts : null,
        item.relatedContacts ? item.relatedContacts : null,
        item.relatedAgreements ? item.relatedAgreements : null,
        item.relatedDevices ? item.relatedDevices : null,
        item.relatedConfiguration ? item.relatedConfiguration : null,
        printOptions.FooterImageSrc,
        item.devices ? item.devices : null,
        printOptions.LinebreakAccount ? printOptions.LinebreakAccount : false,
        printOptions.LinebreakAgreement ? printOptions.LinebreakAgreement : false,
        printOptions.LinebreakCabinet ? printOptions.LinebreakCabinet : false,
        printOptions.LinebreakConfigObject ? printOptions.LinebreakConfigObject : false,
        printOptions.LinebreakContact ? printOptions.LinebreakContact : false,
        printOptions.LinebreakDevice ? printOptions.LinebreakDevice : false,
        printOptions.LinebreakDocument ? printOptions.LinebreakDocument : false,
        printOptions.LinebreakFacility ? printOptions.LinebreakFacility : false,
        printOptions.LinebreakIPNetwork ? printOptions.LinebreakIPNetwork : false,
        printOptions.LinebreakKB ? printOptions.LinebreakAccount : false,
        printOptions.LinebreakSite ? printOptions.LinebreakSite : false,
        printOptions.LinebreakFormInstance ? printOptions.LinebreakFormInstance : false,
        printOptions.LinebreakCompany ? printOptions.LinebreakCompany : false,
        printOptions.DeviceListingInFacility,
        printOptions.CabinetListingInFacility,
        printOptions.DeviceListingInIPNetwork,
        printOptions.DeviceListingInCabinet,
        printOptions.AccountListingInSite,
        printOptions.ContactListingInSite,
        printOptions.AgreementListingInSite,
        printOptions.DeviceListingInSite,
        printOptions.FacilityListingInSite,
        printOptions.CabinetListingInSite,
        printOptions.IPNetworkListingInSite,
        printOptions.ConfigListingInSite,
        printOptions.Classification
      )),
      map(comp => {
        this._instance = comp;
        const content: HTMLElement = this._instance.instance.content.nativeElement;
        printContent += this.cleanHtml(content.innerHTML);
      }),
      toArray(),
      concatMap(() => {
        if (listingResult) {
          return this._printerService.loadListingComponent(this.getViewContainerRef(), listingResult, printOptions.FooterImageSrc)
            .pipe(
              map((synopsisComponent) => {
                const content: HTMLElement = synopsisComponent.instance.content.nativeElement;
                printContent = this.cleanHtml(content.innerHTML) + printContent;
              }),
            );
        }
        else {
          return of(null);
        }
      }),
      concatMap(() => {
        if (synopsisResult) {
          return this._printerService.loadSynopsisComponent(this.getViewContainerRef(), synopsisResult, printOptions.FooterImageSrc)
            .pipe(
              map((synopsisComponent) => {
                const content: HTMLElement = synopsisComponent.instance.content.nativeElement;
                printContent = this.cleanHtml(content.innerHTML) + printContent;
              }),
            );
        }
        else {
          return of(null);
        }
      }),

      concatMap(() => {
        if (printOptions.PasswordSection === true && printOptions.IncludePasswords === true) {
          let sections: PasswordSection[] = [];
          for (const type of this.objectTypes) {
            const objects = items.filter(item => item && item.object && item.object.ItemType === type.itemType);
            if (objects && objects.length > 0) {
              let subsections: PasswordSubSection[] = [];
              for (const o of objects) {
                subsections.push({
                  Title: this.getObjectName(o.object.ItemType, o.object),
                  ObjectCredentials: {
                    UserName: o.object.UserName || null,
                    UserPassword: o.object.UserPassword || null,
                    TwoFactorCode: o.object.TwoFactorCode || null,
                  },
                  Credentials: o.credentials,
                });
              }

              sections.push({
                Title: this.translate.instant(type.langKey),
                SubSections: subsections,
              });
            }
          }

          return this._printerService.loadPasswordListComponent(this.getViewContainerRef(), sections, printOptions.FooterImageSrc, passwordList)
            .pipe(
              map((passwordComponent) => {
                const content: HTMLElement = passwordComponent.instance.content.nativeElement;
                printContent += this.cleanHtml(content.innerHTML);
              }),
            );
        }
        else {
          return of(null);
        }
      }),
      concatMap(() => {
        if (synopsisResult || listingResult || (items && items.length > 0)) {
          printContent = headerContent + printContent;

          if (printOptions.Classification) {
            if (printOptions.Classification.length < 11) {
              printContent = printContent + '<div class="classification"><p class="classification-size-150 rotate-45 text-shallow no-wrap">' + printOptions.Classification + '</p></div>';
            }
            else if (printOptions.Classification.length > 10 && printOptions.Classification.length < 21) {
              printContent = printContent + '<div class="classification"><p class="classification-size-75 rotate-45 text-shallow no-wrap">' + printOptions.Classification + '</p></div>';
            }
            else if (printOptions.Classification.length > 20 && printOptions.Classification.length < 51) {
              printContent = printContent + '<div class="classification"><p class="classification-size-25 rotate-45 text-shallow no-wrap">' + printOptions.Classification + '</p></div>';
            }
            else if (printOptions.Classification.length > 50 && printOptions.Classification.length < 81) {
              printContent = printContent + '<div class="classification"><p class="classification-size-20 rotate-45 text-shallow no-wrap">' + printOptions.Classification + '</p></div>';
            }
            else if (printOptions.Classification.length > 80 && printOptions.Classification.length < 101) {
              printContent = printContent + '<div class="classification"><p class="classification-size-16 rotate-45 text-shallow no-wrap">' + printOptions.Classification + '</p></div>';
            }
          }
          return this.printHtmlInIframe$(printContent, type, objectType)

        }
        else {
          return of(null);
        }
      }),
      map(() => items),
      catchError(err => {
        console.error(err);
        return throwError(err);
      }),
    );
  }

  private getViewContainerRef(): ViewContainerRef {
    return this.printerHost.viewContainerRef;
  }

  /**
   * @deprecated use printHtmlInIframe or printHtmlInIframe$ instead.
   * Opens a new window in which a rendered component can be printed.
   * 
   * @param html is the HTML content to be printed
   */
  private getIframe$(): Observable<HTMLIFrameElement> {
    return new Observable((obs) => {
      this.currentIframeName = `printer-${uuidv4()}`;
      let iframes = document.getElementsByName(this.currentIframeName);
      let iframe = null;
      if (!iframes || iframes.length === 0) {
        iframe = document.createElement('iframe') as HTMLIFrameElement;
      }
    });
  }

  /**
     * Opens a new window in which a rendered component can be printed.
     * 
     * @param html is the HTML content to be printed
     */
  private printHtmlInWindow(html: string) {
    let myWindow = window.open('', `print-${uuidv4()}`, 'height=400,width=600');
    myWindow.document.write('<html><head><title>Print</title>');
    // Add styling assets
    myWindow.document.write(`<link rel="stylesheet" href="${this._appConfig.config.clientBaseURL}/assets/printer.css" type="text/css" />`);
    myWindow.document.write(`<link rel="stylesheet" href="${this._appConfig.config.clientBaseURL}/assets/font-awesome.min.css" />`);
    myWindow.document.write(`<link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Montserrat:100,100i,200,200i,300,300i,400,400i,500,500i,600,600i,700,700i,800,800i,900,900i" type="text/css" />`);
    myWindow.document.write('</head><body >');
    myWindow.document.write(html);
    myWindow.document.write('</body></html>');
    myWindow.document.close();

    // Waiting for images to fully load
    myWindow.onload = function () {
      myWindow.focus();
      myWindow.print();
      myWindow.close();
    };


  }

  /**
   * Opens a new iframe in which a rendered component can be printed.
   * The created iframe is disposed after being printed or the dialog is dismissed.
   * 
   * @param html is the HTML content to be printed
   */
  private printHtmlInIframe(html: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        let iframe = document.createElement('iframe') as HTMLIFrameElement;
        this.currentIframeName = `printer-${uuidv4()}`;
        iframe.name = this.currentIframeName;
        iframe.style.position = 'absolute';
        iframe.style.top = '-1000000px';
        document.body.appendChild(iframe);
        iframe.contentDocument.write('<html><head><title>Print</title>');
        // Add styling assets
        iframe.contentDocument.write(`<link rel="stylesheet" href="${this._appConfig.config.clientBaseURL}/assets/printer.css" type="text/css" />`);
        iframe.contentDocument.write(`<link rel="stylesheet" href="${this._appConfig.config.clientBaseURL}/assets/font-awesome.min.css" />`);
        iframe.contentDocument.write(`<link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Montserrat:100,100i,200,200i,300,300i,400,400i,500,500i,600,600i,700,700i,800,800i,900,900i" type="text/css" />`);
        iframe.contentDocument.write('</head><body >');
        iframe.contentDocument.write(html);
        iframe.contentDocument.write('</body></html>');
        iframe.contentDocument.close();

        // Waiting for images to fully load
        const currentWindow = iframe.contentWindow;
        currentWindow.addEventListener('load', () => {
          currentWindow.focus();
          currentWindow.print();

          setTimeout(() => {
            currentWindow.close();

            // Delete iframe after printing event
            document.body.removeChild(iframe);
            resolve();
          }, 100);
        }, false);
      }
      catch (err) {
        reject(err);
      }
    });
  }

  /**
   * Opens a new iframe in which a rendered component can be printed in an Observable form.
   * The created iframe is disposed after being printed or the dialog is dismissed.
   * 
   * @param html is the HTML content to be printed
   */
  private printHtmlInIframe$(html: string, type?, objectType?) {
    return new Observable((obs) => {
      try {
        html = html.replace(/<pre[^>]*>/g, '<pre style="width:100%;white-space: pre-wrap;word-wrap: break-word;word-break: break-all;">').replace(/<\/pre>/g, '</pre>');
        let iframe = document.createElement('iframe') as HTMLIFrameElement;
        this.currentIframeName = `printer-${uuidv4()}`;

        iframe.name = this.currentIframeName;
        iframe.style.position = 'absolute';
        iframe.style.top = '-1000000px';
        document.body.appendChild(iframe);

        if (this.companyName)
          iframe.contentDocument.write('<html><head><title>' + this.companyName + ' Documentation Report</title>');
        else
          iframe.contentDocument.write('<html><head><title>Documentation Report</title>');
        // Add styling assets
        if (type == 'html')
          iframe.contentDocument.write(`<link rel="stylesheet" href="${this._appConfig.config.clientBaseURL}/assets/reportHtml.css" type="text/css" />`);
        else
          iframe.contentDocument.write(`<link rel="stylesheet" href="${this._appConfig.config.clientBaseURL}/assets/printer.css" type="text/css" />`);
          
        /*iframe.contentDocument.write(`<link rel="stylesheet" href="${this._appConfig.config.clientBaseURL}/assets/font-awesome.min.css" />`);*/
        iframe.contentDocument.write(`<link rel="stylesheet" href="${this._appConfig.config.clientBaseURL}/assets/font-awesome/css/all.min.css" />`);
        /*     iframe.contentDocument.write(`<link rel="stylesheet" href="${this._appConfig.config.clientBaseURL}/assets/si-icon.css" />`);*/
        iframe.contentDocument.write(`<link rel="stylesheet" href="${this._appConfig.config.clientBaseURL}/assets/v4-icon.css" />`);
        iframe.contentDocument.write(`<link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Montserrat:100,100i,200,200i,300,300i,400,400i,500,500i,600,600i,700,700i,800,800i,900,900i" type="text/css" />`);
        iframe.contentDocument.write('</head><body >');
        iframe.contentDocument.write(html);
        iframe.contentDocument.write('</body></html>');
        iframe.contentDocument.close();
        if (type == 'html') {
          const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
          const htmlContent = iframeDoc.documentElement.outerHTML;
          const blob = new Blob([htmlContent], { type: 'text/html' });
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.download = 'report.html';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          this.loader.hide();
        }
        else {
          const currentWindow = iframe.contentWindow;
          currentWindow.addEventListener('load', () => {
            currentWindow.focus();
            currentWindow.print();

            setTimeout(() => {
              currentWindow.close();
              document.body.removeChild(iframe);
              obs.next();
              obs.complete();
            }, 1000);
          }, false);
        }
        if (objectType=='CompanyDashboard')
          this.closeProgressBar.emit();

        this.printReportClose.emit();
      }
      catch (err) {
          console.error(`Can't print report: ${err}`);
          obs.next(err);
          obs.complete();
        };
      });
  }

  /**
   * Clears the content of an iframe.
   * 
   * @param html is the html string to be cleaned up
   * @returns a cleaned version of the html content.
   */
  public disposeIframeContent(name: string) {
    let iframes = document.getElementsByName(name);
    if (iframes && iframes.length > 0) {
      const iframe = iframes[0] as any;
      iframe.contentDocument.body.innerHTML = '';
      document.body.removeChild(iframe);
    }
  }

  /**
   * Cleans up the html content provided in the function.
   * Removes the next elements:
   * - video tags
   * 
   * @param html is the html string to be cleaned up
   * @returns a cleaned version of the html content.
   */
  private cleanHtml(html: string) {
    return html
      .replace(/<video .*?<\/video>/gm, '');
  }
}

import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { PrinterService } from './printer.service';
import { PrinterComponent } from './printer/printer.component';
import { DocumentTemplateComponent } from './templates/document/document.component';
import { PrinterHostDirective } from './printer-host.directive';
import { ContactTemplateComponent } from './templates/contact/contact.component';
import { PipesModule } from '../pipes/pipes.module';
import { FormInstanceTemplateComponent } from './templates/form-instance/form-instance.component';
import { CustomTemplateComponent } from './components/custom-template/custom-template.component';
import { KbTemplateComponent } from './templates/kb/kb.component';
import { PrinterUtility } from './printer-utility';
import { PdfHeaderComponent } from './components/pdf-header/pdf-header.component';
import { PdfRelationshipsComponent } from './components/pdf-relationships/pdf-relationships.component';
import { PdfFoldersComponent } from './components/pdf-folders/pdf-folders.component';
import { PdfInteractionsComponent } from './components/pdf-interactions/pdf-interactions.component';
import { PdfCredentialsComponent } from './components/pdf-credentials/pdf-credentials.component';
import { AccountTemplateComponent } from './templates/account/account.component';
import { AgreementTemplateComponent } from './templates/agreement/agreement.component';
import { ConfigurationTemplateComponent } from './templates/configuration/configuration.component';
import { PdfGeneralItemComponent } from './components/pdf-general-item/pdf-general-item.component';
import { DeviceTemplateComponent } from './templates/device/device.component';
import { PdfObjectNotesComponent } from './components/pdf-object-notes/pdf-object-notes.component';
import { CompanyTemplateComponent } from './templates/company/company.component';
import { PdfRelatedFormsComponent } from './components/pdf-related-forms/pdf-related-forms.component';
import { CabinetTemplateComponent } from './templates/cabinet/cabinet.component';
import { FacilityTemplateComponent } from './templates/facility/facility.component';
import { SiteTemplateComponent } from './templates/site/site.component';
import { PdfRelatedDevicesComponent } from './components/pdf-related-devices/pdf-related-devices.component';
import { PdfRelatedFacilitiesComponent } from './components/pdf-related-facilities/pdf-related-facilities.component';
import { PdfRelatedCabinetsComponent } from './components/pdf-related-cabinets/pdf-related-cabinets.component';
import { PdfRelatedIpNetworksComponent } from './components/pdf-related-ip-networks/pdf-related-ip-networks.component';
import { PdfRelatedAccountsComponent } from './components/pdf-related-accounts/pdf-related-accounts.component';
import { PdfRelatedContactsComponent } from './components/pdf-related-contacts/pdf-related-contacts.component';
import { PdfRelatedAgreementsComponent } from './components/pdf-related-agreements/pdf-related-agreements.component';
import { IPNetworkTemplateComponent } from './templates/ip-network/ip-network.component';
import { SharedModule } from '../../shared/shared.module';
import { TranslateModule } from '@ngx-translate/core';
import { PasswordsComponent } from './templates/passwords/passwords.component';
import { SynopsisComponent } from './templates/synopsis/synopsis.component';
import { ListingComponent } from './templates/listing/listing.component';
import { TableModule } from 'primeng/table';
import { PDFObjectListingComponent } from './components/pdf-object-listing/pdf-object-listing.component';
import { _translateModule } from '../../shared/pipes/Translate/_translate.module';

@NgModule({
    declarations: [
        PrinterComponent,
        DocumentTemplateComponent,
        PrinterHostDirective,
        ContactTemplateComponent,
        FormInstanceTemplateComponent,
        CustomTemplateComponent,
        KbTemplateComponent,
        PdfHeaderComponent,
        PdfRelationshipsComponent,
        PdfFoldersComponent,
        PdfInteractionsComponent,
        PdfCredentialsComponent,
        AccountTemplateComponent,
        AgreementTemplateComponent,
        ConfigurationTemplateComponent,
        PdfGeneralItemComponent,
        DeviceTemplateComponent,
        PdfObjectNotesComponent,
        CompanyTemplateComponent,
        PdfRelatedFormsComponent,
        CabinetTemplateComponent,
        FacilityTemplateComponent,
        SiteTemplateComponent,
        PdfRelatedDevicesComponent,
        PdfRelatedFacilitiesComponent,
        PdfRelatedCabinetsComponent,
        PdfRelatedIpNetworksComponent,
        PdfRelatedAccountsComponent,
        PdfRelatedContactsComponent,
        PdfRelatedAgreementsComponent,
        IPNetworkTemplateComponent,
        PasswordsComponent,
        SynopsisComponent,
        ListingComponent,
        PDFObjectListingComponent
    ],
    imports: [
        CommonModule,
        PipesModule,
        SharedModule,
        TranslateModule.forChild(),
        TableModule,
        _translateModule
    ],
    exports: [
        PrinterComponent
    ],
    providers: [
        PrinterService,
        DatePipe,
        PrinterUtility
    ]
})
export class PrinterModule { }

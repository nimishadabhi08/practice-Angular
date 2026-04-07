import { CommonModule } from '@angular/common';
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { WidgetModule } from '../layout/widget/widget.module';
import { UtilsModule } from '../layout/utils/utils.module';
import { ModalModule, BsModalRef } from 'ngx-bootstrap/modal';
import { SharedModule } from '../shared/shared.module';
import { AccountsService } from './accounts/accounts.service';
import { AccountsComponent } from './accounts/accounts.component';
import { DevicesComponent } from './devices/devices.component';
import { ConfigsComponent } from './configs/configs.component';
import { ConfigsService } from './configs/configs.service';
import { DevicesService } from './devices/devices.service';
import { DocumentService } from './document/document.service';
import { DocumentComponent } from './document/document.component';
import { KbListComponent } from './kbList/kbList.component';
import { KbListService } from './kbList/kbList.service';
import { FormsComponent } from './forms/forms.component';
import { FormsService } from './forms/forms.service';
import { AgreementsComponent } from './agreements/agreements.component';
import { AgreementsService } from './agreements/agreements.service';
import { ContactsComponent } from './contacts/contacts.component';
import { ContactsService } from './contacts/contacts.service';
import { AddEditAccountModal } from './accounts/add-edit-account/add-edit-account.component';
import { NKDatetimeModule } from '../components/ng2-datetime/ng2-datetime';
import { AddEditAgreementModal } from './agreements/add-edit-agreement/add-edit-agreement.component';
import { AddEditContactModal } from './contacts/add-edit-contact/add-edit-contact.component';
import { AddEditConfigModal } from './configs/add-edit-config/add-edit-config.component';
import { AddEditDeviceModal } from './devices/add-edit-device/add-edit-device.component';
import { AddEditKbListModal } from './kbList/add-edit-kbList/add-edit-kbList.component';
import { AddEditFormModal } from './forms/add-edit-form-instance/add-edit-forms.component';
import { DetailsKbListModal } from './kbList/details-kbList/details-kbList.component';
import { DetailsAccountModal } from './accounts/details-account/details-account.component';
import { DetailsAgreementModal } from './agreements/details-agreements/details-agreement.component';
import { DetailsContactModal } from './contacts/details-contact/details-contact.component';
import { DetailsDeviceModal } from './devices/details-device/details-device.component';
import { DetailsDocumentModal } from './document/details-document/details-document.component';
import { DetailsConfigModal } from './configs/details-config/details-config.component';
import { DetailsFormModal } from './forms/details-form-instance/details-form.component';
import { SynopsisDashboardComponent } from './synopsis-dasboard/synopsis-dasboard.component';
import { SynopsisDashboardService } from './synopsis-dasboard/synopsis-dasboard.service';
import { CompanyDashboardComponent } from './company-dashboard/company-dashboard.component';
import { CompanyDashboardService } from './company-dashboard/company-dashboard.service';
import { ListsService } from './lists/lists.service';
import { ListsComponent } from './lists/lists.component';
import { AddEditListModal } from './lists/add-edit-list/add-edit-list.component';
import { ROUTES } from './portal.routes';
import { DropdownModule } from 'primeng/dropdown';
import { PaginatorModule } from 'primeng/paginator';
import { MultiSelectModule } from 'primeng/multiselect';
import { FileUploadModule } from 'primeng/fileupload';
import { DialogModule } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { Utilities } from '../services/utilities';
import { AddEditDocumentModal } from './document/edit-document/add-edit-document.component';
import { DetailsListModal } from './lists/details-list/details-list.component';
import { AgmCoreModule, GoogleMapsAPIWrapper } from '@agm/core';
import {
  EditConfigRelationshipModalComponent
} from './configs/add-edit-config/edit-configs-reationships/edit-configs-relationship.component';
import {
  EditAgreementRelationshipModalComponent
} from './agreements/add-edit-agreement/edit-agreement-reationships/edit-agreement-relationship.component';
import {
  EditContactRelationshipModalComponent
} from './contacts/add-edit-contact/edit-contact-reationships/edit-contact-relationship.component';
import {
  EditDocumentRelationshipModalComponent
} from './document/edit-document/edit-document-relationships/edit-document-relationship.component';
import {
  EditDeviceRelationshipModalComponent
} from './devices/add-edit-device/edit-device-reationships/edit-device-relationship.component';
import { EditKblistRelationshipModalComponent } from './kbList/add-edit-kbList/edit-kblist-reationships/edit-kblist-relationship.component';
import { EditListRelationshipModalComponent } from './lists/add-edit-list/edit-lists-reationships/edit-list-relationship.component';
import { CheckboxModule } from 'primeng/checkbox';
import { EditRelationshipModalComponent } from './accounts/add-edit-account/edit-reationships/edit-relationship.component';
import { AddAccount } from './accounts/add-account/add-account.component';
import { AddAgreement } from './agreements/add-agreement/add-agreement.component';
import { AddConfig } from './configs/add-config/add-config.component';
import { AddContact } from './contacts/add-contact/add-contact.component';
import { AddDocument } from './document/add-document/add-document.component';
import { AddKb } from './kbList/add-kb/add-kb.component';
import { AddCompany } from './company-dashboard/add-company/add-company.component';
import { AddDevice } from './devices/add-device/add-device.component';
import { AddForm } from './forms/add-form-instance/add-form.component';
import { AddEditCompanyModal } from './company-dashboard/add-edit-company/add-edit-company.component';
import {
  EditCompanyRelationshipModalComponent
} from './company-dashboard/add-edit-company/edit-company-reationships/edit-company-relationship.component';
import { NgCircleProgressModule } from 'ng-circle-progress';
import { ListInfoModalComponent } from './devices/list-info/list-info.component';
import { EditFormsRelationshipModalComponent } from './forms/add-edit-form-instance/edit-forms-reationships/edit-forms-relationship.component';
import { EditNotesModalComponent } from './devices/add-edit-device/edit-notes/edit-notes.component';
import { CompanyListingModal } from './company-dashboard/company-listing/company-listing.component';
import { LightboxModule } from 'ngx-lightbox';
import { CurrentCompanyService } from '../services/current-company.service';
import { AdminSettingsComponent } from './admin-settings/admin-settings.component';
import { DashboardModule } from '../dashboard/dashboard.module';
import { CookieService } from 'ngx-cookie-service';
import { InputSwitchModule } from 'primeng/inputswitch';
import { MessageModule } from 'primeng/message';
import { PasswordsService } from './../view-points/passwords/passwords.service';
import { CompanyPrintableReports } from './company-dashboard/printable-reports/printable-reports.component';
import { PassportalIntegration } from './company-dashboard/passportal-integration/passportal-integration.component';
import { PassportalIntegrationService } from './company-dashboard/passportal-integration/service/passportal-integration.service';
import { CopyCompanyComponent } from './company-dashboard/copy-company/copy-company.component';
import { MyDocumentsComponent } from './my-documents/my-documents.component';
import { MyDocumentService } from './my-documents/my-documents.service';
import { AddSkilTypeModalComponent } from './contacts/add-edit-contact/add-skill-type/add-skill-type.component';
import { PrinterModule } from '../feature-modules/printer/printer.module';
import { MergeContactsComponent } from './contacts/merge-contacts/merge-contacts.component';
import { CompanyAgentsModal } from './company-dashboard/company-agents/company-agents.component';
import { AlertModule } from 'ngx-bootstrap/alert';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { ButtonsModule } from 'ngx-bootstrap/buttons';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { PopoverModule } from 'ngx-bootstrap/popover';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { TranslateModule } from '@ngx-translate/core';
import { NotificationsComponent } from './notifications/notifications.component';
import { TableFilteringModule } from '../components/table-filtering/table-filtering.module';
import { SelectModule } from '../components/ng-select/ng-select.module';
import { LoaderModule } from '../components/loader/loader.module';
import { ImageFullscreenViewerModule } from '../components/image-fullscreen-viewer/image-fullscreen-viewer.module';
import { TemplateFieldService } from './template-fields/template-fields.service';
import { DetailsTemplateFieldComponent } from './template-fields/details-template-field/details-template-field.component';
import { HelpLinkModule } from '../components/help-link/help-link.module';
import { ServicesComponent } from '../view-points/services/services.component';
import { DetailsServiceComponent } from '../view-points/services/details-service/details-service.component';
import { ModalsModule } from '../core/services/modals/modals.module';
import { PortalAddBaseComponent } from './base-classes/portal-add-base/portal-add-base.component';
import { FileRepositoriesComponent } from './file-repositories/file-repositories.component';
import { DetailsFileRepositoryComponent } from './file-repositories/details-file-repository/details-file-repository.component';
import { MatTreeModule } from '@angular/material/tree';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ShimmeringLoaderModule } from '../components/shimmering-loader/shimmering-loader.module';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { MergeCompaniesComponent } from './company-dashboard/merge-companies/merge-companies.component';
import { TemplateFieldsComponent } from './template-fields/template-fields.component';
import { DeviceManagementComponent } from './devices/management/management.component';
import { TypeService } from './admin-settings/groups-and-types/type.service';

import { PrintableReportOptionComponent } from './company-dashboard/printable-reports/printable-report-option/printable-report-option.component';

import { _translateModule } from '../shared/pipes/Translate/_translate.module';
import { UsescapeHTMLModule } from '../shared/pipes/usescapeHTML/usescapeHTML.module';
import { ConnectwiseIntegration } from './company-dashboard/connectwise-integration/connectwise-integration.component';
import { AutotaskComponent } from './company-dashboard/autotask/autotask.component';
import { PortalRotateUserListComponent } from './company-dashboard/company-agents/portal-rotate-user-list/portal-rotate-user-list.component';
import { LionGardMetrics } from './devices/liongard-metrics/liongard-metrics.component';
import { NgxJsonViewerModule } from 'ngx-json-viewer';
import { ManageServicesComponent } from './company-dashboard/manage-services/manage-services.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ModalModule.forRoot(),
    AlertModule.forRoot(),
    TooltipModule.forRoot(),
    ButtonsModule.forRoot(),
    BsDropdownModule.forRoot(),
    PaginationModule.forRoot(),
    PopoverModule.forRoot(),
    WidgetModule,
    UtilsModule,
    SelectModule,
    SharedModule,
    NgxDatatableModule,
    ROUTES,
    AccordionModule.forRoot(),
    TableModule,
    PaginatorModule,
    MultiSelectModule,
    DropdownModule,
    DialogModule,
    AgmCoreModule,
    FileUploadModule,
    CheckboxModule,
    LightboxModule,
    NKDatetimeModule,
    DashboardModule,
    NgCircleProgressModule.forRoot({
      // set defaults here
      'radius': 43,
      'space': -5,
      'outerStrokeGradient': false,
      'outerStrokeWidth': 5,
      'outerStrokeColor': '#4882c2',
      'innerStrokeColor': '#e7e8ea',
      'innerStrokeWidth': 5,
      'animateTitle': false,
      'animationDuration': 300,
      'showSubtitle': false,
      'showUnits': false,
      'showBackground': false,
      'startFromZero': false
    }),
    InputSwitchModule,
    MessageModule,
    PrinterModule,
    TranslateModule.forChild(),
    TableFilteringModule,
    ImageFullscreenViewerModule.forRoot(),
    HelpLinkModule,
    ModalsModule,
    MatTreeModule,
    MatProgressBarModule,
    ShimmeringLoaderModule,
    DragDropModule,
    AutoCompleteModule,
    _translateModule,
    UsescapeHTMLModule,
    NgxJsonViewerModule
  ],
  declarations: [
    AccountsComponent,
    DevicesComponent,
    ConfigsComponent,
    DocumentComponent,
    KbListComponent,
    FormsComponent,
    AgreementsComponent,
    ContactsComponent,
    AddEditAccountModal,
    AddEditAgreementModal,
    AddEditContactModal,
    AddEditConfigModal,
    AddEditDeviceModal,
    AddEditKbListModal,
    AddEditFormModal,
    DetailsKbListModal,
    DetailsAccountModal,
    DetailsAgreementModal,
    DetailsContactModal,
    DetailsDeviceModal,
    DetailsDocumentModal,
    DetailsConfigModal,
    SynopsisDashboardComponent,
    CompanyDashboardComponent,
    ListsComponent,
    AddEditListModal,
    AddEditDocumentModal,
    DetailsListModal,
    EditRelationshipModalComponent,
    EditConfigRelationshipModalComponent,
    EditAgreementRelationshipModalComponent,
    EditContactRelationshipModalComponent,
    EditDocumentRelationshipModalComponent,
    EditDeviceRelationshipModalComponent,
    EditKblistRelationshipModalComponent,
    EditListRelationshipModalComponent,
    AddAccount,
    AddAgreement,
    AddConfig,
    AddContact,
    AddDocument,
    AddKb,
    AddCompany,
    AddDevice,
    AddForm,
    AddEditCompanyModal,
    EditCompanyRelationshipModalComponent,
    ListInfoModalComponent,
    DetailsFormModal,
    EditFormsRelationshipModalComponent,
    EditNotesModalComponent,
    CompanyListingModal,
    AdminSettingsComponent,
    CompanyPrintableReports,
    MyDocumentsComponent,
    PassportalIntegration,
    AddSkilTypeModalComponent,
    CopyCompanyComponent,
    MergeContactsComponent,
    CompanyAgentsModal,
    NotificationsComponent,
    CompanyAgentsModal,
    TemplateFieldsComponent,
    DetailsTemplateFieldComponent,
    ServicesComponent,
    DetailsServiceComponent,
    PortalAddBaseComponent,
    FileRepositoriesComponent,
    DetailsFileRepositoryComponent,
    MergeCompaniesComponent,
    DeviceManagementComponent,
    PrintableReportOptionComponent,
    ConnectwiseIntegration,
    AutotaskComponent,
    PortalRotateUserListComponent,
    LionGardMetrics,
    ManageServicesComponent
  ],
  providers: [
    BsModalRef,
    AccountsService,
    DevicesService,
    ConfigsService,
    DocumentService,
    KbListService,
    FormsService,
    ListsService,
    AgreementsService,
    ContactsService,
    SynopsisDashboardService,
    CompanyDashboardService,
    CurrentCompanyService,
    Utilities,
    GoogleMapsAPIWrapper,
    CookieService,
    PasswordsService,
    MyDocumentService,
    PassportalIntegrationService,
    TemplateFieldService,
    TypeService
  ],
  exports: [
    PrintableReportOptionComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})

export class PortalModule {
}

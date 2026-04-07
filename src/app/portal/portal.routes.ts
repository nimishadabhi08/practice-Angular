import { Routes, RouterModule } from '@angular/router';
import { AccountsComponent } from './accounts/accounts.component';
import { DevicesComponent } from './devices/devices.component';
import { ConfigsComponent } from './configs/configs.component';
import { DocumentComponent } from './document/document.component';
import { KbListComponent } from './kbList/kbList.component';
import { FormsComponent } from './forms/forms.component';
import { AgreementsComponent } from './agreements/agreements.component';
import { ContactsComponent } from './contacts/contacts.component';
import { CompanyDashboardComponent } from './company-dashboard/company-dashboard.component';
import { ListsComponent } from './lists/lists.component';
import { AddEditAccountModal } from './accounts/add-edit-account/add-edit-account.component';
import { AddEditAgreementModal } from './agreements/add-edit-agreement/add-edit-agreement.component';
import { AddEditDeviceModal } from './devices/add-edit-device/add-edit-device.component';
import { AddEditConfigModal } from './configs/add-edit-config/add-edit-config.component';
import { DetailsDocumentModal } from './document/details-document/details-document.component';
import { AddEditKbListModal } from './kbList/add-edit-kbList/add-edit-kbList.component';
import { AddEditFormModal } from './forms/add-edit-form-instance/add-edit-forms.component';
import { AddEditContactModal } from './contacts/add-edit-contact/add-edit-contact.component';
import { AddEditListModal } from './lists/add-edit-list/add-edit-list.component';
import { DetailsAgreementModal } from './agreements/details-agreements/details-agreement.component';
import { DetailsContactModal } from './contacts/details-contact/details-contact.component';
import { DetailsConfigModal } from './configs/details-config/details-config.component';
import { DetailsDeviceModal } from './devices/details-device/details-device.component';
import { DetailsKbListModal } from './kbList/details-kbList/details-kbList.component';
import { DetailsListModal } from './lists/details-list/details-list.component';
import { DetailsAccountModal } from './accounts/details-account/details-account.component';
import { AddAccount } from './accounts/add-account/add-account.component';
import { AddAgreement } from './agreements/add-agreement/add-agreement.component';
import { AddConfig } from './configs/add-config/add-config.component';
import { AddContact } from './contacts/add-contact/add-contact.component';
import { AddDocument } from './document/add-document/add-document.component';
import { AddKb } from './kbList/add-kb/add-kb.component';
import { AddCompany } from './company-dashboard/add-company/add-company.component';
import { AddDevice } from './devices/add-device/add-device.component';
import { AddForm } from './forms/add-form-instance/add-form.component';
import { DetailsFormModal } from './forms/details-form-instance/details-form.component';
import { CompanyListingModal } from './company-dashboard/company-listing/company-listing.component';
import { AdminGuard } from '../guards/admin.guard';
import { SynopsisDashboardComponent } from './synopsis-dasboard/synopsis-dasboard.component';
import { CompanyPrintableReports } from './company-dashboard/printable-reports/printable-reports.component';
import { MyDocumentsComponent } from './my-documents/my-documents.component';
import { PassportalIntegration } from './company-dashboard/passportal-integration/passportal-integration.component';
import { NotificationsComponent } from './notifications/notifications.component';
import { ServicesComponent } from '../view-points/services/services.component';
import { DetailsServiceComponent } from '../view-points/services/details-service/details-service.component';
import { FileRepositoriesComponent } from './file-repositories/file-repositories.component';
import { DetailsFileRepositoryComponent } from './file-repositories/details-file-repository/details-file-repository.component';
import { TemplateFieldsComponent } from './template-fields/template-fields.component';
import { ManageServicesComponent } from './company-dashboard/manage-services/manage-services.component';
// noinspection TypeScriptValidateTypes

const routes: Routes = [
  { path: 'accounts', component: AccountsComponent, pathMatch: 'full', data: { title: 'Accounts List' } },
  { path: 'accounts/:id', component: AccountsComponent, pathMatch: 'full', data: { title: 'Accounts List' } },
  { path: 'accounts/:id/:editId', component: DetailsAccountModal, pathMatch: 'full', data: { title: 'Edit Account' } },
  { path: 'add-account', component: AddAccount, pathMatch: 'full', data: { title: 'Add Account' } },
  { path: 'add-account/:id', component: AddAccount, pathMatch: 'full', data: { title: 'Add Account' } },

  { path: 'devices', component: DevicesComponent, pathMatch: 'full', data: { title: 'Devices List' } },
  { path: 'devices/:id', component: DevicesComponent, pathMatch: 'full', data: { title: 'Devices List' } },
  { path: 'devices/:id/:editId', component: DetailsDeviceModal, pathMatch: 'full', data: { title: 'Edit Device' } },
  // { path: 'services/:id', component: DevicesComponent, pathMatch: 'full', data: { title: 'Service List', service: true } },
  { path: 'add-device', component: AddDevice, pathMatch: 'full', data: { title: 'Add Device' } },
  { path: 'add-device/:id', component: AddDevice, pathMatch: 'full', data: { title: 'Add Device' } },
  
  { path: 'configurations', component: ConfigsComponent, pathMatch: 'full', data: { title: 'Configs List' } },
  { path: 'configurations/:id', component: ConfigsComponent, pathMatch: 'full', data: { title: 'Configs List' } },
  { path: 'configurations/:id/:editId', component: DetailsConfigModal, pathMatch: 'full', data: { title: 'Edit Config' } },
  { path: 'add-configuration', component: AddConfig, pathMatch: 'full', data: { title: 'Add Config' } },
  { path: 'add-configuration/:id', component: AddConfig, pathMatch: 'full', data: { title: 'Add Config' } },

  { path: 'documents', component: DocumentComponent, pathMatch: 'full', data: { title: 'Document List' } },
  { path: 'documents/:id', component: DocumentComponent, pathMatch: 'full', data: { title: 'Document List' } },
  { path: 'documents/:id/:editId', component: DetailsDocumentModal, pathMatch: 'full', data: { title: 'Edit Document' } },
  { path: 'add-document', component: AddDocument, pathMatch: 'full', data: { title: 'Add Document' } },
  { path: 'add-document/:id', component: AddDocument, pathMatch: 'full', data: { title: 'Add Document' } },

  { path: 'kbs', component: KbListComponent, pathMatch: 'full', data: { title: 'KB List'} },
  { path: 'kbclass/:classId', component: KbListComponent , pathMatch: 'full', data: { title: 'KB List'} },
  { path: 'kbclass/:classId/:editId', component: DetailsKbListModal, pathMatch: 'full', data: { title: 'Edit KB' } },
  { path: 'kbs/:id', component: KbListComponent , pathMatch: 'full', data: { title: 'KB List'} },
  { path: 'kbs', component: KbListComponent, pathMatch: 'full', data: { title: 'KB List'} },
  { path: 'kbs/:id/:editId', component: DetailsKbListModal, pathMatch: 'full', data: { title: 'Edit KB' } },
  { path: 'add-kb', component: AddKb, pathMatch: 'full', data: { title: 'Add KB' } },
  { path: 'add-kb/:id', component: AddKb, pathMatch: 'full', data: { title: 'Add KB' } },

  { path: 'forms', component: FormsComponent, pathMatch: 'full', data: { title: 'Forms List' } },
  { path: 'forms/:id', component: FormsComponent, pathMatch: 'full', data: { title: 'Forms List' } },
  { path: 'forms/:id/:editId', component: DetailsFormModal, pathMatch: 'full', data: { title: 'Forms List' } },
  { path: 'add-form', component: AddForm, pathMatch: 'full', data: { title: 'Add Form' } },
  { path: 'add-form/:id/:typeid', component: AddForm, pathMatch: 'full', data: { title: 'Add Form' } },
  { path: 'add-form/:id', component: AddForm, pathMatch: 'full', data: { title: 'Add Form' } },

  { path: 'agreements', component: AgreementsComponent, pathMatch: 'full', data: { title: 'Agreements List' } },
  { path: 'agreements/:id', component: AgreementsComponent, pathMatch: 'full', data: { title: 'Agreements List' } },
  { path: 'agreements/:id/:editId', component: DetailsAgreementModal, pathMatch: 'full', data: { title: 'Edit Agreement' } },
  { path: 'add-agreement', component: AddAgreement, pathMatch: 'full', data: { title: 'Add Agreement' } },
  { path: 'add-agreement/:id', component: AddAgreement, pathMatch: 'full', data: { title: 'Add Agreement' } },

  { path: 'contacts', component: ContactsComponent, pathMatch: 'full', data: { title: 'Contacts List' } },
  { path: 'contacts/:id', component: ContactsComponent, pathMatch: 'full', data: { title: 'Contacts List' } },
  { path: 'contacts/:id/:editId', component: DetailsContactModal, pathMatch: 'full', data: { title: 'Edit Contacts' } },
  { path: 'add-contact', component: AddContact, pathMatch: 'full', data: { title: 'Add Contact' } },
  { path: 'add-contact/:id', component: AddContact, pathMatch: 'full', data: { title: 'Add Contact' } },

  { path: 'domains', component: DevicesComponent, pathMatch: 'full', data: { title: 'Devices List' } },
  { path: 'domains/:domain', component: DevicesComponent, pathMatch: 'full', data: { title: 'Devices List' } },
  { path: 'domains/:domain/:editId', component: DevicesComponent, pathMatch: 'full', data: { title: 'Edit Device' } },

  { path: 'lists', component: ListsComponent, pathMatch: 'full', data: { title: 'List' } },
  { path: 'lists/:id', component: DetailsListModal, pathMatch: 'full', data: { title: 'List' } },
  { path: 'lists/:id/:editId', component: AddEditListModal, pathMatch: 'full', data: { title: 'Edit List' } },

  { path: 'companies', component: CompanyListingModal, pathMatch: 'full', data: { title: 'Company List' } },
  { path: 'companies/:id', component: CompanyDashboardComponent, pathMatch: 'full', data: { title: 'Company Dashboard' } },
  { path: 'add-company', component: AddCompany, pathMatch: 'full', data: { title: 'Add Company' } },
  { path: 'add-company/:id', component: AddCompany, pathMatch: 'full', data: { title: 'Add Company' } },

  // admin-settings ROUTE
  { path: 'admin-settings', loadChildren: () => import('./admin-settings/admin-settings.module').then(m => m.AdminSettingsModule) },

  // Synopsis
  { path: 'printable-reports', component: CompanyPrintableReports, pathMatch: 'full', data: { title: 'Company Printable Reports' } },
  { path: 'my-portal/my-documents', component: MyDocumentsComponent, pathMatch: 'full', data: { title: 'My Document List' } },
  { path: 'my-portal/my-documents/:id', component: MyDocumentsComponent, pathMatch: 'full', data: { title: 'My Document List' } },
  { path: 'passportal-integration/:id', component: PassportalIntegration, pathMatch: 'full', data: { title: 'Passportal Integration' } },

  // Notifications
  { path: 'notifications', component: NotificationsComponent, pathMatch: 'full', data: { title: 'Notifications' } },

  // Template Fields
  { path: 'template-fields', component: TemplateFieldsComponent, pathMatch: 'full', data: { title: 'Template Fields' } },

  // Services
  { path: 'services/:id', component: ServicesComponent, pathMatch: 'full', data: { title: 'Service List' } },
  { path: 'services/:id/:editId', component: DetailsServiceComponent, pathMatch: 'full', data: { title: 'Service List' } },

  // File repositories
  { path: 'file-repositories', component: FileRepositoriesComponent, pathMatch: 'full', data: { title: 'File Repositories' } },
  { path: 'file-repositories/:id', component: DetailsFileRepositoryComponent, pathMatch: 'full', data: { title: 'File Repository' } },

  { path: 'manageServices/:id', component: ManageServicesComponent, pathMatch: 'full', data: { title: 'Manage Services' } },
];

export const ROUTES = RouterModule.forChild(routes);


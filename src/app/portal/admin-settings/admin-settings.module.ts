import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PaginatorModule } from 'primeng/paginator';
import { MultiSelectModule } from 'primeng/multiselect';
import { FileUploadModule } from 'primeng/fileupload';
import { AccordionModule } from 'primeng/accordion';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { TableModule } from 'primeng/table';
import { SharedModule } from '../../shared/shared.module';
import { MessageModule } from 'primeng/message';
import { InputSwitchModule } from 'primeng/inputswitch';
import { ROUTES_ADMIN_SETTINGS } from './admin-settings.routes';
import { RecoveryAndPurgeComponent } from './recovery-and-purge/recovery-and-purge.component';
import { PasswordPoliciesComponent } from './security/password-policies/password-policies.component';
import { AuthenticationComponent } from './security/authentication/authentication.component';
import { DisableItPortalComponent } from './security/disable-it-portal/disable-it-portal.component';
import { IpAccessComponent } from './security/ip-access/ip-access.component';
import { PortalExportComponent } from './security/portal-export/portal-export.component';
import { GenerateApiKeyComponent } from './security/generate-api-key/generate-api-key.component';
import { EditSamlModal } from './security/authentication/edit-saml/edit-saml.component';
import { UsersComponent } from './security/users/users.component';
import { AddContactComponent } from './security/users/add-edit-user-modal/add-contact/add-contact.component';
import { CompanyInfoComponent } from './site-settings/company-info/company-info.component';
import { CompanyGroupsComponent } from './groups-and-types/company-groups/company-groups.component';
import { AddEditCompanyGroupComponent } from './groups-and-types/company-groups/add-edit-company-group/add-edit-company-group.component';
import { ContactGroupsComponent } from './groups-and-types/contact-groups/contact-groups.component';
import { AddEditContactGroupComponent } from './groups-and-types/contact-groups/add-edit-contact-group/add-edit-contact-group.component';
import { AddIpRangeComponent } from './security/ip-access/add-ip-range/add-ip-range.component';
import { RecoveryAndPurgeService } from './recovery-and-purge/service/recovery-and-purge.service';
import { PasswordPoliciesService } from './security/password-policies/service/password-policies.service';
import { CompanyInfoService } from './site-settings/company-info/service/company-info.service';
import { GenerateApiKeyService } from './security/generate-api-key/service/generate-api-key.service';
import { AuthenticationService } from './security/authentication/service/authentication.service';
import { PortalExportService } from './security/portal-export/service/portal-export.service';
import { SecurityGroupsComponent } from './security/security-groups/security-groups.component';
import { SecurityGroupsService } from './security/security-groups/service/security-groups.service';
import { AddEditSecurityGroupModal } from './security/security-groups/add-edit-security-group/add-edit-security-group.component';
import { DisableITPortalService } from './security/disable-it-portal/service/disable-it-portal.service';
import { SiteOptionsComponent } from './site-settings/site-options/site-options.component';
import { SiteOptionsService } from './site-settings/site-options/service/site-options.service';
import { BrandingComponent } from './site-settings/branding/branding.component';
import { BrandingService } from './site-settings/branding/service/branding.service';
import { SmtpNotificationsComponent } from './site-settings/smtp-notifications/smtp-notifications.component';
import { SmtpNotificationsService } from './site-settings/smtp-notifications/service/smtp-notifications.service';
import { FileRepositoriesComponent } from './site-settings/file-repositories/file-repositories.component';
import { FileRepositoriesService } from './site-settings/file-repositories/service/file-repositories.service';
import { AddEditFileRepositoryModal } from './site-settings/file-repositories/add-edit-file-repository/add-edit-file-repository.component';
import { TemplatesComponent } from './site-settings/templates/templates.component';
import { TemplatesService } from './site-settings/templates/service/templates.service';
import { AddEditTemplateModal } from './site-settings/templates/add-edit-template/add-edit-template.component';
import { AddEditFieldComponent } from './site-settings/templates/add-edit-field/add-edit-field.component';
import { LicensingAndUpdatesComponent } from './site-settings/licensing-and-updates/licensing-and-updates.component';
import { LicensingService } from './site-settings/licensing-and-updates/service/licensing.service';
import { CheckUsageModal } from './site-settings/licensing-and-updates/components/check-usage-modal/check-usage-modal.component';
import { UserAccessComponent } from './security/log/user-access/user-access.component';
import { ClearLogsComponent } from './components/clear-logs/clear-logs.component';
import { AdminAccessComponent } from './security/log/admin-access/admin-access.component';
import { LoginLogoutComponent } from './security/log/login-logout/login-logout.component';
import { WidgetHeaderComponent } from './components/widget-header/widget-header.component';
import { PasswordAccessComponent } from './security/log/password-access/password-access.component';
import { PasswordChangesComponent } from './security/log/password-changes/password-changes.component';
import { LogsService } from './security/log/service/logs.service';
import { LogListModal } from './components/log-list/log-list.component';
import { ScoreboardComponent } from './site-settings/scoreboard/scoreboard.component';
import { ScoreboardService } from './site-settings/scoreboard/service/scoreboard.service';
import { AddEditScoreboardItemComponent } from './site-settings/scoreboard/add-edit-scoreboard-item/add-edit-scoreboard-item.component';
import { AccountTypesComponent } from './groups-and-types/account-types/account-types.component';
import { AddEditTypeModal } from './groups-and-types/components/add-edit-type/add-edit-type.component';
import { ClassListComponent } from './groups-and-types/components/class-list/class-list.component';
import { TypeListComponent } from './groups-and-types/components/type-list/type-list.component';
import { TabListComponent } from './groups-and-types/components/tab-list/tab-list.component';
import { TypeService } from './groups-and-types/type.service';
import { AddEditClassModal } from './groups-and-types/components/add-edit-class/add-edit-class.component';
import { AgreementTypesComponent } from './groups-and-types/agreement-types/agreement-types.component';
import { CompanyTypesComponent } from './groups-and-types/company-types/company-types.component';
import { FormTypesComponent } from './groups-and-types/form-types/form-types.component';
import { ConfigurationTypesComponent } from './groups-and-types/configuration-types/configuration-types.component';
import { DeviceTypesComponent } from './groups-and-types/device-types/device-types.component';
import { ContactTypesComponent } from './groups-and-types/contact-types/contact-types.component';
import { DocumentTypesComponent } from './groups-and-types/document-types/document-types.component';
import { TypeToMoveModal } from './groups-and-types/components/type-to-move/type-to-move';
import { SubTypeListComponent } from './groups-and-types/components/sub-type-list/sub-type-list.component';
import { AddEditSubTypeModal } from './groups-and-types/components/add-edit-sub-type/add-edit-sub-type.component';
import { KbTypesComponent } from './groups-and-types/kb-types/kb-types.component';
import { DeviceManagementProtocolsComponent } from './groups-and-types/device-management-protocols/device-management-protocols.component';
import { AddEditAttributeOptionModal } from './groups-and-types/components/add-edit-attribute-option/add-edit-attribute-option.component';
import { ServerServicesComponent } from './groups-and-types/server-services/server-services.component';
import { SkillTypesComponent } from './groups-and-types/skill-types/skill-types.component';
import { UsersService } from './security/users/service/users.service';
import { AddEditUserModal } from './security/users/add-edit-user-modal/add-edit-user.component';
import { CompanyGroupsService } from './groups-and-types/company-groups/service/company-groups.service';
import { ContactGroupsService } from './groups-and-types/contact-groups/service/contact-groups.service';
import { RepairShoprComponent } from './site-settings/integrations/repairshopr/repairshopr.component';
import { RepairShoprService } from './site-settings/integrations/repairshopr/service/repairshopr.service';
import { ConfigurationImportComponent } from './site-settings/configuration-import/configuration-import.component';
import { ConfigurationImportService } from './site-settings/configuration-import/service/configuration-import.service';
import { CreateRepositoryComponent } from './site-settings/configuration-import/create-repository/create-repository.component';
import { ClausesComponent } from './site-settings/configuration-import/clauses/clauses.component';
import { EditClauseComponent } from './site-settings/configuration-import/edit-clause/edit-clause.component';
import { SyncroMSPComponent } from './site-settings/integrations/syncromsp/syncromsp.component';
import { SyncroMSPService } from './site-settings/integrations/syncromsp/service/syncromsp.service';
import { BMSComponent } from './site-settings/integrations/bms/bms.component';
import { BMSService } from './site-settings/integrations/bms/service/bms.service';
import { IntegrationsComponent } from './site-settings/integrations/integrations.component';
import { IntegrationsService } from './site-settings/integrations/service/integrations.service';
import { AteraComponent } from './site-settings/integrations/atera/atera.component';
import { AteraService } from './site-settings/integrations/atera/service/atera.service';
import { IpAccessService } from './security/ip-access/service/ip-access-service';
import { NCentralComponent } from './site-settings/integrations/n-central/n-central.component';
import { DattoBackupComponent } from './site-settings/integrations/dattobackup/dattobackup.component';
import { DattoBackupService } from './site-settings/integrations/dattobackup/service/dattobackup.service';
import { SolarwindsComponent } from './site-settings/integrations/solarwinds/solarwinds.component';
import { SolarwindsService } from './site-settings/integrations/solarwinds/service/solarwinds.service';
import { WatchmanComponent } from './site-settings/integrations/watchman/watchman.component';
import { WatchmanService } from './site-settings/integrations/watchman/service/watchman.service';
import { EditDeviceTypeMappingComponent } from './site-settings/integrations/watchman/edit-device-type-mapping/edit-device-type-mapping.component';
import { CommitCRMComponent } from './site-settings/integrations/commitcrm/commitcrm.component';
import { CommitCRMService } from './site-settings/integrations/commitcrm/service/commitcrm.service';
//import { AutoTaskComponent } from './site-settings/integrations/autotask/autotask.component';
import { AutoTaskService } from './site-settings/integrations/autotask/service/autotask.service';
import { DattoAEMComponent } from './site-settings/integrations/dattoaem/dattoaem.component';
import { DattoAEMService } from './site-settings/integrations/dattoaem/service/dattoaem.service';
import { RadiusComponent } from './site-settings/integrations/radius/radius.component';
import { RadiusService } from './site-settings/integrations/radius/service/radius.service';
import { PassPortalMSPComponent } from './site-settings/integrations/passportalmsp/passportalmsp.component';
import { PassPortalMSPService } from './site-settings/integrations/passportalmsp/service/passportalmsp.service';
import { AuvikComponent } from './site-settings/integrations/auvik/auvik.component';
import { AuvikService } from './site-settings/integrations/auvik/service/auvik.service';
import { VsaComponent } from './site-settings/integrations/vsa/vsa.component';
import { VsaService } from './site-settings/integrations/vsa/service/vsa.service';
import { EditVsaDeviceTypeMappingComponent } from './site-settings/integrations/vsa/edit-vsa-device-type-mapping/edit-vsa-device-type-mapping.component';
import { ContinuumComponent } from './site-settings/integrations/continuum/continuum.component';
import { ContinuumService } from './site-settings/integrations/continuum/service/continuum.service';
import { AuthanvilComponent } from './site-settings/integrations/authanvil/authanvil.component';
import { AuthanvilService } from './site-settings/integrations/authanvil/service/authanvil.service';
import { DomotzComponent } from './site-settings/integrations/domotz/domotz.component';
import { DomotzService } from './site-settings/integrations/domotz/service/domotz.service';
import { FormsComponent } from './site-settings/forms/forms.component';
import { FormsService } from './site-settings/forms/forms.service';
import { AddEditFormComponent } from './site-settings/forms/add-edit-form/add-edit-form.component';
import { AddEditFormFieldComponent } from './site-settings/forms/add-edit-form-field/add-edit-form-field.component';
import { EditSectionComponent } from './site-settings/forms/edit-section/edit-section.component';
import { CompanyStatusesComponent } from './groups-and-types/company-statuses/company-statuses.component';
import { EditStatusComponent } from './groups-and-types/company-statuses/edit-status/edit-status.component';
import { GlobalAclsComponent } from './security/global-acls/global-acls.component';
import { GlobalAclsService } from './security/global-acls/service/global-acls.service';
import { TestAccessComponent } from './security/testaccess/testaccess.component';
import { TestAccessService } from './security/testaccess/service/testaccess.service';
import { NcentralComponent } from './site-settings/integrations/ncentral/ncentral.component';
import { NcentralService } from './site-settings/integrations/ncentral/service/ncentral.service';
//import { ConnectWiseComponent } from './site-settings/integrations/connectwise/connectwise.component';
import { ConnectWiseService } from './site-settings/integrations/connectwise/service/connectwise.service';
import { Office365Component } from './site-settings/integrations/office365/office365.component';
import { Office365Service } from './site-settings/integrations/office365/service/office365.service';
import { LinksComponent } from './site-settings/links/links.component';
import { LinksService } from './site-settings/links/service/links.service';
import { EditLinkComponent } from './site-settings/links/edit-link/edit-link.component';
import { PulsewayComponent } from './site-settings/integrations/pulseway/pulseway.component';
import { AutomateComponent } from './site-settings/integrations/automate/automate.component';
import { EditComputerTypeMappingComponent } from './site-settings/integrations/automate/edit-computer-type-mapping/edit-computer-type-mapping.component';
import { PulsewayService } from './site-settings/integrations/pulseway/service/pulseway.service';
import { NinjaService } from './site-settings/integrations/ninja/service/ninja.service';
import { NinjaComponent } from './site-settings/integrations/ninja/ninja.component';
import { VmwareComponent } from './site-settings/integrations/vmware/vmware.component';
import { VmwareService } from './site-settings/integrations/vmware/service/vmware.service';
import { AutomateService } from './site-settings/integrations/automate/service/automate.service';
import { CheckboxModule } from 'primeng/checkbox';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { FacilityTypesComponent } from './groups-and-types/facility-types/facility-types.component';
import { ItarianComponent } from './site-settings/integrations/itarian/itarian.component';
import { ItarianService } from './site-settings/integrations/itarian/service/itarian.service';
import { HaloComponent } from './site-settings/integrations/halo/halo.component';
import { HaloService } from './site-settings/integrations/halo/service/halo.service';
import { MassRenameComponent } from './site-settings/mass-rename/mass-rename.component';
import { MassRenameService } from './site-settings/mass-rename/service/mass-rename.service';
import { SmtpLogsComponent } from './site-settings/smtp-notifications/smtp-logs/smtp-logs.component';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { ModalModule } from 'ngx-bootstrap/modal';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { NimbleComponent } from './site-settings/integrations/nimble/nimble.component';
import { NimbleService } from './site-settings/integrations/nimble/service/nimble.service';
import { MoveSectionComponent } from './site-settings/templates/move-section/move-section.component';

import { RuleComponent } from './security/rules/rules.component';
import { RuleService } from './security/rules/service/rule.service';
import { RuleClausesComponent } from './security/rules/clauses/clauses.component';
import { RuleBreachLogsComponent } from './security/rules/breachlogs/breachlogs.component';
import { RuleEditClauseComponent } from './security/rules/edit-clause/edit-clause.component';
import { TranslateModule } from '@ngx-translate/core';
import { TableFilteringModule } from '../../components/table-filtering/table-filtering.module';
import { ScoreboardsComponent } from './site-settings/scoreboards/scoreboards.component';
import { AddScoreboardComponent } from './site-settings/scoreboards/add-scoreboard/add-scoreboard.component';
import { AddEditScoreboardComponent } from './site-settings/scoreboards/add-edit-scoreboard/add-edit-scoreboard.component';
import { MoveScoreboardModalComponent } from './site-settings/scoreboards/move-scoreboard-modal/move-scoreboard-modal.component';
import { FieldOptionsComponent } from './groups-and-types/components/field-options/field-options.component';
import { EditFieldAttrsModalComponent } from './groups-and-types/components/modals/edit-field-attrs-modal/edit-field-attrs-modal.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { AddUserComponent } from './security/users/add-user/add-user.component';
import { HelpLinkModule } from '../../components/help-link/help-link.module';
import { ModalsModule } from '../../core/services/modals/modals.module';
import { ObjectFieldValuesComponent } from './groups-and-types/object-field-values/object-field-values.component';
import { CredentialTypesComponent } from './groups-and-types/credential-types/credential-types.component';
import { CompanyAssignmentsComponent } from './groups-and-types/company-assignments/company-assignments.component';
import { DetailsCompanyAssignmentComponent } from './groups-and-types/company-assignments/details-company-assignment/details-company-assignment.component';
import { CalendarModule } from 'primeng/calendar';
import { LoaderModule } from '../../components/loader/loader.module';
import { ShimmeringLoaderModule } from '../../components/shimmering-loader/shimmering-loader.module';
import { CompanyGroupsTableComponent } from './groups-and-types/company-types/company-groups-table/company-groups-table.component';
import { CompanyAssignmentsTableComponent } from './groups-and-types/company-types/company-assignments-table/company-assignments-table.component';
import { CredentialTypesSectionComponent } from './groups-and-types/credential-types-section/credential-types-section.component';
import { CredentialTypesService } from './groups-and-types/credential-types-section/services/credential-types.service';

import { DuoComponent } from './site-settings/integrations/duo/duo.component';
import { DuoService } from './site-settings/integrations/duo/service/duo.service';
import { _translateModule } from '../../shared/pipes/Translate/_translate.module';

import { YubiKeyComponent } from './site-settings/integrations/yubikey/yubikey.component';
import { YubiKeyService } from './site-settings/integrations/yubikey/service/yubikey.service';
import { ImportTemplateComponent } from '../../shared/import-template/import-template.component';
import { AddEditExternalGroupModal } from './site-settings/links/add-edit-external-groups/add-edit-external-group.component';
import { MerakiComponent } from './site-settings/integrations/meraki/meraki.component';
import { MerakiService } from './site-settings/integrations/meraki/service/meraki.service';

import { HaveIBeenPwnedComponent } from './site-settings/integrations/haveibeenpwned/haveibeenpwned.component';
import { HaveIBeenPwnedService } from './site-settings/integrations/haveibeenpwned/service/haveibeenpwned.service';

import { ConnectwiseControlComponent } from './site-settings/integrations/connectwisecontrol/connectwise-control.component';
import { ConnectWiseControlService } from './site-settings/integrations/connectwisecontrol/service/connectwise_control.service';

import { PwnedLogsComponent } from './security/log/pwned-logs/pwnedlogs.component';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';

import { HarmonyComponent } from './site-settings/integrations/harmony/harmony.component';
import { HarmonyService } from './site-settings/integrations/harmony/service/harmony.service';

import { LiongardService } from './site-settings/integrations/lionGard/service/lionGard.service';
import { LionGardComponent } from './site-settings/integrations/lionGard/lionGard.component';
import { SplashtopComponent } from './site-settings/integrations/splashtop/splashtop.component';
import { SplashtopService } from './site-settings/integrations/splashtop/service/splashtop.service';


@NgModule({
  declarations: [
    RecoveryAndPurgeComponent,
    PasswordPoliciesComponent,
    AuthenticationComponent,
    DisableItPortalComponent,
    IpAccessComponent,
    PortalExportComponent,
    CompanyInfoComponent,
    GenerateApiKeyComponent,
    EditSamlModal,
    SecurityGroupsComponent,
    SiteOptionsComponent,
    BrandingComponent,
    AddEditSecurityGroupModal,
    SmtpNotificationsComponent,
    FileRepositoriesComponent,
    AddEditFileRepositoryModal,
    TemplatesComponent,
    AddEditTemplateModal,
    AddEditFieldComponent,
    LicensingAndUpdatesComponent,
    CheckUsageModal,
    UserAccessComponent,
    ClearLogsComponent,
    AdminAccessComponent,
    LoginLogoutComponent,
    WidgetHeaderComponent,
    PasswordAccessComponent,
    PasswordChangesComponent,
    LogListModal,
    ScoreboardComponent,
    AddEditScoreboardItemComponent,
    AccountTypesComponent,
    AddEditTypeModal,
    AddEditClassModal,
    ClassListComponent,
    TypeListComponent,
    TabListComponent,
    AgreementTypesComponent,
    CompanyTypesComponent,
    FormTypesComponent,
    ConfigurationTypesComponent,
    DeviceTypesComponent,
    ContactTypesComponent,
    DocumentTypesComponent,
    TypeToMoveModal,
    SubTypeListComponent,
    AddEditSubTypeModal,
    KbTypesComponent,
    DeviceManagementProtocolsComponent,
    AddEditAttributeOptionModal,
    ServerServicesComponent,
    SkillTypesComponent,
    UsersComponent,
    AddEditUserModal,
    AddContactComponent,
    CompanyGroupsComponent,
    AddEditCompanyGroupComponent,
    ContactGroupsComponent,
    AddEditContactGroupComponent,
    RepairShoprComponent,
    ConfigurationImportComponent,
    CreateRepositoryComponent,
    ClausesComponent,
    EditClauseComponent,
    SyncroMSPComponent,
    BMSComponent,
    IntegrationsComponent,
    AddIpRangeComponent,
    NCentralComponent,
    DattoBackupComponent,
    SolarwindsComponent,
    AteraComponent,
    AddIpRangeComponent,
    WatchmanComponent,
    EditDeviceTypeMappingComponent,
    CommitCRMComponent,
    //AutoTaskComponent,
    DattoAEMComponent,
    Office365Component,
    RadiusComponent,
    PassPortalMSPComponent,
    AuvikComponent,
    VsaComponent,
    EditVsaDeviceTypeMappingComponent,
    ContinuumComponent,
    AuthanvilComponent,
    DomotzComponent,
    FormsComponent,
    AddEditFormComponent,
    AddEditFormFieldComponent,
    EditSectionComponent,
    CompanyStatusesComponent,
    EditStatusComponent,
    GlobalAclsComponent,
    TestAccessComponent,
    NcentralComponent,
    //ConnectWiseComponent,
    LinksComponent,
    EditLinkComponent,
    //ConnectWiseComponent,
    PulsewayComponent,
    NinjaComponent,
    VmwareComponent,
    AutomateComponent,
    EditComputerTypeMappingComponent,
    FacilityTypesComponent,
    ItarianComponent,
    RuleClausesComponent,
    RuleEditClauseComponent,
    RuleBreachLogsComponent,
    RuleComponent,
    HaloComponent,
    MassRenameComponent,
    SmtpLogsComponent,
    NimbleComponent,
    MoveSectionComponent,
    ScoreboardsComponent,
    AddScoreboardComponent,
    AddEditScoreboardComponent,
    MoveScoreboardModalComponent,
    MoveSectionComponent,
    FieldOptionsComponent,
    EditFieldAttrsModalComponent,
    AddUserComponent,
    ObjectFieldValuesComponent,
    CredentialTypesComponent,
    CompanyAssignmentsComponent,
    DetailsCompanyAssignmentComponent,
    CompanyGroupsTableComponent,
    CompanyAssignmentsTableComponent,
    CredentialTypesSectionComponent,
    DuoComponent,
    YubiKeyComponent,
    HaveIBeenPwnedComponent,
    PwnedLogsComponent,
    AddEditExternalGroupModal,
    MerakiComponent,
    HarmonyComponent,
    LionGardComponent,
    ConnectwiseControlComponent,
    SplashtopComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    MultiSelectModule,
    NgxDatatableModule,
    TableModule,
    PaginationModule.forRoot(),
    PaginatorModule,
    SharedModule,
    ROUTES_ADMIN_SETTINGS,
    InputSwitchModule,
    TooltipModule.forRoot(),
    ReactiveFormsModule,
    ModalModule.forRoot(),
    FileUploadModule,
    MessageModule,
    AccordionModule,
    BsDropdownModule.forRoot(),
    CheckboxModule,
    AutoCompleteModule,
    TranslateModule.forChild(),
    TableFilteringModule,
    DragDropModule,
    HelpLinkModule,
    ModalsModule,
    CalendarModule,
    ShimmeringLoaderModule,
    _translateModule,
    NgxMaterialTimepickerModule
  ],
  providers: [
    RecoveryAndPurgeService,
    PasswordPoliciesService,
    CompanyInfoService,
    GenerateApiKeyService,
    AuthenticationService,
    PortalExportService,
    SecurityGroupsService,
    DisableITPortalService,
    SiteOptionsService,
    BrandingService,
    SmtpNotificationsService,
    FileRepositoriesService,
    TemplatesService,
    LicensingService,
    LogsService,
    ScoreboardService,
    TypeService,
    UsersService,
    CompanyGroupsService,
    ContactGroupsService,
    ConfigurationImportService,
    SyncroMSPService,
    BMSService,
    IntegrationsService,
    AteraService,
    IpAccessService,
    RepairShoprService,
    SolarwindsService,
    WatchmanService,
    DattoBackupService,
    SolarwindsService,
    CommitCRMService,
    AutoTaskService,
    DattoAEMService,
    Office365Service,
    RadiusService,
    PassPortalMSPService,
    AuvikService,
    VsaService,
    ContinuumService,
    AuthanvilService,
    DomotzService,
    FormsService,
    GlobalAclsService,
    TestAccessService,
    NcentralService,
    //ConnectWiseService,
    LinksService,
    ConnectWiseService,
    PulsewayService,
    NinjaService,
    VmwareService,
    AutomateService,
    ItarianService,
    RuleService,
    HaloService,
    MassRenameService,
    NimbleService,
    CredentialTypesService,
    DuoService,
    YubiKeyService,
    HaveIBeenPwnedService,
    MerakiService,
    HarmonyService,
    LiongardService,
    ConnectWiseControlService,
    SplashtopService
  ]
})
export class AdminSettingsModule { }

import { Routes, RouterModule } from '@angular/router';
import { RecoveryAndPurgeComponent } from './recovery-and-purge/recovery-and-purge.component';
import { PasswordPoliciesComponent } from './security/password-policies/password-policies.component';
import { AuthenticationComponent } from './security/authentication/authentication.component';
import { DisableItPortalComponent } from './security/disable-it-portal/disable-it-portal.component';
import { IpAccessComponent } from './security/ip-access/ip-access.component';
import { PortalExportComponent } from './security/portal-export/portal-export.component';
import { CompanyInfoComponent } from './site-settings/company-info/company-info.component';
import { GenerateApiKeyComponent } from './security/generate-api-key/generate-api-key.component';
import { SecurityGroupsComponent } from './security/security-groups/security-groups.component';
import { SiteOptionsComponent } from './site-settings/site-options/site-options.component';
import { BrandingComponent } from './site-settings/branding/branding.component';
import { SmtpNotificationsComponent } from './site-settings/smtp-notifications/smtp-notifications.component';
import { FileRepositoriesComponent } from './site-settings/file-repositories/file-repositories.component';
import { TemplatesComponent } from './site-settings/templates/templates.component';
import { LicensingAndUpdatesComponent } from './site-settings/licensing-and-updates/licensing-and-updates.component';
import { UserAccessComponent } from './security/log/user-access/user-access.component';
import { AdminAccessComponent } from './security/log/admin-access/admin-access.component';
import { LoginLogoutComponent } from './security/log/login-logout/login-logout.component';
import { PasswordAccessComponent } from './security/log/password-access/password-access.component';
import { PasswordChangesComponent } from './security/log/password-changes/password-changes.component';
import { ScoreboardComponent } from './site-settings/scoreboard/scoreboard.component';
import { AccountTypesComponent } from './groups-and-types/account-types/account-types.component';
import { AgreementTypesComponent } from './groups-and-types/agreement-types/agreement-types.component';
import { CompanyTypesComponent } from './groups-and-types/company-types/company-types.component';
import { FormTypesComponent } from './groups-and-types/form-types/form-types.component';
import { ConfigurationTypesComponent } from './groups-and-types/configuration-types/configuration-types.component';
import { DeviceTypesComponent } from './groups-and-types/device-types/device-types.component';
import { ContactTypesComponent } from './groups-and-types/contact-types/contact-types.component';
import { DocumentTypesComponent } from './groups-and-types/document-types/document-types.component';
import { KbTypesComponent } from './groups-and-types/kb-types/kb-types.component';
import { DeviceManagementProtocolsComponent } from './groups-and-types/device-management-protocols/device-management-protocols.component';
import { ServerServicesComponent } from './groups-and-types/server-services/server-services.component';
import { SkillTypesComponent } from './groups-and-types/skill-types/skill-types.component';
import { UsersComponent } from './security/users/users.component';
import { CompanyGroupsComponent } from './groups-and-types/company-groups/company-groups.component';
import { ContactGroupsComponent } from './groups-and-types/contact-groups/contact-groups.component';
import { RepairShoprComponent } from './site-settings/integrations/repairshopr/repairshopr.component';
import { ConfigurationImportComponent } from './site-settings/configuration-import/configuration-import.component';
import { SyncroMSPComponent } from './site-settings/integrations/syncromsp/syncromsp.component';
import { BMSComponent } from './site-settings/integrations/bms/bms.component';
import { IntegrationsComponent } from './site-settings/integrations/integrations.component';
import { DattoBackupComponent } from './site-settings/integrations/dattobackup/dattobackup.component';
import { SolarwindsComponent } from './site-settings/integrations/solarwinds/solarwinds.component';
import { AteraComponent } from './site-settings/integrations/atera/atera.component';
import { WatchmanComponent } from './site-settings/integrations/watchman/watchman.component';
import { CommitCRMComponent } from './site-settings/integrations/commitcrm/commitcrm.component';
import { NCentralComponent } from './site-settings/integrations/n-central/n-central.component';
import { AutoTaskComponent } from './site-settings/integrations/autotask/autotask.component';
import { DattoAEMComponent } from './site-settings/integrations/dattoaem/dattoaem.component';
import { Office365Component } from './site-settings/integrations/office365/office365.component';
import { RadiusComponent } from './site-settings/integrations/radius/radius.component';
import { PassPortalMSPComponent } from './site-settings/integrations/passportalmsp/passportalmsp.component';
import { AuvikComponent } from './site-settings/integrations/auvik/auvik.component';
import { VsaComponent } from './site-settings/integrations/vsa/vsa.component';
import { ContinuumComponent } from './site-settings/integrations/continuum/continuum.component';
import { AuthanvilComponent } from './site-settings/integrations/authanvil/authanvil.component';
import { DomotzComponent } from './site-settings/integrations/domotz/domotz.component';
import { FormsComponent } from './site-settings/forms/forms.component';
import { CompanyStatusesComponent } from './groups-and-types/company-statuses/company-statuses.component';
import { GlobalAclsComponent } from './security/global-acls/global-acls.component';
import { TestAccessComponent } from './security/testaccess/testaccess.component';
import { NcentralComponent } from './site-settings/integrations/ncentral/ncentral.component';
import { ConnectWiseComponent } from './site-settings/integrations/connectwise/connectwise.component';
import { LinksComponent } from './site-settings/links/links.component';
import { PulsewayComponent } from './site-settings/integrations/pulseway/pulseway.component';
import { NinjaComponent } from './site-settings/integrations/ninja/ninja.component';
import { VmwareComponent } from './site-settings/integrations/vmware/vmware.component';
import { AutomateComponent } from './site-settings/integrations/automate/automate.component';
import { FacilityTypesComponent } from './groups-and-types/facility-types/facility-types.component';
import { ItarianComponent } from './site-settings/integrations/itarian/itarian.component';
import { RuleComponent } from './security/rules/rules.component';
import { HaloComponent } from './site-settings/integrations/halo/halo.component';
import { MassRenameComponent } from './site-settings/mass-rename/mass-rename.component';
import { NimbleComponent } from './site-settings/integrations/nimble/nimble.component';
import { ScoreboardsComponent } from './site-settings/scoreboards/scoreboards.component';
import { AddScoreboardComponent } from './site-settings/scoreboards/add-scoreboard/add-scoreboard.component';
import { AddUserComponent } from './security/users/add-user/add-user.component';
import { CredentialTypesComponent } from './groups-and-types/credential-types/credential-types.component';
import { CompanyAssignmentsComponent } from './groups-and-types/company-assignments/company-assignments.component';
import { DuoComponent } from './site-settings/integrations/duo/duo.component';
import { YubiKeyComponent } from './site-settings/integrations/yubikey/yubikey.component';
import { HaveIBeenPwnedComponent } from './site-settings/integrations/haveibeenpwned/haveibeenpwned.component';
import { PwnedLogsComponent } from './security/log/pwned-logs/pwnedlogs.component';
import { MerakiComponent } from './site-settings/integrations/meraki/meraki.component';
import { HarmonyComponent } from './site-settings/integrations/harmony/harmony.component';
import { LionGardComponent } from './site-settings/integrations/lionGard/lionGard.component';
import { ConnectwiseControlComponent } from './site-settings/integrations/connectwisecontrol/connectwise-control.component';
import { SplashtopComponent } from './site-settings/integrations/splashtop/splashtop.component';
import { AdminGuard } from '../../guards/admin.guard';


const routes: Routes = [
  { path: 'recovery-and-purge/:object', component: RecoveryAndPurgeComponent, pathMatch: 'full', data: { title: 'Recovery & Purge' } },
  { path: 'site-settings/mass-rename', component: MassRenameComponent, pathMatch: 'full', data: { title: 'Mass Rename' } },
  { path: 'site-settings/company-info', component: CompanyInfoComponent, pathMatch: 'full', data: { title: 'Company Info' } },
  { path: 'site-settings/licensing-and-updates', component: LicensingAndUpdatesComponent, pathMatch: 'full', data: { title: 'Licensing & Updates' } },
  { path: 'security/password-policies', component: PasswordPoliciesComponent, pathMatch: 'full', data: { title: 'Password Policies' } },
  { path: 'security/authentication', component: AuthenticationComponent, pathMatch: 'full', data: { title: 'Authentication' } },
  { path: 'security/disable-it-portal', component: DisableItPortalComponent, pathMatch: 'full', data: { title: 'Disable IT Portal' } },
  { path: 'security/ip-access', component: IpAccessComponent, pathMatch: 'full', data: { title: 'IP Access' } },
  { path: 'security/portal-export', component: PortalExportComponent, pathMatch: 'full', data: { title: 'Portal Export' } },
  { path: 'security/generate-api-key', component: GenerateApiKeyComponent, pathMatch: 'full', data: { title: 'Generate API Key' } },
  { path: 'security/security-groups', component: SecurityGroupsComponent, pathMatch: 'full', data: { title: 'Security Groups' } },
  { path: 'security/logs/user-access', component: UserAccessComponent, pathMatch: 'full', data: { title: 'User Access' } },
  { path: 'security/logs/admin-access', component: AdminAccessComponent, pathMatch: 'full', data: { title: 'Admin Access' } },
  { path: 'security/logs/login-logout', component: LoginLogoutComponent, pathMatch: 'full', data: { title: 'Login/Logout Logs' } },
  { path: 'security/logs/password-access', component: PasswordAccessComponent, pathMatch: 'full', data: { title: 'Password Access Logs' } },
  { path: 'security/logs/password-changes', component: PasswordChangesComponent, pathMatch: 'full', data: { title: 'Password Change Logs' } },
  { path: 'site-settings/site-options', component: SiteOptionsComponent, pathMatch: 'full', data: { title: 'Site Options' } },
  { path: 'site-settings/branding', component: BrandingComponent, pathMatch: 'full', data: { title: 'Branding' } },
  { path: 'site-settings/smtp-notifications', component: SmtpNotificationsComponent, pathMatch: 'full', data: { title: 'SMTP/Notifications' } },
  { path: 'site-settings/file-repositories', component: FileRepositoriesComponent, pathMatch: 'full', data: { title: 'File Repositories' } },
  { path: 'site-settings/templates', component: TemplatesComponent, pathMatch: 'full', data: { title: 'Templates' } },
  { path: 'site-settings/scoreboard', component: ScoreboardComponent, pathMatch: 'full', data: { title: 'Scoreboard' } },
  { path: 'site-settings/scoreboards', component: ScoreboardsComponent, pathMatch: 'full', data: { title: 'Scoreboards' } },
  { path: 'site-settings/add-scoreboard', component: AddScoreboardComponent, pathMatch: 'full', data: { title: 'Add Scoreboard' } },
  { path: 'groups-and-types/account-types', component: AccountTypesComponent, pathMatch: 'full', data: { title: 'Account Types' } },
  { path: 'groups-and-types/agreement-types', component: AgreementTypesComponent, pathMatch: 'full', data: { title: 'Agreement Types' } },
  { path: 'groups-and-types/company-types', component: CompanyTypesComponent, pathMatch: 'full', data: { title: 'Company Types' } },
  { path: 'groups-and-types/facility-types', component: FacilityTypesComponent, pathMatch: 'full', data: { title: 'Facility Types' } },
  { path: 'groups-and-types/form-types', component: FormTypesComponent, pathMatch: 'full', data: { title: 'Form Types' } },
  { path: 'groups-and-types/configuration-types', component: ConfigurationTypesComponent, pathMatch: 'full', data: { title: 'Configuration Types' } },
  { path: 'groups-and-types/device-types', component: DeviceTypesComponent, pathMatch: 'full', data: { title: 'Device Types' } },
  { path: 'groups-and-types/contact-types', component: ContactTypesComponent, pathMatch: 'full', data: { title: 'Contact Types' } },
  { path: 'groups-and-types/document-types', component: DocumentTypesComponent, pathMatch: 'full', data: { title: 'Document Types' } },
  { path: 'groups-and-types/kb-categories', component: KbTypesComponent, pathMatch: 'full', data: { title: 'Kb Categories' } },
  { path: 'groups-and-types/device-management-protocols', component: DeviceManagementProtocolsComponent, pathMatch: 'full', data: { title: 'Device Management Protocols' } },
  { path: 'groups-and-types/server-services', component: ServerServicesComponent, pathMatch: 'full', data: { title: 'Services' } },
  { path: 'groups-and-types/skill-types', component: SkillTypesComponent, pathMatch: 'full', data: { title: 'Skill Types' } },
  { path: 'groups-and-types/company-statuses', component: CompanyStatusesComponent, pathMatch: 'full', data: { title: 'Company Statuses' } },
  { path: 'groups-and-types/company-assignments', component: CompanyAssignmentsComponent, pathMatch: 'full', data: { title: 'Company Assignments' } },
  { path: 'security/users', component: UsersComponent, pathMatch: 'full', data: { title: 'Users' } },
  { path: 'security/users/add-user', component: AddUserComponent, pathMatch: 'full', data: { title: 'Add User' } },
  { path: 'groups-and-types/company-groups', component: CompanyGroupsComponent, pathMatch: 'full', data: { title: 'Company Groups' } },
  { path: 'groups-and-types/contact-groups', component: ContactGroupsComponent, pathMatch: 'full', data: { title: 'Contact Groups' } },
  { path: 'site-settings/integrations/repairshopr', component: RepairShoprComponent, pathMatch: 'full', data: { title: 'RepairShopr' } },
  { path: 'site-settings/configuration-import', component: ConfigurationImportComponent, pathMatch: 'full', data: { title: 'Configuration Import' } },
  { path: 'site-settings/integrations', component: IntegrationsComponent, pathMatch: 'full', data: { title: 'Integrations' } },
  { path: 'site-settings/integrations/dattobackup', component: DattoBackupComponent, pathMatch: 'full', data: { title: 'Datto Backup' } },
  { path: 'site-settings/integrations/syncromsp', component: SyncroMSPComponent, pathMatch: 'full', data: { title: 'SyncroMSP' } },
  { path: 'site-settings/integrations/solarwinds', component: SolarwindsComponent, pathMatch: 'full', data: { title: 'Solarwinds' } },
  { path: 'site-settings/integrations/bms', component: BMSComponent, pathMatch: 'full', data: { title: 'BMS' } },
  { path: 'site-settings/integrations/atera', component: AteraComponent, pathMatch: 'full', data: { title: 'Atera' } },
  { path: 'site-settings/integrations/commitcrm', component: CommitCRMComponent, pathMatch: 'full', data: { title: 'CommitCRM' } },
  { path: 'site-settings/integrations/ncentral', component: NCentralComponent, pathMatch: 'full', data: { title: 'RepairShopr' } },
  { path: 'site-settings/integrations/watchman', component: WatchmanComponent, pathMatch: 'full', data: { title: 'Watchman' } },
  { path: 'site-settings/integrations/commitcrm', component: CommitCRMComponent, pathMatch: 'full', data: { title: 'CommitCRM' } },
  { path: 'site-settings/integrations/autotask', component: AutoTaskComponent, pathMatch: 'full', data: { title: 'Datto AutoTask' } },
  { path: 'site-settings/integrations/dattoaem', component: DattoAEMComponent, pathMatch: 'full', data: { title: 'Datto AEM' } },
  { path: 'site-settings/integrations/office365', component: Office365Component, pathMatch: 'full', data: { title: 'Office365' } },
  { path: 'site-settings/integrations/radius', component: RadiusComponent, pathMatch: 'full', data: { title: 'Radius' } },
  { path: 'site-settings/integrations/passportalmsp', component: PassPortalMSPComponent, pathMatch: 'full', data: { title: 'PassPortalMSP' } },
  { path: 'site-settings/integrations/auvik', component: AuvikComponent, pathMatch: 'full', data: { title: 'Datto AEM' } },
  { path: 'site-settings/integrations/vsa', component: VsaComponent, pathMatch: 'full', data: { title: 'VSA' } },
  { path: 'site-settings/integrations/continuum', component: ContinuumComponent, pathMatch: 'full', data: { title: 'Continuum' } },
  { path: 'site-settings/integrations/authanvil', component: AuthanvilComponent, pathMatch: 'full', data: { title: 'AuthAnvil' } },
  { path: 'site-settings/integrations/domotz', component: DomotzComponent, pathMatch: 'full', data: { title: 'Domotz' } },
  { path: 'site-settings/integrations/meraki', component: MerakiComponent, pathMatch: 'full', data: { title: 'Meraki' } },
  { path: 'site-settings/forms', component: FormsComponent, pathMatch: 'full', data: { title: 'Form' }, canActivate: [AdminGuard] },
  { path: 'security/global-acls', component: GlobalAclsComponent, pathMatch: 'full', data: { title: 'Global ACL' } },
  { path: 'security/testaccess', component: TestAccessComponent, pathMatch: 'full', data: { title: 'Test Access' } },
  { path: 'site-settings/integrations/n-central', component: NcentralComponent, pathMatch: 'full', data: { title: 'N-central' } },
  { path: 'site-settings/integrations/connectwise', component: ConnectWiseComponent, pathMatch: 'full', data: { title: 'ConnectWise' } },
  { path: 'site-settings/links', component: LinksComponent, pathMatch: 'full', data: { title: 'Links' } },
  { path: 'site-settings/integrations/connectwise', component: ConnectWiseComponent, pathMatch: 'full', data: { title: 'ConnectWise' } },
  { path: 'site-settings/integrations/pulseway', component: PulsewayComponent, pathMatch: 'full', data: { title: 'Pulseway' } },
  { path: 'site-settings/integrations/ninja-rmm', component: NinjaComponent, pathMatch: 'full', data: { title: 'Ninja RMM' } },
  { path: 'site-settings/integrations/vmware', component: VmwareComponent, pathMatch: 'full', data: { title: 'VMware' } },
  { path: 'site-settings/integrations/automate', component: AutomateComponent, pathMatch: 'full', data: { title: 'Automate' } },
  { path: 'site-settings/integrations/itarian', component: ItarianComponent, pathMatch: 'full', data: { title: 'Itarian' } },
  { path: 'site-settings/integrations/halo', component: HaloComponent, pathMatch: 'full', data: { title: 'Halo' } },
  { path: 'site-settings/integrations/nimble', component: NimbleComponent, pathMatch: 'full', data: { title: 'Nimble' } },
  { path: 'security/rules', component: RuleComponent, pathMatch: 'full', data: { title: 'Security Rules' } },
  { path: 'site-settings/integrations/halo', component: HaloComponent, pathMatch: 'full', data: { title: 'Halo' } },
  { path: 'groups-ad-types/credential-types', component: CredentialTypesComponent, pathMatch: 'full', data: { title: 'Credential Types' } },
  { path: 'groups-and-types/companies', component: CompanyTypesComponent, pathMatch: 'full', data: { title: 'Company Types' } },
  { path: 'groups-and-types/credential-types', component: CredentialTypesComponent, pathMatch: 'full', data: { title: 'Credential Types' } },
  { path: 'site-settings/integrations/duo', component: DuoComponent, pathMatch: 'full', data: { title: 'Duo' } },
  { path: 'site-settings/integrations/yubikey', component: YubiKeyComponent, pathMatch: 'full', data: { title: 'YubiKey' } },
  { path: 'site-settings/integrations/haveibeenpwned', component: HaveIBeenPwnedComponent, pathMatch: 'full', data: { title: 'HaveIBeenPwned' } },
  { path: 'site-settings/integrations/connectwisecontrol', component: ConnectwiseControlComponent, pathMatch: 'full', data: { title: 'ConnectWiseControl' } },
  { path: 'security/logs/pwned-logs', component: PwnedLogsComponent, pathMatch: 'full', data: { title: 'Pwned Logs' } },
  { path: 'site-settings/integrations/harmony', component: HarmonyComponent, pathMatch: 'full', data: { title: 'Harmony' } },
  { path: 'site-settings/integrations/liongard', component: LionGardComponent, pathMatch: 'full', data: { title: 'LionGard' } },
  { path: 'site-settings/integrations/splashtop', component: SplashtopComponent, pathMatch: 'full', data: { title: 'Splahtop' } },

];

export const ROUTES_ADMIN_SETTINGS = RouterModule.forChild(routes);

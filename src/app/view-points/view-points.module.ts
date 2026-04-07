import { CommonModule } from '@angular/common';
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { WidgetModule } from '../layout/widget/widget.module';
import { UtilsModule } from '../layout/utils/utils.module';
import { ModalModule, BsModalRef } from 'ngx-bootstrap/modal';
import { SharedModule } from '../shared/shared.module';
import { AgmCoreModule, GoogleMapsAPIWrapper } from '@agm/core';
import { CheckboxModule } from 'primeng/checkbox';
import { SitesComponent } from './sites/sites.component';
import { FacilitiesComponent } from './facilities/facilities.component';
import { CabinetsComponent } from './cabinets/cabinets.component';
import { IpNetworksComponent } from './ip-networks/ip-networks.component';
import { PasswordsComponent } from './passwords/passwords.component';
import { SitesService } from './sites/sites.service';
import { FacilitiesService } from './facilities/facilities.service';
import { CabinetsService } from './cabinets/cabinets.service';
import { IpNetworksService } from './ip-networks/ip-networks.service';
import { PasswordsService } from './passwords/passwords.service';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { MultiSelectModule } from 'primeng/multiselect';
import { Utilities } from '../services/utilities';
import { ServicesService } from './services/services.service';
import { DetailsCabinetModal } from './cabinets/details-cabinet/details-cabinet.component';
import { DetailsSiteModal } from './sites/details-site/details-site.component';
import { AddPasswordComponent } from './passwords/add-edit-password/add-edit-password.component';
import { AddEditSiteModal } from './sites/add-edit-site/add-edit-site.component';
import { AddEditFacilitiesModal } from './facilities/add-edit-facilites/add-edit-facilities.template';
import { AddEditcabinetModal } from './cabinets/add-edit-cabinet/add-edit-cabinet.template';
import { AddEditIpNetworkModal } from './ip-networks/edit-ip-netwrok/add-edit-ip-network.template';
import { NKDatetimeModule } from '../components/ng2-datetime/ng2-datetime';
import { DetailsFacilitesModal } from './facilities/details-facilites/details-facilities.component';
import { DetailsIpNetworkModal } from './ip-networks/details-ip-network/details-ip-network.component';
import {
  EditFaclityRelationshipModalComponent
} from './facilities/add-edit-facilites/edit-facilities-reationships/edit-facility-relationship.component';
import {
  EditSiteRelationshipModalComponent
} from './sites/add-edit-site/edit-site-reationships/edit-site-relationship.component';
import {
  EditcabinetRelationshipModalComponent
} from './cabinets/add-edit-cabinet/edit-cabinet-reationships/edit-cabinet-relationship.component';
import {
  EditIpnetworkRelationshipModalComponent
} from './ip-networks/edit-ip-netwrok/edit-ip-network-reationships/edit-ip-network-relationship.component';
import { FroalaEditorModule, FroalaViewModule } from 'angular-froala-wysiwyg';
import { DropdownModule } from 'primeng/dropdown';
import { AddFacility } from './facilities/add-facility/add-facility.component';
import { AddIpNetwork } from './ip-networks/add-ip-network/add-ip-network.component';
import { AddSite } from './sites/add-site/add-site.component';
import { AddCabinet } from './cabinets/add-cabinet/add-cabinet.component';
import { CookieService } from 'ngx-cookie-service';
import { ROUTES } from './view-points.routes';
import { MoveSiteComponent } from './sites/move-site/move-site.component';
import { PipesModule } from '../feature-modules/pipes/pipes.module';
import { PrinterModule } from '../feature-modules/printer/printer.module';
import { FileUploadModule } from 'primeng/fileupload';

import { VMWareHostsComponent } from './vmwarehosts/vmwarehosts.component';
import { VMWareVMsComponent } from './vmwarevms/vmwarevms.component';
import { AccordionModule } from 'primeng/accordion';
import { AlertModule } from 'ngx-bootstrap/alert';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { ButtonsModule } from 'ngx-bootstrap/buttons';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { PopoverModule } from 'ngx-bootstrap/popover';
import { TranslateModule } from '@ngx-translate/core';
import { VmwarevmDetailsModalComponent } from './vmwarevms/vmwarevm-details-modal/vmwarevm-details-modal.component';
import { DevicesService } from '../portal/devices/devices.service';
import { AddEditServiceComponent } from './services/add-edit-service/add-edit-service.component';
// import { PortalModule } from '../portal/portal.module';
import { CheckPasswordModalComponent } from './passwords/check-password-modal/check-password-modal.component';
import { TableFilteringModule } from '../components/table-filtering/table-filtering.module';
import { SelectModule } from '../components/ng-select/ng-select.module';
import { SharePointRepositoryComponent } from './sharepoint-repository/sharepoint-repository.component';
import { SharePointRepositoryService } from './sharepoint-repository/service/sharepoint_repository_service';
import { HelpLinkModule } from '../components/help-link/help-link.module';
import { _translateModule } from '../shared/pipes/Translate/_translate.module';
import { DirectoryComponent } from './directory/directory.component';
import { UsescapeHTMLModule } from '../shared/pipes/usescapeHTML/usescapeHTML.module';
import { LightboxModule } from 'ngx-lightbox';

@NgModule({
    declarations: [
        SitesComponent,
        //ServicesComponent,
        FacilitiesComponent,
        CabinetsComponent,
        IpNetworksComponent,
        PasswordsComponent,
        DetailsCabinetModal,
        DetailsSiteModal,
        AddPasswordComponent,
        AddEditSiteModal,
        AddEditFacilitiesModal,
        AddEditcabinetModal,
        AddEditIpNetworkModal,
        DetailsFacilitesModal,
        DetailsIpNetworkModal,
        EditFaclityRelationshipModalComponent,
        EditSiteRelationshipModalComponent,
        EditcabinetRelationshipModalComponent,
        EditIpnetworkRelationshipModalComponent,
        AddFacility,
        AddIpNetwork,
        AddSite,
        AddCabinet,
        MoveSiteComponent,
        VMWareHostsComponent,
        VMWareVMsComponent,
        VmwarevmDetailsModalComponent,
        AddEditServiceComponent,
        //DetailsServiceComponent,
        CheckPasswordModalComponent,
        SharePointRepositoryComponent,
        DirectoryComponent
    ],
    imports: [
        ROUTES,
        CommonModule,
        SharedModule,
        FormsModule,
        ModalModule.forRoot(),
        AlertModule.forRoot(),
        TooltipModule.forRoot(),
        ButtonsModule.forRoot(),
        BsDropdownModule.forRoot(),
        PaginationModule.forRoot(),
        WidgetModule,
        UtilsModule,
        SelectModule,
        NgxDatatableModule,
        AccordionModule,
        TableModule,
        PaginatorModule,
        NKDatetimeModule,
        MultiSelectModule,
        AgmCoreModule,
        FroalaEditorModule.forRoot(),
        FroalaViewModule.forRoot(),
        DropdownModule,
        CheckboxModule,
        PopoverModule.forRoot(),
        PipesModule,
        PrinterModule,
        FileUploadModule,
        TranslateModule.forChild(),
        // PortalModule,
        TableFilteringModule,
        HelpLinkModule,
        _translateModule,
       UsescapeHTMLModule,
      LightboxModule
    ],
    providers: [
        BsModalRef,
        SitesService,
        ServicesService,
        FacilitiesService,
        CabinetsService,
        IpNetworksService,
        PasswordsService,
        Utilities,
        GoogleMapsAPIWrapper,
        CookieService,
        DevicesService,
        SharePointRepositoryService
    ],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})

export class ViewPointsModule {
}

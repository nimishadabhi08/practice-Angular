import { Routes, RouterModule } from '@angular/router';
import { SitesComponent } from './sites/sites.component';
import { DetailsSiteModal } from './sites/details-site/details-site.component';
import { FacilitiesComponent } from './facilities/facilities.component';
import { DetailsFacilitesModal } from './facilities/details-facilites/details-facilities.component';
import { CabinetsComponent } from './cabinets/cabinets.component';
import { DetailsCabinetModal } from './cabinets/details-cabinet/details-cabinet.component';
import { AddCabinet } from './cabinets/add-cabinet/add-cabinet.component';
import { IpNetworksComponent } from './ip-networks/ip-networks.component';
import { DetailsIpNetworkModal } from './ip-networks/details-ip-network/details-ip-network.component';
import { PasswordsComponent } from './passwords/passwords.component';
import { ServicesComponent } from './services/services.component';
import { AddFacility } from './facilities/add-facility/add-facility.component';
import { AddIpNetwork } from './ip-networks/add-ip-network/add-ip-network.component';
import { AddSite } from './sites/add-site/add-site.component';
import { VMWareHostsComponent } from './vmwarehosts/vmwarehosts.component';
import { VMWareVMsComponent } from './vmwarevms/vmwarevms.component';
import { DetailsServiceComponent } from './services/details-service/details-service.component';
import { SharePointRepositoryComponent } from './sharepoint-repository/sharepoint-repository.component';
import { DirectoryComponent } from './directory/directory.component';

const routes: Routes = [
  { path: 'sites', component: SitesComponent, pathMatch: 'full', data: { title: 'Site List' } },
  { path: 'sites/:id/:editId', component: DetailsSiteModal, pathMatch: 'full', data: { title: 'Site List' } },
  { path: 'facilities', component: FacilitiesComponent, pathMatch: 'full', data: { title: 'Facility List' } },
  { path: 'facilities/:id/:editId', component: DetailsFacilitesModal, pathMatch: 'full', data: { title: 'Facility List' } },
  { path: 'cabinets', component: CabinetsComponent, pathMatch: 'full', data: { title: 'Cabinet List' } },
  { path: 'cabinets/:id/:editId', component: DetailsCabinetModal, pathMatch: 'full', data: { title: 'Site List' } },
  { path: 'add-cabinets', component: AddCabinet, pathMatch: 'full', data: { title: 'Add Cabinet' } },
  { path: 'add-cabinet', component: AddCabinet, pathMatch: 'full', data: { title: 'Add Cabinet' } },
  { path: 'ipnetworks', component: IpNetworksComponent, pathMatch: 'full', data: { title: 'IP Network List' } },
  { path: 'ipnetworks/:id/:editId', component: DetailsIpNetworkModal, pathMatch: 'full', data: { title: 'IP Network List' } },
  { path: 'passwords', component: PasswordsComponent, pathMatch: 'full', data: { title: 'Password List' } },
  { path: 'services', component: ServicesComponent, pathMatch: 'full', data: { title: 'Service List' } },
  //{ path: 'services/:id', component: ServicesComponent, pathMatch: 'full', data: { title: 'Service List' } },
  //{ path: 'services/:id/:editId', component: DetailsServiceComponent, pathMatch: 'full', data: { title: 'Service List' } },
  { path: 'add-facility', component: AddFacility, pathMatch: 'full', data: { title: 'AddFacility' } },
  { path: 'add-facility/:id', component: AddFacility, pathMatch: 'full', data: { title: 'AddFacility' } },
  { path: 'add-ip-network', component: AddIpNetwork, pathMatch: 'full', data: { title: 'AddIpNetwork' } },
  { path: 'add-site', component: AddSite, pathMatch: 'full', data: { title: 'AddSite' } },
  { path: 'vmwarehosts', component: VMWareHostsComponent, pathMatch: 'full', data: { title: 'VMWare Hosts' } },
  { path: 'vmwarevms', component: VMWareVMsComponent, pathMatch: 'full', data: { title: 'VMWare VMs' } },
  { path: 'sharepoint-repositories/:id', component: SharePointRepositoryComponent, pathMatch: 'full', data: { title: 'SharePoint Repositories' } },
  { path: 'directory', component: DirectoryComponent, pathMatch: 'full', data: { title: 'Directory List' } },
];

export const ROUTES = RouterModule.forChild(routes);


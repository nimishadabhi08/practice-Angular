import { Routes, RouterModule } from '@angular/router';
import { MyPasswordListComponent } from './containers/my-password-list/my-password-list.component';
import { MySettingsComponent } from './containers/my-settings/my-settings.component';

const routes: Routes = [
  { path: 'my-settings', component: MySettingsComponent, pathMatch: 'full', data: { title: 'My Settings' } },
  { path: 'my-passwords', component: MyPasswordListComponent, pathMatch: 'full', data: { title: 'My Passwords' } },
  { path: 'my-passwords/:id', component: MyPasswordListComponent, pathMatch: 'full', data: { title: 'My Passwords' } }
];

export const ROUTES_MY_PORTAL = RouterModule.forChild(routes);

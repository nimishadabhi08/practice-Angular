
// noinspection TypeScriptValidateTypes

import { RouterModule, Routes } from "@angular/router";
import { CredentialLinkComponent } from "./credential-link.component";
const routes: Routes = [
  {
    path: '', component: CredentialLinkComponent
  },
];

export const ROUTES = RouterModule.forChild(routes);


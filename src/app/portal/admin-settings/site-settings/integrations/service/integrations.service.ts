import { Injectable } from '@angular/core';
import { of, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class IntegrationsService {

  constructor() { }

  getIntegrations() {
    return of(integrationsList)
      .pipe(
        map(this._sortIntegrationsLinks)
      );
  }

  private _sortIntegrationsLinks(integrations: Integration[]) {

    for (let integrationGroup of integrations) {
      integrationGroup.links.sort((a, b) => a.prioritySorted || b.prioritySorted ? 0 : (a.title < b.title ? -1 : 1));
    }

    return integrations;
  }

}

const integrationsList: Integration[] = [
  {
    title: 'PSAs',
    links: [
      { title: 'autotask', src: 'https://www.itportal.com/v4/images/box-autotask.PNG?rID=3', url: 'autotask', prioritySorted: true },
      { title: 'connectwise', src: 'https://www.itportal.com/v4/images/box-connectwise.PNG?rID=3', url: 'connectwise' },
      //{ title: 'connectwise', src: 'https://www.itportal.com/v4/images/box-connectwise.PNG?rID=3', externalLink: '/portal3/#ajax-config/?rID=Integration&RDM=939619' },


      { title: 'commitcrm', src: 'https://www.itportal.com/v4/images/box-commitcrm.PNG?rID=3', url: 'commitcrm' },
      { title: 'atera', src: 'https://www.itportal.com/v4/images/box-atera.PNG?rID=3', url: 'atera' },
      { title: 'bms', src: 'https://www.itportal.com/v4/images/box-bms.PNG?rID=d3', url: 'bms' },
      { title: 'rs', src: 'https://www.itportal.com/v4/images/box-rs.PNG?rID=5', url: 'repairshopr' },
      { title: 'syncromsp', src: 'https://www.itportal.com/v4/images/box-syncromsp.PNG?rID=4', url: 'syncromsp' },
      { title: 'halo', src: 'https://www.itportal.com/v4/images/box-halo.png?rID=4', url: 'halo' },
      { title: 'cloudblue', src: 'https://www.itportal.com/v4/images/box-cloudblue.PNG?rID=4', url: 'harmony' },
    ]
  },
  {
    title: 'RMMs',
    links: [
      { title: 'aem', src: 'https://www.itportal.com/v4/images/box-aem.PNG?rID=4</A', url: 'dattoaem', prioritySorted: true },
      { title: 'continuum', src: 'https://www.itportal.com/v4/images/box-continuum.PNG?rID=3', url: 'continuum' },

      { title: 'ninja', src: 'https://www.itportal.com/v4/images/box-ninja.PNG?rID=3', url: 'ninja-rmm' },

      { title: 'automate', src: 'https://www.itportal.com/v4/images/box-automate.PNG?rID=4', url: 'automate' },
      { title: 'vsa', src: 'https://www.itportal.com/v4/images/box-vsa.PNG?rID=3', url: 'vsa' },

      { title: 'watchman', src: 'https://www.itportal.com/v4/images/box-watchman.PNG?rID=5', url: 'watchman' },

      { title: 'solarwinds-reportmanager', src: 'https://www.itportal.com/v4/images/box-nable.PNG?rID=4', url: 'n-central' },

      { title: 'solarwinds-msp', src: 'https://www.itportal.com/v4/images/box-solarwinds-rmm.png?rID=34', url: 'solarwinds' },
      //{ title: 'solarwinds-msp', src: 'https://www.itportal.com/v4/images/box-solarwinds-rmm.PNG?rID=3', externalLink: '/portal3/#ajax-config/?rID=Integration&RDM=939619' },

      { title: 'pulseway', src: 'https://www.itportal.com/v4/images/box-pulseway.PNG?rID=5', url: 'pulseway' },
      //{ title: 'pulseway', src: 'https://www.itportal.com/v4/images/box-pulseway.PNG?rID=3', externalLink: '/portal3/#ajax-config/?rID=Integration&RDM=939619' },

      { title: 'auvik', src: 'https://www.itportal.com/v4/images/box-auvik.png?rID=5d', url: 'auvik' },
      //{ title: 'auvik', src: 'https://www.itportal.com/v4/images/box-auvik.PNG?rID=3', externalLink: '/portal3/#ajax-config/?rID=Integration&RDM=939619' },

      { title: 'domotz', src: 'https://www.itportal.com/v4/images/box-domotz.PNG?rID=4', url: 'domotz' },
      //{ title: 'domotz', src: 'https://www.itportal.com/v4/images/box-domotz.PNG?rID=3', externalLink: '/portal3/#ajax-config/?rID=Integration&RDM=939619' },

      { title: 'solarwinds-api', src: 'https://www.itportal.com/v4/images/box-nable-api.png', url: 'ncentral' },

      { title: 'itarian', src: 'https://www.itportal.com/v4/images/box-itarian.png', url: 'itarian' },
      { title: 'meraki', src: 'https://www.itportal.com/v4/images/box-meraki.png', url: 'meraki' },
      { title: 'splashtop', src: 'https://www.itportal.com/v4/images/box-splashtop.png', url: 'splashtop' },

    ]
  },
  {
    title: 'Authentication',
    links: [
      { title: 'radius', src: 'https://www.itportal.com/v4/images/box-radius.PNG?rID=3d', url: 'radius' },
      //{ title: 'radius', src: 'https://www.itportal.com/v4/images/box-radius.PNG?rID=3d', externalLink: '/portal3/#ajax-config/?rID=Integration&RDM=939619' },

      { title: 'authanvil', src: 'https://www.itportal.com/v4/images/box-authanvil.PNG?rID=45', url: 'authanvil' },
      //{ title: 'authanvil', src: 'https://www.itportal.com/v4/images/box-authanvil.PNG?rID=3', externalLink: '/portal3/#ajax-config/?rID=Integration&RDM=939619' },

      /*{ title: 'duo', src: 'https://www.itportal.com/v4/images/box-duo.png?rID=5d3', externalLink: 'http://kb.siportal.com/portal3/kb/#article/?rID=KB&KBID=7249&Method=View&Permalink=3F28241D47786040465B535C627E705C484753566771703F3F44DBE2ACCC0F0EB34087843CA8201DEE1497E0308E876D923018ABBACAFC1407351DE68D38D81E6162B9' }*/

      { title: 'duo', src: 'https://www.itportal.com/v4/images/box-duo.png?rID=5d3', url: 'duo' },

      { title: 'yubikey', src: 'https://www.itportal.com/v4/images/box-yubico.png?rID=5d3', url: 'yubikey' }
    ]
  },
  {
    title: 'Data',
    links: [
      { title: 'passportal', src: 'https://www.itportal.com/v4/images/box-passportal.PNG?rID=3', url: 'passportalmsp' },
      //{ title: 'passportal', src: 'https://www.itportal.com/v4/images/box-passportal.PNG?rID=3', externalLink: '/portal3/#ajax-config/?rID=Integration&RDM=939619' },

      { title: 'vmware', src: 'https://www.itportal.com/v4/images/box-vmware.PNG?rID=3</A', url: 'vmware' },

      { title: '365', src: 'https://www.itportal.com/v4/images/box-365.PNG?rID=3', url: 'office365' },
      //{ title: '365', src: 'https://www.itportal.com/v4/images/box-365.PNG?rID=3', externalLink: '/portal3/#ajax-config/?rID=Integration&RDM=939619' },

      { title: 'datto', src: 'https://www.itportal.com/v4/images/box-datto.png', url: 'dattobackup' },

      { title: 'lucidcharts', src: 'https://www.itportal.com/v4/images/box-lucidcharts.png?rID=3', externalLink: 'http://kb.siportal.com/portal3/kb/#article/?rID=KB&KBID=7344&Method=View&Permalink=3F28241D47717F5D425B535C6271705C48465356617B703F3F4CDAF096C20D71B7B29A86265A2A6EE6E3AED12998BD7580080A834A23837C342D0E8BA211E973774543' },

      { title: 'Gliffy', src: 'https://www.itportal.com/v4/images/box-Gliffy.png?rID=3', externalLink: 'http://kb.siportal.com/portal3/kb/#article/?rID=KB&KBID=7293&Method=View&Permalink=3F28241D47786040465B535C627E705C484658566770703F3F44DBE2ACCC0900B2438B813CA33812961F9FFD38BA8F506A2B10A6A2CAFD000F0622D583C8C32A507DAA' },

      { title: 'drawio', src: 'https://www.itportal.com/v4/images/box-drawio.png?rID=3', externalLink: 'http://kb.siportal.com/?U=7lwarM4h' },

      { title: 'Nimble', src: 'https://www.itportal.com/v4/images/box-nimble.png?rID=3', url: 'nimble' },

      { title: ';--have i been pwned?', src: 'https://www.itportal.com/v4/images/box-haveibeenpawned.png?rID=33', url: 'haveibeenpwned' },

      { title: 'Connectwise Control', src: 'https://www.itportal.com/v4/images/box-control.png', url: 'connectwisecontrol' },

      { title: 'liongard', src: 'https://www.it-portal.com/v4/images/box-liongard.PNG?rID=3', url: 'liongard' },

      { title: 'sharepoint', src: 'https://www.itportal.com/v4/images/box-sharepoint.PNG', externalLink: 'https://kb.itportal.com/?U=HHUdWoJB' },
      
      { title: 'teams', src: 'https://www.itportal.com/v4/images/box-teams.PNG', externalLink: 'https://kb.itportal.com/?U=HHUdWoJB' },
    ]
  }
];

interface Integration {
  title: string;
  links: {
    title: string;
    src: string;
    externalLink?: string;
    prioritySorted?: boolean;
    url?: string;
  }[];

}

import { SelectOptionData } from "../../components/ng-select/ng-select.models";

export const select2DefaultData: SelectOptionData[] = [{
  id: 'Magellanic',
  text: 'Large Magellanic Cloud'
},
{
  id: 'Andromeda',
  text: 'Andromeda Galaxy'
},
{
  id: 'Sextans',
  text: 'Sextans A'
}];


export const select2GroupedData: SelectOptionData[] = [{
  id: '1',
  text: 'NFC EAST',
  children: [
    {
      id: '11',
      text: 'Dallas Cowboys'
    },
    {
      id: '12',
      text: 'New York Giants'
    },
    {
      id: '13',
      text: 'Philadelphia Eagles'
    },
    {
      id: '14',
      text: 'Washington Redskins'
    }
  ]
}, {
  id: '2',
  text: 'NFC NORTH',
  children: [
    {
      id: '21',
      text: 'Chicago Bears'
    },
    {
      id: '22',
      text: 'Detroit Lions'
    },
    {
      id: '23',
      text: 'Green Bay Packers'
    },
    {
      id: '24',
      text: 'Minnesota Vikings'
    }
  ]
}, {
  id: '3',
  text: 'NFC SOUTH',
  children: [
    {
      id: '31',
      text: 'Atlanta Falcons'
    },
    {
      id: '32',
      text: 'Carolina Panthers'
    },
    {
      id: '33',
      text: 'New Orleans Saints'
    },
    {
      id: '34',
      text: 'Tampa Bay Buccaneers'
    }
  ]
}];

export const selectAllObjects: SelectOptionData[] = [{
  id: '',
  text: 'Select to list all objects'
},
{
  id: 'Account',
  text: 'List all accounts'
},
{
  id: 'Agreement',
  text: 'List all agreements'
},
{
  id: 'Company',
  text: 'List all companies'
},
{
  id: 'Contact',
  text: 'List all contacts'
},
{
  id: 'ConfigObject',
  text: 'List all configurations'
},
{
  id: 'Device',
  text: 'List all devices'
},
{
  id: 'Document',
  text: 'List all documents'
},
{
  id: 'KB',
  text: 'List all KBs'
},
{
  id: 'KB-1',
  text: 'List all KBs not assigned to a company'
},
{
  id: 'Facility',
  text: 'List all facilities'
},
{
  id: 'IPNetwork',
  text: 'List all IP networks'
},
{
  id: 'Site',
  text: 'List all sites'
},
{
  id: 'Cabinet',
  text: 'List all cabinets'
}
];

export interface TemplateConfig {
  layout: {
    variant: string
    dir: string,
    staticMenu: boolean | string;
    zoom: boolean,
    customizer: {
      hidden: boolean
    },
    sidebar: {
      collapsed: boolean,
      size: string,
      backgroundColor: string,
      backgroundImage: boolean,
      backgroundImageURL: string
    }
  };
}

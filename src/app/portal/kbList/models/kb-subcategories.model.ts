export interface KBSubCategoriesModel {
  KBSubCategories: KBSubCategory[];
}

export interface KBSubCategory {
  KBSubCategoryID: string;
  KBSubCategoryName: string;
  Selected: boolean;
}

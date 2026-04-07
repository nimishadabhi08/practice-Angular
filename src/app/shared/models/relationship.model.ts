import { ObjectType } from "./enums/object-type.enum";

export interface Relationship {
  icon: string;
  name: string;
  type: string;
  description: string;
  Notes: string;
  ClientID: number;
  ItemID: number;
  ItemType: ObjectType;
}

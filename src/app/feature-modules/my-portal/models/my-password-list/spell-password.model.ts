export interface SpellPassword {
  PasswordEncoded: string;
  PasswordSpelling: Spelling[];
}

export interface Spelling {
  [letter: string]: string;
}

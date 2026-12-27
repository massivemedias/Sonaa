/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

/* Les deux seules variables du projet. Déclarées facultatives à dessein :
   SONAA doit se construire et fonctionner sans elles, la contribution étant
   un ajout et non une dépendance (voir lib/supabase.ts). Un type
   obligatoire mentirait sur ce contrat. */
//ms comment : Settings given to the site when it is built
interface ImportMetaEnv {
  //ms comment : Address of the database
  readonly VITE_SUPABASE_URL?: string;
  /** Clé « publishable », publique par conception. Jamais de clé de service. */
  //ms comment : Public key of the database
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

//ms comment : What the build tool adds to the code
interface ImportMeta {
  //ms comment : Those settings
  readonly env: ImportMetaEnv;
}

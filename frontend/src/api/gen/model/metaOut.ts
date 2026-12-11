import type { MetaOutDatabase } from './metaOutDatabase';

export interface MetaOut {
  commit: string;
  database: MetaOutDatabase;
  demo: boolean;
}

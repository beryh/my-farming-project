declare module 'sql.js' {
  export interface SqlJsStatic {
    Database: typeof Database;
  }

  export interface QueryExecResult {
    columns: string[];
    values: any[][];
  }

  export class Database {
    constructor(data?: ArrayLike<number> | Buffer | null);
    run(sql: string, params?: any[]): void;
    exec(sql: string, params?: any[]): QueryExecResult[];
    export(): Uint8Array;
    close(): void;
    getRowsModified(): number;
    create_function(name: string, func: Function): void;
    each(
      sql: string,
      params: any[],
      callback: (row: any) => void,
      done: () => void
    ): void;
  }

  export default function initSqlJs(
    config?: {
      locateFile?: (file: string) => string;
    }
  ): Promise<SqlJsStatic>;
}

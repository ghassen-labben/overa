declare module "node:sqlite" {
  export type SQLInputValue = string | number | bigint | Uint8Array | null;
  export type SQLNamedParams = Record<string, SQLInputValue>;

  export interface StatementResultingChanges {
    changes: number | bigint;
    lastInsertRowid: number | bigint;
  }

  export interface StatementSync {
    all(...params: Array<SQLInputValue | SQLNamedParams>): Array<Record<string, unknown>>;
    get(...params: Array<SQLInputValue | SQLNamedParams>): Record<string, unknown> | undefined;
    run(...params: Array<SQLInputValue | SQLNamedParams>): StatementResultingChanges;
    setAllowUnknownNamedParameters?(enabled: boolean): void;
  }

  export class DatabaseSync {
    constructor(path: string, options?: { open?: boolean; readOnly?: boolean; allowExtension?: boolean });
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
    close(): void;
  }
}

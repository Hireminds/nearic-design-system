declare module '*.module.css' {
  const classes: Readonly<Record<string, string>>;
  export default classes;
}

declare module '*box.mjs' {
  export interface BoxModule {
    HEAPU8: Uint8Array;
    ccall(name: string, result: 'number', types: string[], args: (string | number)[]): number;
    _change(level: number, step: number, disabled: number, direction: number): number;
  }
  export default function createBox(): Promise<BoxModule>;
}

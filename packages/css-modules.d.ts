declare module '*.module.css' {
  const classes: Readonly<Record<string, string>>;
  export default classes;
}

declare module '*volume.mjs' {
  export interface VolumeModule {
    HEAPU8: Uint8Array;
    ccall(name: string, result: 'number', types: string[], args: (string | number)[]): number;
    _change(level: number, step: number, disabled: number, direction: number): number;
  }
  export default function createVolume(): Promise<VolumeModule>;
}

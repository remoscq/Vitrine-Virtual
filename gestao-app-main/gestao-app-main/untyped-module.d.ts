// Stub de tipo não-tipado para bibliotecas incompatíveis com a Strict API do RN 0.87+.
// Uso: adicionar ao tsconfig.json em compilerOptions.paths quando uma lib usar
// deep imports de react-native/Libraries/... que causem TS2307.
// Exemplo:
//   "paths": {
//     "alguma-lib/jest/mock": ["./untyped-module.d.ts"]
//   }
declare const anyExport: unknown;
export default anyExport;

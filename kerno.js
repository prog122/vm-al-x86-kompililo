const operaciajKodoj = [
  /* indekso, bajtkodo
  /* 0        1 */ ["eligi", (kunteksto, parametroj) => {
    kunteksto.eligaNombrilo = kunteksto.eligaNombrilo ? kunteksto.eligaNombrilo + 1 : 1;

    return {
      datumajDifinaj: [`
    ĉeno${kunteksto.eligaNombrilo} db "${parametroj[0]}"
    ĉeno${kunteksto.eligaNombrilo}_longo equ $ - ĉeno${kunteksto.eligaNombrilo}
      `],
      ĉefaKodo: [`
    ; write(1, msg, len)
    mov eax, 4        ; numero de la sistemvoko write
    mov ebx, 1        ; dosierpriskribilo 1 = stdout
    mov ecx, ĉeno${kunteksto.eligaNombrilo}            ; adreso de la ĉeno
    mov edx, ĉeno${kunteksto.eligaNombrilo}_longo      ; longo de la ĉeno
    int 0x80          ; kernvoko
    `],
      funkciajDifinoj: {
      }
    };
  }],
  /* 1        2 */ ['revena', () => {
    return {};
  }],
  /* 2        3 */ ['difini-konstantojn', () => {
    return {};
  }],
  /* 3        4 */ ['eligi-valoron', () => {
    return {};
  }],
  /* 4        5 */ ['ŝargi-konstanton', () => {
    return {};
  }]
];

const operacioKodoAlAsm = (operacioKodo, operacioParametroj, npilTabelo, kunteksto) => {
  if (npilTabelo[operacioKodo]) {
    operacioKodo = npilTabelo[operacioKodo];
  }

  const operacio = operaciajKodoj.find(op => {
    return op[0] == operacioKodo;
  });

  return operacio[1](kunteksto, operacioParametroj);
};

export { operacioKodoAlAsm };

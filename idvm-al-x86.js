const kerno = require('./vm/virtmaŝ/kerno.js');
const kompililoKerno = require('./kerno.js');
const fs = require("fs");
const path = require('path');
const { execSync } = require("child_process");

const argumentoj = process.argv.slice(2);
const dosieroj = [];

let eligi = false, npil = null, npilIndekso = -1

for( let i=0;i < argumentoj.length;i++ ) {
  if (argumentoj[i] == '-npil') {
    npil = argumentoj[i + 1];
    npilIndekso = i;
  }
}

for( let i=0;i < argumentoj.length;i++ ) {
  if (argumentoj[i] == '-e') {
    eligi = true;
  } else if (npilIndekso == -1 || i != npilIndekso && i != npilIndekso + 1) {
    dosieroj.push(argumentoj[i]);
  }
}

if (dosieroj.length == 0) {
  process.stdout.write("Uzado: node idvm-al-x86.js <vojo al dosiero>")
  process.stdout.write("\npor kompili dosieron kaj konservi ĝin kun finaĵo plenumebla dosiero")
  process.stdout.write("\n\nnode idvm-al-x86.js -npil <vojo al NPIL dosiero> <vojo al dosiero>\npor uzi tradukita instrukcioj (NPIL)")
  process.exit();
}

const kompiliDosiero = (dosiero) => {
  fs.readFile(dosiero, "utf8", (eraro, datumoj) => {
    if (eraro) {
      console.error("Eraro ĉe legado de dosiero:", eraro);
      return;
    }

    const npilTabelo = npil ? kerno.legiLaTabelonNPIL(npil) : {};

    const funkciajDifinoj = {
    };
    let datumajDifinaj = [];
    let ĉefaKodo = [];
    const kunteksto = {};

    datumoj.trim().split("\n").map(ĉeno => {
      ĉeno = ĉeno.trim();

      if (ĉeno.length == 0) {
        return;
      }

      let indeksoDeSpaco = ĉeno.indexOf(" ");
      let instrukcio = indeksoDeSpaco == -1 ? ĉeno : ĉeno.slice(0, indeksoDeSpaco);
      let parametroj = indeksoDeSpaco == -1 ? [] : kerno.parsadoDeLaParametrojDeKomando(instrukcio, ĉeno.slice(indeksoDeSpaco + 1).trim());

      if (!kerno.operaciajKodoAlBajtkodo(instrukcio, npilTabelo)) {
        throw 'Nekonata instrukcio "' + instrukcio + '"';
      }

      const rezulto = kompililoKerno.operacioKodoAlAsm(instrukcio, parametroj, npilTabelo, kunteksto);
      for (let i in rezulto.funkciajDifinoj) {
        funkciajDifinoj[i] = rezulto.funkciajDifinoj[i];
      }

      datumajDifinaj = datumajDifinaj.concat(rezulto.datumajDifinaj);
      ĉefaKodo = ĉefaKodo.concat(rezulto.ĉefaKodo);
    });
    let asm = `
${Object.values(funkciajDifinoj).join("\n")}

section .data
    ${datumajDifinaj.join("\n")}

section .text
    global _start

_start:
    ${ĉefaKodo.join("\n")}

    ; exit(0)
    mov eax, 1        ; numero de la sistemvoko exit
    xor ebx, ebx      ; elirkodo = 0
    int 0x80
`;

    if (eligi) {
      process.stdout.write(asm);
    } else {
      const parsita = path.parse(dosiero);

      if (parsita.ext == '.asm') {
        console.error("La finaĵo de la eniga dosiero ne povas esti \"asm\"");
        return;
      }

      const novaDosierujo = parsita.dir + path.sep;
      const novaDosiero = parsita.name + ".asm";

      process.stdout.write('Ni konservas ' + novaDosiero);

      fs.writeFile(novaDosierujo + novaDosiero, asm, (eraro) => {
        if (eraro) {
          console.error("Eraro:", eraro);
          return;
        }

        const komando = `cd ${novaDosierujo} && nasm -f elf ${novaDosiero} -o ${parsita.name}.o`;

        process.stdout.write("\nNi kompili " + novaDosierujo + novaDosiero);
	const rezulto = execSync(komando);

        if (rezulto.toString().length) {
          console.error("Eraro:", rezulto.toString());
          return;
        }

        const komando2 = `cd ${novaDosierujo} && ld -m elf_i386 ${parsita.name}.o -o ${parsita.name}`;
        process.stdout.write("\nNi kunligas " + novaDosierujo + parsita.name + ".o");
        const rezulto2 = execSync(komando2);
        process.stdout.write("\n");
        process.stdout.write(rezulto2.toString());
      });
    }
  });
}

kompiliDosiero(dosieroj[0]);

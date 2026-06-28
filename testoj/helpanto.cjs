const assert = require('assert');
const { execSync, execFileSync } = require("child_process");
const path = require('path');

const kunLaEligoDeLaProgramo = (dosiero, funkcio, parametroj = "") => {
  execSync("node idvm-al-x86.js " + dosiero + parametroj);

  const dosieroParsita = path.parse(dosiero);
  const bajtkodonDosiero = dosieroParsita.dir + path.sep + dosieroParsita.name + ".bdvm";

  let dosieroNomo = dosieroParsita.dir + path.sep + dosieroParsita.name;

  //let eligo = execSync(dosieroParsita.name + ".exe");
  let eligo = execSync(dosieroNomo).toString('utf8');

  funkcio(eligo);
}

const asertiLaEligonDeLaProgramo = (dosierNomo, eligo, parametroj = "") => {
  kunLaEligoDeLaProgramo(dosierNomo, (ĉeno) => {
    if (ĉeno != eligo) {
      process.stdout.write("---\n")
      process.stdout.write(ĉeno);
      process.stdout.write("\n---\n")
      process.stdout.write(eligo)
      process.stdout.write("\n---\n")

      for (let i = 0;i < ĉeno.length;i++ ) {
        process.stdout.write("\\" + ĉeno.charCodeAt(i));
      }

      process.stdout.write("\n---\n")

      for (let i = 0;i < eligo.length;i++ ) {
        process.stdout.write("\\" + eligo[i]);
      }

      process.stdout.write("\n------\n")
    }

    assert.ok(ĉeno == eligo);
  }, parametroj)
}

const aserti = assert.ok;

module.exports.asertiLaEligonDeLaProgramo = asertiLaEligonDeLaProgramo;
module.exports.aserti = assert.ok;

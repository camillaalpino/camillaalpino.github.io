/* carica database e motore veri di BOONY-BETA in un ambiente senza browser */
const fs = require('fs'),
  vm = require('vm'),
  path = require('path');
const J = path.join(__dirname, '..', 'BOONY-BETA', 'js');
module.exports = (mem = {}) => {
  const localStorage = {
    getItem: k => (k in mem ? mem[k] : null),
    setItem: (k, v) => void (mem[k] = String(v)),
    removeItem: k => void delete mem[k]
  };
  const x = { document: { getElementById: () => null }, localStorage, console, performance, toast() {}, setTimeout: () => 0, clearTimeout() {} };
  vm.createContext(x);
  const src = ['ingredienti', 'ricette', 'motore', 'testi', 'archivio', 'dispensa']
    .map(f => fs.readFileSync(path.join(J, f + '.js'), 'utf8'))
    .join('\n;');
  vm.runInContext('var edit=false,back=null;' + src, x);
  return new Proxy(
    { mem },
    {
      get: (t, k) => (k in t ? t[k] : vm.runInContext(String(k), x)),
      set: (t, k, v) => {
        x.__v = v;
        vm.runInContext(`${k}=__v`, x);
        return true;
      }
    }
  );
};

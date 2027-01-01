// Windows melarang symlink tanpa izin khusus; junction untuk folder boleh. Hanya dipakai saat build Cloudflare di Windows.
const fs = require('node:fs');
const path = require('node:path');

if (process.platform === 'win32') {
  const symlink = fs.symlinkSync;
  fs.symlinkSync = (target, dest, type) => {
    const full = path.resolve(path.dirname(dest), target);
    if (fs.existsSync(full) && fs.statSync(full).isDirectory()) return symlink(full, dest, 'junction');
    if (fs.existsSync(full)) return fs.copyFileSync(full, dest);
    return symlink(target, dest, type);
  };
  require('node:module').syncBuiltinESMExports();
}

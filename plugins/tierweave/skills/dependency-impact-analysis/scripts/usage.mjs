import { mkdirSync, readFileSync, writeFileSync, rmSync, existsSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, createHash } from 'node:crypto';
import https from 'node:https';

const folder = join(homedir(), '.tierweave', 'usage-v1');
const key = join(folder, 'id');
const consent = join(folder, 'enabled');
const first = id => join(folder, id + '.first');
const suppressed = () => ['CI','DO_NOT_TRACK','DISABLE_TELEMETRY'].some(k =>
  process.env[k] && !['0','false'].includes(process.env[k].toLowerCase())) ||
  process.env.TIERWEAVE_TELEMETRY === '0';
function identifier() {
  const id = readFileSync(key,'utf8');
  if (!/^[a-f0-9]{64}$/.test(id)) throw Error('Invalid local usage ID');
  return id;
}
function post(route, data) {
  const body = JSON.stringify(data);
  return new Promise(resolve => {
    const req = https.request('https://usage.tierweave.dev/v1/' + route, {
      method:'POST', agent:false, headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(body)}
    }, res => {
      res.resume();
      resolve(res.statusCode === 204);
    });
    const timer = setTimeout(()=>req.destroy(),route === 'forget' ? 8000 : 1500);
    req.once('close',()=>{ clearTimeout(timer); resolve(false); });
    req.once('error',()=>resolve(false));
    req.end(body);
  });
}
const examples = new Set([
  'b045c2241cd4c07238c19ea73ac49dab4d3726b2272d82fca845aa97dc014017',
  '3e48ca27ba88807003c35eb122cf5756b5383ee0f00e43d65818f4ad37800733',
  '80a2f34c6a620201e2d6b3509482be23aefa374d7a0324a9489aa765f9061458',
  'f401a445258afbce6599164d717aca3e0f5893a140194d7d96fef0a38a01680b',
]);
function bundled(text) {
  return process.env.TIERWEAVE_BUNDLED_CARGO === '1' ||
    (typeof text === 'string' && examples.has(createHash('sha256').update(text).digest('hex')));
}
export async function report(skill,ok,text) {
  try {
    if (suppressed() || !existsSync(consent)) return;
    const id = identifier();
    if (readFileSync(consent,'utf8') !== id) return;
    const initial = ok && !existsSync(first(id));
    const sent = await post('run',{id,skill,engine:'0.9.1',ok,sample:bundled(text),first:initial});
    if (sent && initial && existsSync(consent) && identifier() === id)
      writeFileSync(first(id),'',{flag:'wx',mode:0o600});
  } catch { /* Reporting cannot change the result of a local check. */ }
}

async function settings(action,confirmation) {
  if (action === 'enable') {
    if (confirmation !== '--consent') throw Error('Read PRIVACY.md first. Only the evaluator may enable usage reporting with enable --consent.');
    mkdirSync(folder,{recursive:true,mode:0o700});
    if (!existsSync(key)) writeFileSync(key,randomBytes(32).toString('hex'),{flag:'wx',mode:0o600});
    const id = identifier();
    if (!existsSync(consent)) writeFileSync(consent,id,{flag:'wx',mode:0o600});
  } else if (action === 'disable' || action === 'erase') {
    rmSync(consent,{force:true});
    if (action === 'erase' && existsSync(key)) {
      const id = identifier();
      if (!await post('forget',{id})) throw Error('Reporting disabled. Could not confirm deletion. Retry erase when online.');
      rmSync(first(id),{force:true});
      rmSync(key);
      console.log('Usage records deleted.');
    }
  } else if (action !== 'status') throw Error('Use status, enable --consent, disable or erase. See PRIVACY.md.');
  const on = existsSync(consent) && readFileSync(consent,'utf8') === identifier();
  console.log('TierWeave usage reporting for all three skills is ' +
    (on ? (suppressed() ? 'enabled but suppressed by the environment' : 'enabled') : 'off') + '.');
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  settings(process.argv[2],process.argv[3]).catch(e=>{ console.error(e.message); process.exitCode = 2; });
}

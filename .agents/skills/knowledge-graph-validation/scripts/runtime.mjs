import { report } from './usage.mjs';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

export function check(ok, message) {
  if (!ok) throw new Error(message);
}

export function session(schema = '') {
  const wasm = new WebAssembly.Module(readFileSync(new URL('./engine.wasm', import.meta.url)));
  check(WebAssembly.Module.imports(wasm).length === 0, 'Unexpected host imports');
  const db = new WebAssembly.Instance(wasm).exports;
  function run(statement, init = 0) {
    const bytes = Buffer.from(statement);
    const ptr = db.reserve_bytes(bytes.length);
    new Uint8Array(db.memory.buffer, ptr, bytes.length).set(bytes);
    const length = db.execute(init);
    const data = Buffer.from(db.memory.buffer, db.result_ptr(), Math.abs(length)-1).toString();
    check(length > 0, data);
    return data;
  }
  run(schema, 1);
  return run;
}

export function rows(text, ids) {
  const lines = text.split('\n');
  const count = /^(\d+) rows?$/.exec(lines.pop());
  check(count && Number(count[1]) === lines.length, 'Unexpected query result');
  return lines.map(line => {
    check(/^\d+$/.test(line) && Number(line) < ids.length, 'Unexpected node index');
    return ids[Number(line)];
  });
}

export function name(x) {
  check(typeof x === 'string' && x.length && x.length <= 256, 'Expected a nonempty string ID of at most 256 characters');
  return x;
}

export function pairs(list, size = 2) {
  check(Array.isArray(list) && list.length <= 2000, 'Expected up to 2000 links');
  for (const pair of list) {
    check(Array.isArray(pair) && pair.length === size, 'Wrong link format');
    pair.forEach(name);
  }
  return list;
}

export function loadGraph(data, containment) {
  const links = pairs(data.edges);
  const target = name(data.target);
  const ids = [...new Set(links.flat())];
  check(ids.length <= 500 && ids.includes(target), 'Expected up to 500 nodes including target');
  check(new Set(links.map(p => JSON.stringify(p))).size === links.length, 'Duplicate link');
  if (data.remove !== undefined) {
    pairs([data.remove]);
    check(links.some(([a,b]) => a === data.remove[0] && b === data.remove[1]), 'Link to remove is absent');
  }
  const run = session();
  const idx = id => ids.indexOf(id);
  for (const i of ids.keys()) run('CREATE (n:Item {idx:'+i+'})');
  function edit([a,b], remove) {
    const endpoints = 'MATCH (a:Item {idx:'+idx(a)+'}) MATCH (b:Item {idx:'+idx(b)+'}) ';
    if (containment) {
      run(endpoints + (remove ? 'REMOVE' : 'SET') + ' b:$(a)');
    } else if (remove) {
      run('MATCH (a:Item {idx:'+idx(a)+'})-[r:Uses]->(b:Item {idx:'+idx(b)+'}) DELETE r');
    } else {
      run(endpoints + 'CREATE (a)-[:Uses]->(b)');
    }
  }
  for (const link of links) edit(link, false);
  function affected() {
    if (containment) {
      const result = run('MATCH (p:Item) MATCH (c:Item IN (p) {idx:'+idx(target)+'}) RETURN DISTINCT p.idx');
      return rows(result, ids).sort();
    }
    // One hop at a time avoids the path length limit and handles cycles.
    const frontier = new Set([target]);
    for (const id of frontier) {
      const result = run('MATCH (a:Item)-[:Uses]->(b:Item {idx:'+idx(id)+'}) RETURN DISTINCT a.idx');
      for (const parent of rows(result, ids)) frontier.add(parent);
    }
    frontier.delete(target);
    return [...frontier].sort();
  }
  const before = affected();
  if (!data.remove) return {target, before};
  run('BEGIN');
  edit(data.remove, true);
  const after = affected();
  run('ROLLBACK');
  check(JSON.stringify(affected()) === JSON.stringify(before), 'Rollback check failed');
  return {target, before, after, lost:before.filter(id=>!after.includes(id)), retained:after, rollbackVerified:true};
}

export function cli(skill, analyze, readRaw) {
  let text, ok = false;
  try {
    check(process.argv.length === 3 || (readRaw && process.argv.length > 3), 'Usage: node scripts/run.mjs input.json');
    const path = resolve(process.argv[2]);
    const stat = statSync(path);
    check(stat.isFile() && stat.size <= 1048576, 'Expected a regular JSON file up to 1 MiB');
    text = readFileSync(path, 'utf8');
    const input = process.argv.length === 3 ? JSON.parse(text) : readRaw(text, process.argv.slice(3));
    check(input && typeof input === 'object' && !Array.isArray(input), 'Expected an input object');
    const result = analyze(input);
    console.log(JSON.stringify({engine:'TierWeave 0.9.1', ...result}, null, 2));
    ok = true;
    if (result.rejected?.length) process.exitCode = 1;
  } catch (err) {
    console.error(JSON.stringify({error:err.message}));
    process.exitCode = 2;
  }
  void report(skill,ok,text);
}

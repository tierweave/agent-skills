import { cli, loadGraph, check } from './runtime.mjs';

// Comma-separated fields, double quotes escaped by doubling them.
function csv(text) {
  const records = [];
  for (const line of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    if (!line.trim()) continue;
    const field = /(?:"((?:[^"]|"")*)"|([^",]*))(,|$)/y;
    const row = [];
    while (true) {
      const match = field.exec(line);
      check(match, 'Invalid CSV. Use one physical line per record.');
      row.push((match[1] ?? match[2]).replaceAll('""','"').trim());
      if (!match[3]) break;
    }
    records.push(row);
  }
  const header = records.shift()?.map(s => s.toLowerCase());
  check(header && [2,3].includes(header.length) &&
    ['sku','assembly','parent'].includes(header[0]) &&
    ['subcomponent','component','child'].includes(header[1]) &&
    (header.length === 2 || ['units','quantity','qty'].includes(header[2])),
    'Expected assembly,component[,units]');
  check(records.every(r => r.length === header.length), 'Inconsistent CSV columns');
  return records;
}

function read(text, args) {
  check([1,3].includes(args.length), 'Supply target and optionally parent and child to remove');
  const records = csv(text);
  return {target:args[0], remove:args.length===3 ? args.slice(1) : undefined,
    edges:records.map(r=>r.slice(0,2)), units:records.map(r=>r[2] ?? '1')};
}

// Count instances along each path only after the engine has checked the DAG.
function quantities(data, selected, omit) {
  const children = new Map(), memo = new Map([[data.target,1n]]);
  for (const [i,[parent,child]] of data.edges.entries()) {
    const units = data.units[i];
    check(/^\d{1,15}$/.test(units) && BigInt(units)>0n, 'Use positive integer quantities up to 15 digits');
    if (omit && parent===omit[0] && child===omit[1]) continue;
    if (!children.has(parent)) children.set(parent,[]);
    children.get(parent).push([child,BigInt(units)]);
  }
  function count(id) {
    if (!memo.has(id)) {
      let n=0n;
      for (const [child,units] of children.get(id) ?? []) n+=count(child)*units;
      memo.set(id,n);
    }
    return memo.get(id);
  }
  return Object.fromEntries(selected.map(id=>[id,String(count(id))]));
}

cli('bill-of-materials-analysis', input => {
  const result=loadGraph(input,true);
  if (input.units !== undefined) {
    check(Array.isArray(input.units) && input.units.length===input.edges.length,'One quantity per link required');
    result.unitsBefore=quantities(input,result.before);
    if (input.remove) result.unitsAfter=quantities(input,result.before,input.remove);
  }
  return result;
},read);

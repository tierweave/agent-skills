import { cli, loadGraph, check } from './runtime.mjs';

function read(text, args) {
  check([1,3].includes(args.length), 'Supply target and optionally consumer and dependency to remove');
  let packages;
  if (text.trimStart().startsWith('{')) {
    packages = JSON.parse(text);
  } else {
    // A flat [packages] table with one JSON-compatible array per line.
    const lines=text.split(/\r?\n/).map(s=>s.trim()).filter(s=>s && !s.startsWith('#'));
    check(lines.shift()==='[packages]', 'Expected a flat [packages] table');
    packages=Object.create(null);
    for(const line of lines) {
      const m=/^([A-Za-z0-9_-]+)\s*=\s*(\[.*\])$/.exec(line);
      check(m && !Object.hasOwn(packages,m[1]), 'Expected a unique package and one array per line');
      packages[m[1]]=JSON.parse(m[2]);
    }
  }
  check(packages && typeof packages==='object' && !Array.isArray(packages),'Expected a package map');
  const edges=[];
  for(const [id,dependencies] of Object.entries(packages)) {
    check(Array.isArray(dependencies), 'Expected arrays of dependency IDs');
    for(const dep of dependencies) edges.push([id,dep]);
  }
  return {edges,target:args[0],remove:args.length===3 ? args.slice(1) : undefined,
    undefinedPackages:[...new Set(edges.map(e=>e[1]).filter(x=>!Object.hasOwn(packages,x)))].sort()};
}

cli('dependency-impact-analysis', input => {
  const result=loadGraph(input,false);
  if(input.undefinedPackages) result.undefinedPackages=input.undefinedPackages;
  return result;
},read);

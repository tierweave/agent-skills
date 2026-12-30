import { cli, session, check, pairs, name } from './runtime.mjs';

function identifier(text) {
  check(typeof text === 'string' && /^[A-Za-z][A-Za-z0-9_]{0,62}$/.test(text), 'Invalid type name');
  return text;
}

function entries(obj) {
  check(obj && typeof obj === 'object' && !Array.isArray(obj), 'Expected a JSON object');
  const list = Object.entries(obj);
  check(list.length > 0 && list.length <= 500, 'Expected 1 to 500 entries');
  return list;
}

cli('knowledge-graph-validation', input => {
  const declarations = [];
  const labels = new Set();
  const ancestors = new Map();
  for (const [label, parents] of entries(input.types)) {
    identifier(label);
    check(Array.isArray(parents) && parents.every(p => labels.has(p)), 'Declare parent types first');
    declarations.push('label '+label+(parents.length ? ' : '+parents.join(', ') : ''));
    labels.add(label);
    ancestors.set(label, new Set([label, ...parents.flatMap(p => [...ancestors.get(p)])]));
  }
  for (const [src, kind, dst] of pairs(input.rules, 3)) {
    check(labels.has(src) && labels.has(dst), 'Unknown endpoint type in rule');
    declarations.push('rel '+src+' -['+identifier(kind)+']-> '+dst);
  }
  const run = session(declarations.join('\n')+'\n');
  const nodes = new Map();
  for (const [key,label] of entries(input.nodes)) {
    check(labels.has(label), 'Unknown node type');
    const reply = run('CREATE (n:'+label+')');
    const id = /created 1 nodes \(#(\d+)\)/.exec(reply);
    check(id, 'Unable to identify created node');
    nodes.set(name(key),id[1]);
  }
  const accepted = [], rejected = [];
  for (const [index,edge] of pairs(input.edges,3).entries()) {
    const [a,kind,b] = edge;
    identifier(kind);
    if (!nodes.has(a) || !nodes.has(b)) {
      rejected.push({index,edge,reason:'Missing endpoint'});
      continue;
    }
    try {
      const out = run('MATCH (a),(b) WHERE id(a)='+nodes.get(a)+' AND id(b)='+nodes.get(b)+' CREATE (a)-[:'+kind+']->(b)');
      check(out.includes(', 1 edges'), 'Could not confirm exactly one edge');
      accepted.push(index);
    } catch (e) {
      if (!/not covered by any schema relationship|unknown relationship type|unknown relation type/i.test(e.message)) throw e;
      const src = input.nodes[a], dst = input.nodes[b];
      const rules = input.rules.filter(r => r[1] === kind);
      const reverse = rules.some(([left,,right]) =>
        ancestors.get(dst).has(left) && ancestors.get(src).has(right));
      const reason = !rules.length ? 'Undeclared relation '+kind :
        src+' → '+dst+' is not allowed for '+kind+
        (reverse ? '. The opposite direction is covered by a rule.' : '.');
      rejected.push({index,edge,reason,engineReason:e.message});
    }
  }
  return {accepted,rejected};
});

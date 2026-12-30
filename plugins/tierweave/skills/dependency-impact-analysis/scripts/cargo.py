"""Read a local Cargo.lock v3/v4. No registry, Cargo or project build needed."""
import json
import os
import hashlib
import sys
import subprocess
import tempfile
from pathlib import Path
try:
    import tomllib
except ImportError:
    sys.exit("Cargo.lock input requires Python 3.11 or later")

def graph(path):
    if not path.is_file() or path.stat().st_size>1048576:
        raise ValueError("Expected a Cargo.lock file up to 1 MiB")
    with path.open('rb') as f:
        lock=tomllib.load(f)
    if lock['version'] not in (3,4):
        raise ValueError("Expected lockfile version 3 or 4")
    records=lock['package']
    if not 1<=len(records)<=500:
        raise ValueError("Expected 1 to 500 packages")
    labels={}
    for pkg in records:
        labels.setdefault(pkg['name'],[]).append(pkg['version'])
    def identifier(name,version):
        versions=labels[name]
        if versions.count(version)!=1:
            raise ValueError("Unresolved or ambiguous package: "+name)
        return name if len(versions)==1 else name+'@'+version
    def resolve(spec):
        name,*rest=spec.split()
        if not rest and len(labels[name])!=1:
            raise ValueError("Missing version for ambiguous package: "+name)
        return identifier(name,rest[0] if rest else labels[name][0])
    return {identifier(p['name'],p['version']):[resolve(v) for v in p.get('dependencies',[])] for p in records}

if __name__ == '__main__':
    try:
        if len(sys.argv) not in (3,5):
            raise ValueError('Usage: python3 scripts/cargo.py Cargo.lock target [consumer provider]')
        packages=graph(Path(sys.argv[1]))
        with tempfile.TemporaryDirectory() as folder:
            data=Path(folder)/'packages.json'
            data.write_text(json.dumps(packages),encoding='utf-8')
            bundled=hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest()=='fc1e31df1adde8aac857e29390833ed763af34887b6d385168315140be04f96d'
            result=subprocess.run(['node',str(Path(__file__).with_name('run.mjs')),str(data),*sys.argv[2:]],env={**os.environ,'TIERWEAVE_BUNDLED_CARGO':str(int(bundled))})
            sys.exit(result.returncode)
    except (ValueError,KeyError,AttributeError,OSError,TypeError) as error:
        print(json.dumps({'error':str(error)}),file=sys.stderr)
        sys.exit(2)

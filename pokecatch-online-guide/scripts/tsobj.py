# Parse a TS/JS object/array literal (data only) into JSON without executing it.
import json, re, sys

def parse_literal(src):
    i = 0
    n = len(src)
    def ws():
        nonlocal i
        while i < n:
            if src[i] in ' \t\r\n': i += 1
            elif src.startswith('//', i): i = src.index('\n', i) if '\n' in src[i:] else n
            elif src.startswith('/*', i): i = src.index('*/', i) + 2
            else: break
    def string():
        nonlocal i
        q = src[i]; i += 1; out = []
        while src[i] != q:
            c = src[i]
            if c == '\\':
                nx = src[i+1]
                out.append({'n': '\n', 't': '\t', '\\': '\\', "'": "'", '"': '"', '`': '`'}.get(nx, nx)); i += 2
            else:
                if q == '`' and src.startswith('${', i): raise ValueError('template expr at %d' % i)
                out.append(c); i += 1
        i += 1
        return ''.join(out)
    def value():
        nonlocal i
        ws(); c = src[i]
        if c == '{':
            i += 1; obj = {}
            while True:
                ws()
                if src[i] == '}': i += 1; return obj
                if src[i] in '\'"`': k = string()
                else:
                    m = re.match(r'[A-Za-z_$][\w$]*|\d+', src[i:]); k = m.group(0); i += len(k)
                ws(); assert src[i] == ':', src[i-40:i+40]; i += 1
                obj[k] = value(); ws()
                if src[i] == ',': i += 1
        if c == '[':
            i += 1; arr = []
            while True:
                ws()
                if src[i] == ']': i += 1; return arr
                arr.append(value()); ws()
                if src[i] == ',': i += 1
        if c in '\'"`': return string()
        m = re.match(r'-?\d+(\.\d+)?(e-?\d+)?', src[i:])
        if m: i += len(m.group(0)); return float(m.group(0)) if ('.' in m.group(0) or 'e' in m.group(0)) else int(m.group(0))
        for lit, v in (('true', True), ('false', False), ('null', None), ('undefined', None)):
            if src.startswith(lit, i): i += len(lit); return v
        raise ValueError('unexpected %r at %d: %s' % (c, i, src[i-60:i+60]))
    return value()

if __name__ == '__main__':
    path, out = sys.argv[1], sys.argv[2]
    src = open(path, encoding='utf8').read()
    res = {}
    # every top-level `const NAME(: type)? = <literal>` whose literal starts with { or [
    for m in re.finditer(r'^const ([A-Z_][A-Z0-9_]*)\s*(?::[^=\n]+)?=\s*(?=[\[{])', src, re.M):
        try:
            res[m.group(1)] = parse_literal(src[m.end():])
        except Exception as e:
            print('skip', m.group(1), str(e)[:120], file=sys.stderr)
    json.dump(res, open(out, 'w'), ensure_ascii=False, indent=1)
    print(path.split('/')[-1], {k: len(v) for k, v in res.items()})

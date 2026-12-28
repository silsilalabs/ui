// Reads the component props straight from the TypeScript source of @silsilalabs/ui and
// writes them to stories/usage/props.generated.json, which the usage pages render as
// prop tables. Run with --check to fail when the committed file is out of date.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', '..', '..');
const uiSrc = resolve(root, 'packages', 'ui', 'src');
const out = resolve(here, '..', 'stories', 'usage', 'props.generated.json');
const check = process.argv.includes('--check');

/** Entry points whose exported components get prop tables. */
const ENTRIES = ['index.ts', 'lib/og.tsx', 'email/Email.tsx', 'lib/formAdapter.ts'];

const baseConfig = ts.readConfigFile(resolve(root, 'tsconfig.base.json'), ts.sys.readFile).config;
const { options } = ts.convertCompilerOptionsFromJson(baseConfig.compilerOptions, root);
const entryFiles = ENTRIES.map((e) => resolve(uiSrc, e)).filter((f) => ts.sys.fileExists(f));
const program = ts.createProgram(entryFiles, { ...options, noEmit: true });
const checker = program.getTypeChecker();

const ARIA_SOURCES =
  /node_modules[\\/](react-aria-components|react-aria|@react-aria|@react-types|@react-stately|react-stately)[\\/]/;
// React Aria props that are plumbing rather than something an app sets.
const ARIA_NOISE =
  /^(UNSTABLE_|_|slot$|render$|dir$|translate$|hidden$|inert$|lang$|suppressHydrationWarning$|onClick$|onHover|onPressUp$|onPressStart$|onPressEnd$|onPressChange$|onKeyUp$|onFocusChange$|excludeFromTabOrder$|preventFocusOnPress$|validationBehavior$|validate$|aria-(controls|details|errormessage|owns|haspopup|expanded|current)$)/;

const typeFormat =
  ts.TypeFormatFlags.NoTruncation |
  ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope |
  ts.TypeFormatFlags.WriteArrowStyleSignature;

function isOwn(decl) {
  return resolve(decl.getSourceFile().fileName).startsWith(uiSrc);
}

function docOf(symbol) {
  return ts
    .displayPartsToString(symbol.getDocumentationComment(checker))
    .replace(/\s+\n/g, '\n')
    .trim();
}

function unwrap(node) {
  while (
    node &&
    (ts.isAsExpression(node) ||
      ts.isParenthesizedExpression(node) ||
      ts.isSatisfiesExpression?.(node) ||
      ts.isTypeAssertionExpression?.(node))
  ) {
    node = node.expression;
  }
  return node;
}

/** Finds the function that implements a component, to read its default values. */
function implementation(decl, depth = 0) {
  if (!decl || depth > 4) return undefined;
  if (ts.isFunctionDeclaration(decl) || ts.isFunctionExpression(decl) || ts.isArrowFunction(decl))
    return decl;
  if (ts.isVariableDeclaration(decl)) return implementation(unwrap(decl.initializer), depth + 1);
  if (ts.isCallExpression(decl)) {
    for (const arg of decl.arguments) {
      const found = implementation(unwrap(arg), depth + 1);
      if (found) return found;
    }
    return undefined;
  }
  if (ts.isIdentifier(decl)) {
    const sym = checker.getSymbolAtLocation(decl);
    const target = sym && (sym.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(sym) : sym);
    return implementation(target?.valueDeclaration ?? target?.declarations?.[0], depth + 1);
  }
  if (ts.isObjectLiteralExpression(decl)) return undefined;
  return undefined;
}

function defaultsOf(fn) {
  const defaults = {};
  const param = fn?.parameters?.[0];
  if (!param || !ts.isObjectBindingPattern(param.name)) return defaults;
  for (const el of param.name.elements) {
    if (!el.initializer) continue;
    const name = (el.propertyName ?? el.name).getText();
    defaults[name] = el.initializer.getText().replace(/\s+/g, ' ');
  }
  return defaults;
}

function propsTypeOf(symbol, decl) {
  const type = checker.getTypeOfSymbolAtLocation(symbol, decl);
  // Function components take props first; class components (ErrorBoundary) in the constructor.
  const signatures = [...type.getCallSignatures(), ...type.getConstructSignatures()];
  for (const sig of signatures) {
    const first = sig.getParameters()[0];
    if (!first) continue;
    const pType = checker.getTypeOfSymbolAtLocation(first, decl);
    return pType;
  }
  return undefined;
}

function describeType(prop, decl) {
  const t = checker.getTypeOfSymbolAtLocation(prop, decl);
  let text = checker.typeToString(t, undefined, typeFormat);
  if (prop.flags & ts.SymbolFlags.Optional)
    text = text.replace(/ \| undefined$/, '').replace(/^undefined \| /, '');
  return text;
}

function inheritedFrom(props) {
  const names = new Set();
  for (const p of props) {
    for (const d of p.declarations ?? []) {
      const parent = d.parent;
      if (parent && (ts.isInterfaceDeclaration(parent) || ts.isTypeLiteralNode(parent))) {
        const file = d.getSourceFile().fileName;
        const iface = ts.isInterfaceDeclaration(parent) ? parent.name.text : '';
        if (/@types[\\/]react[\\/]/.test(file) && iface && !/^(Ref)?Attributes$/.test(iface)) {
          names.add(iface);
        }
      }
    }
  }
  return [...names].sort();
}

const result = {};
for (const file of entryFiles) {
  const source = program.getSourceFile(file);
  const moduleSymbol = checker.getSymbolAtLocation(source);
  if (!moduleSymbol) continue;
  for (const exp of checker.getExportsOfModule(moduleSymbol)) {
    const name = exp.getName();
    if (!/^[A-Z]/.test(name) || result[name]) continue;
    const symbol = exp.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exp) : exp;
    if (
      !(symbol.flags & (ts.SymbolFlags.Function | ts.SymbolFlags.Variable | ts.SymbolFlags.Class))
    )
      continue;
    const decl = symbol.valueDeclaration ?? symbol.declarations?.[0];
    if (!decl) continue;
    const propsType = propsTypeOf(symbol, decl);
    if (!propsType) continue;
    const fn = implementation(decl);
    const defaults = defaultsOf(fn);
    const all = checker.getPropertiesOfType(propsType);
    const rows = [];
    const dom = [];
    for (const prop of all) {
      const decls = prop.declarations ?? [];
      const own = decls.some(isOwn);
      const aria = !own && decls.some((d) => ARIA_SOURCES.test(d.getSourceFile().fileName));
      if (!own && !aria) {
        dom.push(prop);
        continue;
      }
      const propName = prop.getName();
      const description = docOf(prop);
      // React Aria re-exports every DOM event handler; only its documented props are its own.
      if (aria && (ARIA_NOISE.test(propName) || description === '')) continue;
      if (propName === 'key' || propName === 'ref') continue;
      rows.push({
        name: propName,
        type: describeType(prop, decl),
        required: !(prop.flags & ts.SymbolFlags.Optional),
        ...(defaults[propName] !== undefined ? { default: defaults[propName] } : {}),
        description,
        source: own ? 'own' : 'aria',
      });
    }
    rows.sort(
      (a, b) =>
        Number(b.required) - Number(a.required) ||
        (a.source === b.source ? 0 : a.source === 'own' ? -1 : 1) ||
        a.name.localeCompare(b.name),
    );
    result[name] = {
      file: relative(root, decl.getSourceFile().fileName).split('\\').join('/'),
      description: docOf(symbol),
      props: rows,
      native: inheritedFrom(dom),
      nativeCount: dom.length,
    };
  }
}

const sorted = Object.fromEntries(
  Object.keys(result)
    .sort()
    .map((k) => [k, result[k]]),
);
const text = `${JSON.stringify(sorted, null, 2)}\n`;
if (check) {
  let current = '';
  try {
    current = readFileSync(out, 'utf8');
  } catch {}
  if (current !== text) {
    console.error(
      'apps/showcase/stories/usage/props.generated.json is out of date. Run `npm run props --workspace=@silsilalabs/showcase`.',
    );
    process.exit(1);
  }
  console.log(`props.generated.json is up to date (${Object.keys(sorted).length} components).`);
} else {
  writeFileSync(out, text);
  console.log(`Wrote ${Object.keys(sorted).length} components to ${relative(root, out)}`);
}

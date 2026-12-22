#!/usr/bin/env node
// Validates the OpenAPI files in docs/.
//
//   node scripts/validate-openapi.mjs                  all docs/openapi-*.yaml
//   node scripts/validate-openapi.mjs docs/<file>.yaml only these files
//
// Every file: strict YAML (duplicate keys fail) and every $ref must resolve.
// Files not listed in LEGACY also: OpenAPI schema, examples against their
// schemas, no 3.0 "nullable", no real-looking addresses or keys.
// The Payment API spec also: request rules that must keep rejecting bad input.
//
// The pinned packages are installed into a temporary directory, so the
// repository needs no package.json or lockfile.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const PACKAGES = [
  'yaml@2.9.1',
  'ajv@8.20.0',
  'ajv-formats@3.0.1',
  '@seriousme/openapi-schema-validator@2.12.0',
];
// Published before this check existed. They get the basic checks only.
const LEGACY = new Set([
  'openapi-v2.0.0.yaml',
  'openapi-funding-v1.2.0.yaml',
  'openapi-stellar-usdc-no-memo.yaml',
]);
const METHODS = ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace'];
const FORBIDDEN = [
  [/0x[0-9a-fA-F]{40}/, 'EVM address or longer hex value'],
  [/\b[GCM][A-Z2-7]{55}\b/, 'Stellar address'],
  [/\bT[1-9A-HJ-NP-Za-km-z]{33}\b/, 'Tron address'],
  [/\b(?=[1-9A-HJ-NP-Za-km-z]*[0-9])(?=[1-9A-HJ-NP-Za-km-z]*[a-z])[1-9A-HJ-NP-Za-km-z]{43,88}\b/, 'Solana address or hash'],
  [/\b[0-9a-fA-F]{64}\b/, 'transaction hash or secret'],
  [/supabase\.co/, 'internal host name'],
];

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const files = process.argv.length > 2
  ? process.argv.slice(2).map((f) => resolve(f))
  : readdirSync(join(root, 'docs')).filter((f) => /^openapi-.*\.ya?ml$/.test(f)).sort().map((f) => join(root, 'docs', f));

const pointer = (parts) => '#/' + parts.map((p) => encodeURIComponent(String(p).replace(/~/g, '~0').replace(/\//g, '~1'))).join('/');

function lookup(doc, ref) {
  if (!ref.startsWith('#/')) return undefined;
  return ref.slice(2).split('/')
    .map((p) => decodeURIComponent(p).replace(/~1/g, '/').replace(/~0/g, '~'))
    .reduce((node, key) => (node !== null && typeof node === 'object' && Object.hasOwn(node, key) ? node[key] : undefined), doc);
}

function walk(node, visit, path = []) {
  if (node === null || typeof node !== 'object') return;
  visit(node, path);
  for (const [key, child] of Object.entries(node)) walk(child, visit, [...path, key]);
}

// Follows $ref and returns the target with its path.
function deref(doc, node, path) {
  while (node && typeof node.$ref === 'string') {
    path = node.$ref.slice(2).split('/').map((p) => decodeURIComponent(p).replace(/~1/g, '/').replace(/~0/g, '~'));
    node = lookup(doc, node.$ref);
  }
  return [node, path];
}

// Lists every { schema, example } pair of parameters, headers, bodies and responses.
function collectExamples(doc) {
  const found = new Map();
  const holder = (raw, rawPath) => {
    const [node, path] = deref(doc, raw, rawPath);
    if (!node?.schema) return;
    const add = (value, where) => found.set(pointer(where), { schemaPath: pointer([...path, 'schema']), value });
    if ('example' in node) add(node.example, [...path, 'example']);
    for (const [name, raw] of Object.entries(node.examples ?? {})) {
      const [example, where] = deref(doc, raw, [...path, 'examples', name]);
      add(example.value, [...where, 'value']);
    }
  };
  const content = (raw, rawPath) => {
    const [node, path] = deref(doc, raw, rawPath);
    for (const [type, media] of Object.entries(node?.content ?? {})) holder(media, [...path, 'content', type]);
    for (const [name, header] of Object.entries(node?.headers ?? {})) holder(header, [...path, 'headers', name]);
  };
  for (const section of ['paths', 'webhooks']) {
    for (const [name, item] of Object.entries(doc[section] ?? {})) {
      (item.parameters ?? []).forEach((p, i) => holder(p, [section, name, 'parameters', i]));
      for (const method of METHODS) {
        const operation = item[method];
        if (!operation) continue;
        const base = [section, name, method];
        (operation.parameters ?? []).forEach((p, i) => holder(p, [...base, 'parameters', i]));
        if (operation.requestBody) content(operation.requestBody, [...base, 'requestBody']);
        for (const [code, r] of Object.entries(operation.responses ?? {})) content(r, [...base, 'responses', code]);
      }
    }
  }
  return found;
}

// Input that the Payment API schemas must keep rejecting (or accepting).
function paymentContract(doc, validateAt) {
  const problems = [];
  const media = '#/paths/~1payments/post/requestBody/content/application~1json';
  const request = validateAt(`${media}/schema`);
  const quote = validateAt('#/components/schemas/QuoteResponse');
  const order = validateAt('#/components/schemas/PaymentResponse');
  const { merchant, wallet } = lookup(doc, `${media}/examples`);
  const responses = lookup(doc, '#/paths/~1payments/post/responses');
  const quoteBody = responses['200'].content['application/json'].examples.quote.value;
  const orderBody = responses['201'].content['application/json'].examples.walletOrder.value;
  const change = (value, edit) => { const copy = structuredClone(value); edit(copy); return copy; };
  const cases = [
    ['merchant request', request, merchant.value, true],
    ['merchant request with destination.chainId only', request, { ...merchant.value, destination: { chainId: '8453' } }, false],
    ['merchant request with an empty destination', request, { ...merchant.value, destination: {} }, false],
    ['merchant exactOut request', request, { ...merchant.value, type: 'exactOut' }, false],
    ['wallet request', request, wallet.value, true],
    ['wallet request without receiverAddress', request, change(wallet.value, (v) => delete v.destination.receiverAddress), false],
    ['exactIn without source.amount', request, change(wallet.value, (v) => delete v.source.amount), false],
    ['default type without source.amount', request, change(wallet.value, (v) => { delete v.type; delete v.source.amount; }), false],
    ['exactOut without destination.amount', request, { ...wallet.value, type: 'exactOut' }, false],
    ['exactOut with destination.amount', request, change(wallet.value, (v) => { v.type = 'exactOut'; delete v.source.amount; v.destination.amount = '10.00'; }), true],
    ['anyAmount without amounts', request, change(wallet.value, (v) => { v.type = 'anyAmount'; delete v.source.amount; }), true],
    ['numeric amount', request, change(wallet.value, (v) => { v.source.amount = 10; }), false],
    ['quote read as an order', order, quoteBody, false],
    ['order read as a quote', quote, orderBody, false],
    ['quote with a deposit address', quote, change(quoteBody, (v) => { v.source.receiverAddress = '0xDEPOSIT'; }), false],
  ];
  for (const [name, validate, value, expected] of cases) {
    if (validate(value) !== expected) problems.push(`contract: "${name}" should be ${expected ? 'accepted' : 'rejected'}`);
  }
  // Every operation needs the key, except the two public reads.
  const open = new Set(['get /payments/supported', 'get /payments/check']);
  for (const [path, item] of Object.entries(doc.paths)) {
    for (const method of METHODS.filter((m) => item[m])) {
      const actual = JSON.stringify(item[method].security);
      const expected = open.has(`${method} ${path}`) ? '[]' : '[{"apiKey":[]}]';
      if (actual !== expected) problems.push(`security: ${method} ${path} is ${actual}, expected ${expected}`);
    }
  }
  return { problems, count: cases.length };
}

const temp = mkdtempSync(join(tmpdir(), 'validate-openapi-'));
let failed = false;
try {
  execFileSync('npm', ['install', '--prefix', temp, '--no-save', '--no-package-lock', '--ignore-scripts', '--no-audit', '--no-fund', '--silent', ...PACKAGES], { cwd: temp, stdio: 'inherit' });
  const load = createRequire(join(temp, 'index.js'));
  const YAML = load('yaml');
  const Ajv2020 = load('ajv/dist/2020').default;
  const addFormats = load('ajv-formats').default;
  const validatorDir = join(temp, 'node_modules/@seriousme/openapi-schema-validator');
  const { main, exports: exported } = JSON.parse(readFileSync(join(validatorDir, 'package.json'), 'utf8'));
  const entry = main ?? exported?.['.']?.import ?? exported?.['.'] ?? exported;
  const { Validator } = await import(pathToFileURL(join(validatorDir, entry)).href);

  // Proves on every run that the parser really refuses duplicate keys.
  if (!YAML.parseDocument('a: 1\na: 2\n', { strict: true, uniqueKeys: true }).errors.length) throw new Error('duplicate key detection is not working');

  for (const file of files) {
    const problems = [];
    const notes = [];
    const text = readFileSync(file, 'utf8');
    const parsed = YAML.parseDocument(text, { strict: true, uniqueKeys: true });
    problems.push(...[...parsed.errors, ...parsed.warnings].map((e) => `yaml: ${e.message.split('\n')[0]}`));
    if (!problems.length) {
      const doc = parsed.toJS();
      let refs = 0;
      walk(doc, (node, path) => {
        if (typeof node.$ref !== 'string') return;
        refs += 1;
        if (lookup(doc, node.$ref) === undefined) problems.push(`ref: ${pointer(path)} -> ${node.$ref} does not resolve`);
      });
      notes.push(`OpenAPI ${doc.openapi}`, `${refs} refs`);

      if (LEGACY.has(basename(file))) {
        notes.push('basic checks only');
      } else if (!problems.length) {
        if (!/^3\.1\.\d+$/.test(doc.openapi)) problems.push(`version: expected OpenAPI 3.1, found ${doc.openapi}`);
        const result = await new Validator().validate(structuredClone(doc));
        if (!result.valid) problems.push(`schema: ${JSON.stringify(result.errors, null, 2)}`);

        walk(doc, (node, path) => {
          if ('nullable' in node && !path.includes('properties')) problems.push(`nullable: ${pointer(path)} uses the 3.0 keyword`);
        });
        text.split('\n').forEach((line, i) => {
          for (const [pattern, label] of FORBIDDEN) if (pattern.test(line)) problems.push(`content: line ${i + 1} looks like a ${label}`);
        });

        const ajv = new Ajv2020({ strict: false, allErrors: true });
        addFormats(ajv);
        ajv.addSchema(doc, 'spec');
        const validateAt = (ref) => ajv.compile({ $ref: `spec${ref}` });
        const examples = collectExamples(doc);
        for (const [where, { schemaPath, value }] of examples) {
          const validate = validateAt(schemaPath);
          if (!validate(value)) problems.push(`example: ${where}\n    ${ajv.errorsText(validate.errors, { separator: '\n    ' })}`);
        }
        notes.push(`${examples.size} examples`);

        if (doc.paths?.['/payments']?.post) {
          const contract = paymentContract(doc, validateAt);
          problems.push(...contract.problems);
          notes.push(`${contract.count} contract cases`);
        }
      }
    }
    failed ||= problems.length > 0;
    console.log(`${problems.length ? 'FAIL' : 'ok  '} ${basename(file)} (${notes.join(', ')})`);
    for (const problem of problems) console.log(`  - ${problem}`);
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);

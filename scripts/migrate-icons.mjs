#!/usr/bin/env node
/**
 * Codemod: lucide-react → Hugeicons (free set, stroke rounded).
 *
 *   node scripts/migrate-icons.mjs [--dry | --preview=<dir>] [--no-tsc] [paths…]      (default path: src)
 *
 * Rewrites every .ts/.tsx/.js/.jsx/.mjs file that still mentions 'lucide-react':
 *  - imports become `@hugeicons/core-free-icons` (icon data) and `@hugeicons/react`
 *    (`HugeiconsIcon`, `type IconSvgElement`);
 *  - `<Check className="size-4" />` → `<HugeiconsIcon icon={Tick02Icon} className="size-4" aria-hidden />`
 *    (lucide hid icons from assistive tech on its own, so `aria-hidden` is added unless the icon
 *    already has an aria-*, role or title prop); size, strokeWidth, absoluteStrokeWidth, color,
 *    fill and other SVG props pass through unchanged;
 *  - icons used as values (`icon: Check`, `[Check, 'x']`, `a ?? Check`) → the Hugeicons data;
 *  - JSX that draws an icon held in a variable or prop (`<item.icon />`, `const Icon = …; <Icon />`,
 *    `({ icon: Icon }: { icon: LucideIcon })`) → `<HugeiconsIcon icon={…} />`;
 *  - the `LucideIcon` type → `IconSvgElement`;
 *  - code samples kept in strings (catalogue snippets) that import from 'lucide-react'.
 *
 * The mapping is scripts/icon-map.json. A file with an icon missing from the map is left
 * untouched and reported: add the icon to the map and run again. After writing, the TypeScript
 * checker runs (skip with --no-tsc) and any JSX element in the converted files that still renders
 * icon data as a component (TS2786, type IconSvgElement) is converted too — the dynamic cases the
 * scan missed. Other type errors are left alone.
 * Each file is read again right before it is written, so edits made meanwhile are not lost.
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseAst } from 'rolldown/parseAst'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const LUCIDE = 'lucide-react'
const HI_REACT = '@hugeicons/react'
const HI_ICONS = '@hugeicons/core-free-icons'
const RENDERER = 'HugeiconsIcon'
const TYPES = { LucideIcon: 'IconSvgElement' }
const MAX_LINE = 160

const argv = process.argv.slice(2)
const preview = argv.find((a) => a.startsWith('--preview='))?.slice(10) // with --dry: write the results here instead
const dry = argv.includes('--dry') || Boolean(preview)
const useTsc = !argv.includes('--no-tsc')
const targets = argv.filter((a) => !a.startsWith('--'))
const map = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/icon-map.json'), 'utf8'))

/** Hugeicons name for a lucide export (accepts aliases and the Icon/Lucide-affixed variants). */
function hugeiconFor(name) {
  const tries = [name, name.replace(/^Lucide/, ''), name.replace(/Icon$/, ''), name.replace(/^Lucide/, '').replace(/Icon$/, '')]
  for (const n of tries) {
    if (map.icons[n]) return map.icons[n]
    if (map.aliases[n]) return map.icons[map.aliases[n]]
  }
  return null
}

/* ------------------------------------------------------------------ files */

function listFiles(p, out = []) {
  const abs = path.resolve(ROOT, p)
  if (!fs.existsSync(abs)) return out
  const st = fs.statSync(abs)
  if (st.isFile()) {
    if (/\.(tsx?|jsx?|mjs)$/.test(abs)) out.push(abs)
    return out
  }
  for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.') || e.name === 'dist') continue
    listFiles(path.join(abs, e.name), out)
  }
  return out
}

const langOf = (file) => (/\.tsx$/.test(file) ? 'tsx' : /\.ts$/.test(file) ? 'ts' : /\.jsx$/.test(file) ? 'jsx' : 'js')
const isNode = (v) => v !== null && typeof v === 'object' && typeof v.type === 'string'

/* ------------------------------------------------------------------ scopes */

class Scope {
  constructor(parent, isFunction) {
    this.parent = parent
    this.isFunction = isFunction
    this.names = new Map()
  }
  declare(name, binding) {
    if (!this.names.has(name)) this.names.set(name, { ...binding, scope: this })
  }
  lookup(name) {
    for (let s = this; s; s = s.parent) if (s.names.has(name)) return s.names.get(name)
    return null
  }
  fn() {
    let s = this
    while (!s.isFunction) s = s.parent
    return s
  }
}

/** Calls cb(identifier, info) for every name a binding pattern declares. */
function patternNames(pattern, cb, info = {}) {
  if (!pattern) return
  switch (pattern.type) {
    case 'Identifier':
      cb(pattern, info)
      break
    case 'ObjectPattern':
      for (const p of pattern.properties) {
        if (p.type === 'RestElement') patternNames(p.argument, cb, { ...info, rest: true })
        else {
          const key = !p.computed && p.key && (p.key.type === 'Identifier' ? p.key.name : p.key.type === 'Literal' ? String(p.key.value) : null)
          patternNames(p.value, cb, { ...info, propKey: key, objectPattern: pattern })
        }
      }
      break
    case 'ArrayPattern':
      for (const el of pattern.elements) patternNames(el, cb, { ...info, propKey: null })
      break
    case 'AssignmentPattern':
      patternNames(pattern.left, cb, info)
      break
    case 'RestElement':
      patternNames(pattern.argument, cb, info)
      break
    case 'TSParameterProperty':
      patternNames(pattern.parameter, cb, info)
      break
  }
}

/** Declares the bindings created directly by a list of statements. */
function hoist(statements, scope) {
  for (const raw of statements) {
    let st = raw
    if ((st.type === 'ExportNamedDeclaration' || st.type === 'ExportDefaultDeclaration') && st.declaration) st = st.declaration
    if (st.type === 'VariableDeclaration') {
      const target = st.kind === 'var' ? scope.fn() : scope
      for (const d of st.declarations) patternNames(d.id, (id, info) => target.declare(id.name, { kind: st.kind, id, declarator: d, ...info }))
    } else if ((st.type === 'FunctionDeclaration' || st.type === 'ClassDeclaration' || st.type === 'TSEnumDeclaration') && st.id) {
      scope.declare(st.id.name, { kind: st.type === 'FunctionDeclaration' ? 'function' : 'class', id: st.id })
    } else if (st.type === 'ImportDeclaration') {
      for (const sp of st.specifiers) scope.declare(sp.local.name, { kind: 'import', id: sp.local, decl: st, spec: sp })
    }
  }
}

/* ------------------------------------------------------------------ transform */

/**
 * Transforms one file's source. Returns { code, changed, notes, errors, stats }.
 * `extraJsx` lists [start] offsets of JSX opening-element names to convert (from tsc errors);
 * with `onlyExtra`, those are the only dynamic tags converted.
 */
function transform(code, file, extraJsx = [], { onlyExtra = false } = {}) {
  const notes = []
  const errors = []
  const stats = { jsx: 0, values: 0, dynamic: 0, types: 0, strings: 0 }
  let ast
  try {
    ast = parseAst(code, { lang: langOf(file) }, file)
  } catch (e) {
    return { code, changed: false, notes, errors: [`não foi possível analisar o arquivo: ${e.message.split('\n')[0]}`], stats }
  }
  const edits = []
  const edit = (start, end, text) => edits.push({ start, end, text })
  const src = (n) => code.slice(n.start, n.end)

  /* ---- real imports from lucide-react ---- */
  const lucideDecls = ast.body.filter((s) => s.type === 'ImportDeclaration' && s.source.value === LUCIDE)
  const iconLocals = new Map() // local name → { hi, newLocal }
  const typeLocals = new Map() // local name → new local name
  for (const decl of lucideDecls) {
    for (const sp of decl.specifiers) {
      if (sp.type !== 'ImportSpecifier') {
        errors.push(`import sem nomes de 'lucide-react' (${src(sp)}) — converta à mão`)
        continue
      }
      const imported = sp.imported.type === 'Identifier' ? sp.imported.name : String(sp.imported.value)
      const local = sp.local.name
      if (TYPES[imported]) {
        typeLocals.set(local, local === imported ? TYPES[imported] : local)
        continue
      }
      if (imported === 'LucideProps' || imported === 'IconNode' || imported === 'createLucideIcon' || imported === 'Icon') {
        errors.push(`'${imported}' de lucide-react não tem equivalente direto — converta à mão`)
        continue
      }
      const hi = hugeiconFor(imported)
      if (!hi) {
        errors.push(`ícone '${imported}' não está em scripts/icon-map.json`)
        continue
      }
      iconLocals.set(local, { hi, newLocal: local === imported ? hi : local })
    }
  }

  /* ---- scope walk: references, JSX ---- */
  let needRenderer = false
  let usesType = false
  const program = new Scope(null, true)
  hoist(ast.body, program)

  const lucideBinding = (b) => b && b.kind === 'import' && b.decl.source.value === LUCIDE
  const typeDecls = new Map() // top-level interfaces / type aliases (for prop types)
  for (const raw of ast.body) {
    const st = (raw.type === 'ExportNamedDeclaration' || raw.type === 'ExportDefaultDeclaration') && raw.declaration ? raw.declaration : raw
    if (st.type === 'TSInterfaceDeclaration') typeDecls.set(st.id.name, st.body)
    if (st.type === 'TSTypeAliasDeclaration') typeDecls.set(st.id.name, st.typeAnnotation)
  }

  const ICONISH_TYPE = /\b(LucideIcon|IconSvgElement)\b/
  /** Type text of property `key` inside a type annotation node (literal, interface or alias in this file). */
  function memberType(typeNode, key, depth = 0) {
    if (!typeNode || depth > 4) return null
    if (typeNode.type === 'TSTypeAnnotation') return memberType(typeNode.typeAnnotation, key, depth)
    if (typeNode.type === 'TSTypeLiteral' || typeNode.type === 'TSInterfaceBody') {
      for (const m of typeNode.members ?? typeNode.body ?? []) {
        if (m.type === 'TSPropertySignature' && !m.computed && m.key && (m.key.name ?? m.key.value) === key) return m.typeAnnotation ? src(m.typeAnnotation) : ''
      }
      return null
    }
    if (typeNode.type === 'TSTypeReference' && typeNode.typeName.type === 'Identifier') {
      const found = typeDecls.get(typeNode.typeName.name)
      if (found) return memberType(found, key, depth + 1)
      if (/^(Omit|Pick|Partial|Required|Readonly)$/.test(typeNode.typeName.name)) {
        const arg = (typeNode.typeArguments ?? typeNode.typeParameters)?.params?.[0]
        return memberType(arg, key, depth + 1)
      }
      return null
    }
    if (typeNode.type === 'TSIntersectionType' || typeNode.type === 'TSUnionType') {
      for (const t of typeNode.types) {
        const r = memberType(t, key, depth + 1)
        if (r !== null) return r
      }
    }
    return null
  }

  const iconishMemo = new Map()
  /** Does this (non-import) binding hold icon data / a lucide component? */
  function bindingIsIcon(b) {
    if (!b || b.kind === 'import' || b.kind === 'function' || b.kind === 'class') return lucideBinding(b) && iconLocals.has(b.id.name)
    if (iconishMemo.has(b)) return iconishMemo.get(b)
    iconishMemo.set(b, false)
    let yes = false
    if (b.id.typeAnnotation) yes = ICONISH_TYPE.test(src(b.id.typeAnnotation))
    else if (b.propKey !== undefined && b.objectPattern) {
      // `{ icon: Icon }`: trust the declared prop type when this file has it, else the prop name
      const t = b.objectPattern.typeAnnotation ? memberType(b.objectPattern.typeAnnotation, b.propKey) : null
      yes = t !== null ? ICONISH_TYPE.test(t) : /^icon$|Icon$/.test(b.propKey ?? '')
    } else if (b.declarator && b.declarator.id === b.id && b.declarator.init) yes = exprIsIcon(b.declarator.init, b.scope)
    iconishMemo.set(b, yes)
    return yes
  }
  /** Does this binding hold a record/array of icons (so `x[k]` is an icon)? */
  function bindingIsIconRecord(b) {
    if (!b || b.kind === 'import') return false
    if (b.id.typeAnnotation) return ICONISH_TYPE.test(src(b.id.typeAnnotation))
    const init = b.declarator && b.declarator.id === b.id ? unwrap(b.declarator.init) : null
    if (!init) return false
    if (init.type === 'ObjectExpression') return init.properties.some((p) => p.type === 'Property' && exprIsIcon(p.value, b.scope))
    if (init.type === 'ArrayExpression') return init.elements.some((e) => e && exprIsIcon(e, b.scope))
    return false
  }
  function unwrap(e) {
    while (e && /^(ParenthesizedExpression|TSAsExpression|TSSatisfiesExpression|TSNonNullExpression|ChainExpression|TSTypeAssertion)$/.test(e.type)) e = e.expression
    return e
  }
  function exprIsIcon(e, scope) {
    e = unwrap(e)
    if (!e) return false
    switch (e.type) {
      case 'Identifier': {
        const b = scope.lookup(e.name)
        return lucideBinding(b) ? iconLocals.has(e.name) : bindingIsIcon(b)
      }
      case 'MemberExpression':
        if (!e.computed && e.property.type === 'Identifier' && /^icon$|Icon$/.test(e.property.name)) return true
        if (e.computed && unwrap(e.object)?.type === 'Identifier') return bindingIsIconRecord(scope.lookup(unwrap(e.object).name))
        return false
      case 'ConditionalExpression':
        return exprIsIcon(e.consequent, scope) || exprIsIcon(e.alternate, scope)
      case 'LogicalExpression':
        return exprIsIcon(e.left, scope) || exprIsIcon(e.right, scope)
      default:
        return false
    }
  }

  /** Converts a JSX element whose tag is icon data / a lucide icon. */
  function convertJsx(el, expr) {
    const op = el.openingElement
    const attrs = op.attributes
    const hasSpread = attrs.some((a) => a.type === 'JSXSpreadAttribute')
    const a11y = attrs.some((a) => a.type === 'JSXAttribute' && a.name.type === 'JSXIdentifier' && /^(aria-|role$|title$)/.test(a.name.name))
    for (const a of attrs) {
      if (a.type === 'JSXAttribute' && a.name.type === 'JSXIdentifier' && a.name.name === 'nonScalingStroke') notes.push(`linha ${line(a.start)}: 'nonScalingStroke' não existe no HugeiconsIcon`)
    }
    if (hasSpread && !a11y) notes.push(`linha ${line(op.start)}: ícone com {...props}: confira se precisa de aria-hidden`)
    edit(op.name.start, op.name.end, `${RENDERER} icon={${expr}}${!a11y && !hasSpread ? ' aria-hidden' : ''}`)
    if (el.closingElement) {
      edit(el.closingElement.name.start, el.closingElement.name.end, RENDERER)
      if (el.children.some((c) => !(c.type === 'JSXText' && !c.value.trim()))) notes.push(`linha ${line(op.start)}: o ícone tinha filhos, que o HugeiconsIcon não desenha`)
    }
    needRenderer = true
  }
  const lineStarts = [0]
  for (let i = 0; i < code.length; i++) if (code[i] === '\n') lineStarts.push(i + 1)
  function line(offset) {
    let lo = 0
    let hi = lineStarts.length - 1
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1
      if (lineStarts[mid] <= offset) lo = mid
      else hi = mid - 1
    }
    return lo + 1
  }

  const extra = new Set(extraJsx)

  /** Handles an identifier in a reference position. */
  function reference(id, parent, key, scope, isType) {
    const b = scope.lookup(id.name)
    if (!lucideBinding(b) || b.scope !== program) return
    if (typeLocals.has(id.name)) {
      if (isType || parent?.type === 'TSTypeQuery') {
        if (typeLocals.get(id.name) !== id.name) edit(id.start, id.end, typeLocals.get(id.name))
        usesType = true
        stats.types++
      }
      return
    }
    const info = iconLocals.get(id.name)
    if (!info) return
    stats.values++
    if (parent?.type === 'Property' && parent.shorthand && key === 'value') {
      if (info.newLocal !== id.name) edit(parent.start, parent.end, `${id.name}: ${info.newLocal}`)
    } else if (parent?.type === 'ExportSpecifier') {
      errors.push(`linha ${line(id.start)}: reexporta um ícone de lucide-react — converta à mão`)
    } else if (info.newLocal !== id.name) edit(id.start, id.end, info.newLocal)
  }

  function visitPattern(p, scope) {
    if (!p) return
    switch (p.type) {
      case 'Identifier':
        if (p.typeAnnotation) visit(p.typeAnnotation, p, 'typeAnnotation', scope)
        break
      case 'ObjectPattern':
        for (const prop of p.properties) {
          if (prop.type === 'RestElement') visitPattern(prop.argument, scope)
          else {
            if (prop.computed) visit(prop.key, prop, 'key', scope)
            visitPattern(prop.value, scope)
          }
        }
        if (p.typeAnnotation) visit(p.typeAnnotation, p, 'typeAnnotation', scope)
        break
      case 'ArrayPattern':
        for (const el of p.elements) visitPattern(el, scope)
        if (p.typeAnnotation) visit(p.typeAnnotation, p, 'typeAnnotation', scope)
        break
      case 'AssignmentPattern':
        visitPattern(p.left, scope)
        visit(p.right, p, 'right', scope)
        break
      case 'RestElement':
        visitPattern(p.argument, scope)
        if (p.typeAnnotation) visit(p.typeAnnotation, p, 'typeAnnotation', scope)
        break
      case 'TSParameterProperty':
        visitPattern(p.parameter, scope)
        break
      default:
        visit(p, null, null, scope)
    }
  }

  function visitChildren(node, scope) {
    for (const k of Object.keys(node)) {
      if (k === 'type' || k === 'start' || k === 'end' || k === 'range' || k === 'loc') continue
      const v = node[k]
      if (Array.isArray(v)) {
        for (const c of v) if (isNode(c)) visit(c, node, k, scope)
      } else if (isNode(v)) visit(v, node, k, scope)
    }
  }

  function visitFunction(node, scope) {
    const s = new Scope(scope, true)
    if (node.type === 'FunctionExpression' && node.id) s.declare(node.id.name, { kind: 'function', id: node.id })
    for (const p of node.params) patternNames(p, (id, info) => s.declare(id.name, { kind: 'param', id, param: p, ...info }))
    for (const p of node.params) visitPattern(p, s)
    if (node.returnType) visit(node.returnType, node, 'returnType', s)
    if (!node.body) return
    if (node.body.type === 'BlockStatement') {
      hoist(node.body.body, s)
      for (const st of node.body.body) visit(st, node.body, 'body', s)
    } else visit(node.body, node, 'body', s)
  }

  function visit(node, parent, key, scope) {
    switch (node.type) {
      case 'ImportDeclaration':
        return
      case 'FunctionDeclaration':
      case 'FunctionExpression':
      case 'ArrowFunctionExpression':
        return visitFunction(node, scope)
      case 'BlockStatement':
      case 'StaticBlock': {
        const s = new Scope(scope, false)
        hoist(node.body, s)
        for (const st of node.body) visit(st, node, 'body', s)
        return
      }
      case 'ForStatement':
      case 'ForInStatement':
      case 'ForOfStatement': {
        const s = new Scope(scope, false)
        const d = node.type === 'ForStatement' ? node.init : node.left
        if (d && d.type === 'VariableDeclaration') hoist([d], s)
        visitChildren(node, s)
        return
      }
      case 'CatchClause': {
        const s = new Scope(scope, false)
        if (node.param) {
          patternNames(node.param, (id) => s.declare(id.name, { kind: 'let', id }))
          visitPattern(node.param, s)
        }
        visit(node.body, node, 'body', s)
        return
      }
      case 'SwitchStatement': {
        visit(node.discriminant, node, 'discriminant', scope)
        const s = new Scope(scope, false)
        hoist(node.cases.flatMap((c) => c.consequent), s)
        for (const c of node.cases) visitChildren(c, s)
        return
      }
      case 'ClassDeclaration':
      case 'ClassExpression': {
        const s = new Scope(scope, false)
        if (node.type === 'ClassExpression' && node.id) s.declare(node.id.name, { kind: 'class', id: node.id })
        if (node.superClass) visit(node.superClass, node, 'superClass', s)
        visit(node.body, node, 'body', s)
        return
      }
      case 'VariableDeclarator':
        visitPattern(node.id, scope)
        if (node.init) visit(node.init, node, 'init', scope)
        return
      case 'MemberExpression':
        visit(node.object, node, 'object', scope)
        if (node.computed) visit(node.property, node, 'property', scope)
        return
      case 'Property':
      case 'PropertyDefinition':
      case 'MethodDefinition':
      case 'AccessorProperty':
      case 'TSAbstractPropertyDefinition':
      case 'TSAbstractMethodDefinition':
        if (node.computed && node.key) visit(node.key, node, 'key', scope)
        if (node.type === 'Property') {
          if (node.value) visit(node.value, node, 'value', scope)
        } else {
          if (node.value) visit(node.value, node, 'value', scope)
          if (node.typeAnnotation) visit(node.typeAnnotation, node, 'typeAnnotation', scope)
        }
        return
      case 'LabeledStatement':
        visit(node.body, node, 'body', scope)
        return
      case 'BreakStatement':
      case 'ContinueStatement':
      case 'MetaProperty':
        return
      case 'ExportSpecifier':
        if (node.local.type === 'Identifier') reference(node.local, node, 'local', scope, false)
        return
      case 'ExportNamedDeclaration':
        if (node.source) return
        if (node.declaration) visit(node.declaration, node, 'declaration', scope)
        for (const sp of node.specifiers) visit(sp, node, 'specifiers', scope)
        return
      case 'TSTypeReference':
        if (node.typeName.type === 'Identifier') reference(node.typeName, node, 'typeName', scope, true)
        else visit(node.typeName, node, 'typeName', scope)
        for (const k of ['typeArguments', 'typeParameters']) if (node[k]) visit(node[k], node, k, scope)
        return
      case 'TSQualifiedName':
        visit(node.left, node, 'left', scope)
        return
      case 'TSTypeQuery':
        if (node.exprName.type === 'Identifier') reference(node.exprName, node, 'exprName', scope, false)
        else visit(node.exprName, node, 'exprName', scope)
        return
      case 'TSPropertySignature':
      case 'TSMethodSignature':
        if (node.computed) visit(node.key, node, 'key', scope)
        for (const k of ['typeAnnotation', 'params', 'returnType']) {
          const v = node[k]
          if (Array.isArray(v)) v.forEach((c) => isNode(c) && visit(c, node, k, scope))
          else if (isNode(v)) visit(v, node, k, scope)
        }
        return
      case 'TSInterfaceDeclaration':
        for (const k of ['extends', 'body']) {
          const v = node[k]
          if (Array.isArray(v)) v.forEach((c) => isNode(c) && visit(c, node, k, scope))
          else if (isNode(v)) visit(v, node, k, scope)
        }
        return
      case 'TSTypeAliasDeclaration':
        visit(node.typeAnnotation, node, 'typeAnnotation', scope)
        return
      case 'TSEnumDeclaration':
      case 'TSModuleDeclaration':
      case 'TSTypeParameter':
      case 'TSImportType':
        return
      case 'JSXElement': {
        const op = node.openingElement
        let expr = null
        if (op.name.type === 'JSXIdentifier' && /^[A-Z]/.test(op.name.name)) {
          const b = scope.lookup(op.name.name)
          if (lucideBinding(b) && b.scope === program && iconLocals.has(op.name.name)) {
            expr = iconLocals.get(op.name.name).newLocal
            stats.jsx++
          } else if (b && b.kind !== 'import' && (extra.has(op.name.start) || (!onlyExtra && bindingIsIcon(b)))) {
            expr = op.name.name
            stats.dynamic++
          } else if (extra.has(op.name.start)) {
            expr = op.name.name
            stats.dynamic++
          }
        } else if (op.name.type === 'JSXMemberExpression') {
          if (extra.has(op.name.start) || (!onlyExtra && /^icon$|Icon$/.test(op.name.property.name ?? ''))) {
            expr = src(op.name)
            stats.dynamic++
          }
        }
        if (expr) convertJsx(node, expr)
        else visitJsxName(op.name, scope)
        for (const a of op.attributes) visit(a, op, 'attributes', scope)
        if (op.typeArguments) visit(op.typeArguments, op, 'typeArguments', scope)
        for (const c of node.children) visit(c, node, 'children', scope)
        return
      }
      case 'JSXAttribute':
        if (node.value) visit(node.value, node, 'value', scope)
        return
      case 'JSXIdentifier':
      case 'JSXNamespacedName':
      case 'JSXMemberExpression':
        return
      case 'Identifier':
        reference(node, parent, key, scope, false)
        return
      default:
        visitChildren(node, scope)
    }
  }
  function visitJsxName(name, scope) {
    // `<Foo.Bar>` with Foo a lucide import is not something lucide supports; plain names need no edit.
    if (name.type === 'JSXMemberExpression') {
      let o = name.object
      while (o.type === 'JSXMemberExpression') o = o.object
      const b = scope.lookup(o.name)
      if (lucideBinding(b)) errors.push(`linha ${line(name.start)}: uso de membro de um ícone (${src(name)}) — converta à mão`)
    }
  }
  visit(ast, null, null, program)

  /* ---- code samples inside strings ---- */
  const segments = [] // { start, end, raw, quote }
  const skipLiterals = new Set()
  for (const st of ast.body) {
    if ((st.type === 'ImportDeclaration' || st.type === 'ExportNamedDeclaration' || st.type === 'ExportAllDeclaration') && st.source) skipLiterals.add(st.source)
  }
  ;(function collect(node) {
    if (node.type === 'Literal' && typeof node.value === 'string' && !skipLiterals.has(node)) {
      segments.push({ start: node.start + 1, end: node.end - 1, quote: code[node.start] })
      return
    }
    if (node.type === 'TemplateElement') {
      const raw = node.value.raw
      let s = code[node.start] === '`' || code[node.start] === '}' ? node.start + 1 : node.start
      if (code.slice(s, s + raw.length) !== raw) s = code.indexOf(raw, node.start)
      segments.push({ start: s, end: s + raw.length, quote: '`' })
      return
    }
    if (node.type === 'TSImportType' || node.type === 'TSLiteralType') return
    for (const k of Object.keys(node)) {
      const v = node[k]
      if (Array.isArray(v)) v.forEach((c) => isNode(c) && collect(c))
      else if (isNode(v) && k !== 'source') collect(v)
    }
  })(ast)
  const IMPORT_RE = /import\s+(type\s+)?\{([^}]*)\}\s*from\s*(\\?['"])lucide-react\\?['"](;?)/g
  const strLocals = new Map() // local name → hugeicons name
  const segText = (s) => code.slice(s.start, s.end)
  for (const s of segments) {
    for (const m of segText(s).matchAll(IMPORT_RE)) {
      for (let part of m[2].replace(/\\[nrt]/g, ' ').split(',')) {
        part = part.trim().replace(/^type\s+/, '')
        if (!part) continue
        const [imported, local = imported] = part.split(/\s+as\s+/).map((x) => x.trim())
        if (TYPES[imported]) continue
        const hi = hugeiconFor(imported)
        if (!hi) errors.push(`exemplo em texto importa '${imported}', que não está em scripts/icon-map.json`)
        else strLocals.set(local, hi)
      }
    }
    if (/\}\s*from\s*\\?['"]lucide-react/.test(segText(s)) && !IMPORT_RE.test(segText(s))) {
      notes.push(`linha ${line(s.start)}: exemplo em texto monta o import de 'lucide-react' dinamicamente — converta à mão`)
    }
    IMPORT_RE.lastIndex = 0
  }
  if (strLocals.size) {
    const names = [...strLocals.keys()].sort((a, b) => b.length - a.length).map((n) => n.replace(/[$]/g, '\\$&'))
    // Samples that import lucide icons may also draw one held in a variable: `<Icon />`, `<item.icon />`.
    // Names the samples import from elsewhere or declare as components are left alone.
    const sampleText = segments.map(segText).join('\n')
    const notIcons = new Set([RENDERER])
    for (const m of sampleText.matchAll(/import\s+(?:type\s+)?(?:(\w+)\s*,?\s*)?(?:\{([^}]*)\})?\s*from/g)) {
      if (m[1]) notIcons.add(m[1])
      for (const part of (m[2] ?? '').replace(/\\[nrt]/g, ' ').split(',')) notIcons.add(part.trim().split(/\s+as\s+/).pop().replace(/^type\s+/, ''))
    }
    for (const m of sampleText.matchAll(/(?:function\s+(\w+)|(?:const|let)\s+(\w+)\s*=\s*(?:memo\(|forwardRef\(|\([^)]*\)\s*=>|\w+\s*=>))/g)) notIcons.add(m[1] ?? m[2])
    const DYN_RE = /<(\/?)((?:[a-z_$][\w$]*\.)+icon|[A-Z][\w$]*Icon|Icon)(?=[\s/>]|\\n)/g
    const dynamicTag = (name) => !notIcons.has(name) && !strLocals.has(name)
    const TAG_RE = new RegExp(`<(/?)(${names.join('|')})(?=[\\s/>]|\\\\n)`, 'g')
    const usesTag = segments.some((s) => {
      TAG_RE.lastIndex = 0
      return TAG_RE.test(segText(s)) || [...segText(s).matchAll(DYN_RE)].some((m) => dynamicTag(m[2]))
    })
    for (const s of segments) {
      const text = segText(s)
      let out = ''
      let last = 0
      const repl = []
      for (const m of text.matchAll(IMPORT_RE)) {
        const nl = s.quote !== '`' || /^\\n/.test(text.slice(m.index + m[0].length)) || (!text.includes('\n') && text.includes('\\n')) ? '\\n' : '\n'
        const q = m[3]
        const specs = []
        const reactSpecs = usesTag ? [RENDERER] : []
        for (let part of m[2].replace(/\\[nrt]/g, ' ').split(',')) {
          part = part.trim().replace(/^type\s+/, '')
          if (!part) continue
          const [imported, local = imported] = part.split(/\s+as\s+/).map((x) => x.trim())
          if (TYPES[imported]) {
            reactSpecs.push(`type ${local === imported ? TYPES[imported] : `${TYPES[imported]} as ${local}`}`)
            continue
          }
          const hi = hugeiconFor(imported)
          if (hi) specs.push(local === imported ? hi : `${hi} as ${local}`)
        }
        const uniq = [...new Set(specs)].sort((a, b) => a.localeCompare(b))
        const semi = m[4]
        const lines = []
        if (reactSpecs.length) lines.push(`import { ${reactSpecs.join(', ')} } from ${q}${HI_REACT}${q}${semi}`)
        if (uniq.length) lines.push(`import { ${uniq.join(', ')} } from ${q}${HI_ICONS}${q}${semi}`)
        repl.push({ start: m.index, end: m.index + m[0].length, text: lines.join(nl) })
      }
      TAG_RE.lastIndex = 0
      const tags = [
        ...[...text.matchAll(TAG_RE)].map((m) => ({ m, expr: strLocals.get(m[2]) })),
        ...[...text.matchAll(DYN_RE)].filter((m) => dynamicTag(m[2])).map((m) => ({ m, expr: m[2] })),
      ]
      for (const { m, expr } of tags) {
        const closing = m[1] === '/'
        if (closing) {
          repl.push({ start: m.index, end: m.index + m[0].length, text: `</${RENDERER}` })
          continue
        }
        // attributes up to the end of the tag (within this string piece)
        let i = m.index + m[0].length
        let depth = 0
        let quote = null
        for (; i < text.length; i++) {
          const ch = text[i]
          if (quote) {
            if (ch === quote && text[i - 1] !== '\\') quote = null
          } else if (ch === '"' || ch === "'") quote = ch
          else if (ch === '{') depth++
          else if (ch === '}') depth--
          else if (ch === '>' && depth === 0) break
        }
        const attrs = text.slice(m.index + m[0].length, i)
        const a11y = /(^|\s)(aria-[\w-]+|role|title)\b/.test(attrs) || /\{\s*\.\.\./.test(attrs)
        repl.push({ start: m.index, end: m.index + m[0].length, text: `<${RENDERER} icon={${expr}}${a11y ? '' : ' aria-hidden'}` })
      }
      if (!repl.length) continue
      repl.sort((a, b) => a.start - b.start)
      for (const r of repl) {
        out += text.slice(last, r.start) + r.text
        last = r.end
      }
      out += text.slice(last)
      edit(s.start, s.end, out)
      stats.strings++
    }
    // icons passed by name inside samples (`icon={Check}`, `icon: Check`) → the Hugeicons data;
    // anything else that looks like the name (prose, other identifiers) is only reported
    const VALUE_RE = new RegExp(`([{\\[(,:?]\\s*|=\\s*|\\?\\?\\s*|\\|\\|\\s*)(${names.join('|')})(?=\\s*[}\\]),;?:|]|\\s*$|\\\\n)`, 'g')
    const WORD_RE = new RegExp(`(?<![\\w<./'"-])(${names.join('|')})(?![\\w'"-])`, 'g')
    for (const s of segments) {
      const text = segText(s)
      // only pieces that look like code (a tag, an import or several lines), never short labels
      if (!/<[A-Za-z]|\bimport\s|\\n|\n/.test(text)) continue
      const already = edits.find((e) => e.start === s.start && e.end === s.end)
      const base = already ? already.text : text
      const next = base.replace(VALUE_RE, (all, pre, name, offset) => {
        if (/import\s*\{[^}]*$/.test(base.slice(0, offset))) return all
        return pre + strLocals.get(name)
      })
      if (next !== base) {
        if (already) already.text = next
        else edit(s.start, s.end, next)
        stats.strings++
      }
      for (const m of next.replace(/import\s*\{[^}]*\}\s*from\s*\\?['"][^'"\\]+\\?['"]/g, '').matchAll(WORD_RE)) {
        const ctx = next.slice(Math.max(0, next.indexOf(m[0]) - 25), next.indexOf(m[0]) + m[0].length + 25).replace(/\n/g, '⏎')
        notes.push(`linha ${line(s.start)}: um exemplo em texto cita '${m[1]}' fora de uma tag: «${ctx}» — confira`)
      }
    }
  }

  if (errors.length) return { code, changed: false, notes, errors, stats }

  /* ---- new import lines ---- */
  const specText = (sp, declIsType = false) => {
    const imported = sp.imported.type === 'Identifier' ? sp.imported.name : String(sp.imported.value)
    return `${sp.importKind === 'type' || declIsType ? 'type ' : ''}${imported}${sp.local.name !== imported ? ` as ${sp.local.name}` : ''}`
  }
  const semi = lucideDecls.length && /;\s*$/.test(src(lucideDecls[0])) ? ';' : ''
  const fmt = (specs, source) => {
    // `import type { … }` when every name is a type, like the rest of the codebase
    const typeOnly = specs.every((s) => s.startsWith('type '))
    const names = typeOnly ? specs.map((s) => s.slice(5)) : specs
    const head = `import ${typeOnly ? 'type ' : ''}`
    const one = `${head}{ ${names.join(', ')} } from '${source}'${semi}`
    return one.length <= MAX_LINE ? one : `${head}{\n${names.map((s) => `  ${s},`).join('\n')}\n} from '${source}'${semi}`
  }
  const sortSpecs = (list) => [...new Set(list)].sort((a, b) => a.replace(/^type /, '').localeCompare(b.replace(/^type /, '')))
  const existing = (source) =>
    ast.body.find((s) => s.type === 'ImportDeclaration' && s.source.value === source && s.specifiers.length && s.specifiers.every((sp) => sp.type === 'ImportSpecifier'))

  const iconSpecs = [...iconLocals.values()].map(({ hi, newLocal }) => (newLocal === hi ? hi : `${hi} as ${newLocal}`))
  const reactSpecs = []
  if (needRenderer) reactSpecs.push(RENDERER)
  for (const newLocal of typeLocals.values()) reactSpecs.push(`type ${newLocal === 'IconSvgElement' ? newLocal : `IconSvgElement as ${newLocal}`}`)

  // a clash with something else declared in the file stops the file
  for (const s of [...iconSpecs, ...reactSpecs]) {
    const name = s.split(/\s+as\s+/).pop().replace(/^type /, '')
    const b = program.names.get(name)
    if (b && !(b.kind === 'import' && [LUCIDE, HI_ICONS, HI_REACT].includes(b.decl.source.value))) errors.push(`o nome '${name}' já existe no arquivo — renomeie e rode de novo`)
  }
  if (errors.length) return { code, changed: false, notes, errors, stats }

  const lines = []
  const exReact = existing(HI_REACT)
  const exIcons = existing(HI_ICONS)
  if (reactSpecs.length) {
    if (exReact) {
      const merged = sortSpecs([...exReact.specifiers.map((sp) => specText(sp, exReact.importKind === 'type')), ...reactSpecs])
      // already there (e.g. the file was converted before): leave the line alone
      if (merged.length !== exReact.specifiers.length) edit(exReact.start, exReact.end, fmt(merged, HI_REACT))
    } else lines.push(fmt(sortSpecs(reactSpecs), HI_REACT))
  }
  if (iconSpecs.length) {
    if (exIcons) {
      const merged = sortSpecs([...exIcons.specifiers.map((sp) => specText(sp)), ...iconSpecs])
      if (merged.length !== exIcons.specifiers.length) edit(exIcons.start, exIcons.end, fmt(merged, HI_ICONS))
    } else lines.push(fmt(sortSpecs(iconSpecs), HI_ICONS))
  }
  if (lucideDecls.length) {
    lucideDecls.forEach((d, i) => {
      if (i === 0 && lines.length) edit(d.start, d.end, lines.join('\n'))
      else {
        let end = d.end
        while (code[end] === ' ' || code[end] === '\t') end++
        if (code[end] === '\r') end++
        if (code[end] === '\n') end++
        edit(d.start, end, '')
      }
    })
  } else if (lines.length) {
    // only dynamic conversions (from tsc) in a file that no longer imports lucide-react
    const lastImport = [...ast.body].reverse().find((s) => s.type === 'ImportDeclaration')
    const at = lastImport ? lastImport.end : 0
    edit(at, at, lastImport ? `\n${lines.join('\n')}` : `${lines.join('\n')}\n`)
  }

  if (!edits.length) return { code, changed: false, notes, errors, stats }
  edits.sort((a, b) => a.start - b.start || a.end - b.end)
  for (let i = 1; i < edits.length; i++) {
    if (edits[i].start < edits[i - 1].end) {
      return { code, changed: false, notes, errors: [`edições sobrepostas perto da linha ${line(edits[i].start)} — converta à mão`], stats }
    }
  }
  let out = ''
  let last = 0
  for (const e of edits) {
    out += code.slice(last, e.start) + e.text
    last = e.end
  }
  out += code.slice(last)
  if (out.includes(LUCIDE)) notes.push(`ainda cita '${LUCIDE}' em algum texto — confira`)
  return { code: out, changed: out !== code, notes, errors, stats }
}

/* ------------------------------------------------------------------ tsc pass */

/**
 * Runs the type checker and returns JSX positions, in `onlyFiles`, that render icon data as a
 * component: TS2786 "'X' cannot be used as a JSX component. Its type 'IconSvgElement' …".
 * Other errors (someone else's work in progress) are ignored.
 */
function iconJsxErrors(onlyFiles) {
  const tsc = path.join(ROOT, 'node_modules/typescript/bin/tsc')
  const res = spawnSync(process.execPath, [tsc, '--noEmit', '--pretty', 'false', '-p', path.join(ROOT, 'tsconfig.json')], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 })
  const outText = `${res.stdout ?? ''}${res.stderr ?? ''}`
  const found = new Map() // file → [{ line, col }]
  const re = /^(.+?)[(:](\d+)[,:](\d+)\)?:? -? ?error TS2786:[^\n]*\n\s+Its type '([^\n]*)' is not a valid JSX element type/gm
  for (const m of outText.matchAll(re)) {
    if (!/IconSvg|\[string, \{/.test(m[4])) continue
    const file = path.resolve(ROOT, m[1].trim())
    if (!onlyFiles.has(file)) continue
    if (!found.has(file)) found.set(file, [])
    const spots = found.get(file)
    if (!spots.some((s) => s.line === Number(m[2]) && s.col === Number(m[3]))) spots.push({ line: Number(m[2]), col: Number(m[3]) })
  }
  return found
}

/* ------------------------------------------------------------------ main */

function writeFresh(file, original, run) {
  // the file is read again right before writing: if someone changed it meanwhile, redo the work on the new text
  for (let attempt = 0; attempt < 3; attempt++) {
    const current = fs.readFileSync(file, 'utf8')
    const result = current === original.code ? original.result : run(current)
    if (!result.changed || result.errors.length) return result
    if (fs.readFileSync(file, 'utf8') !== current) continue
    if (!dry) fs.writeFileSync(file, result.code)
    else if (preview) {
      const rel = path.relative(ROOT, file)
      const to = path.join(preview, rel.startsWith('..') || path.isAbsolute(rel) ? path.basename(file) : rel)
      fs.mkdirSync(path.dirname(to), { recursive: true })
      fs.writeFileSync(to, result.code)
    }
    return result
  }
  return { changed: false, notes: [], errors: ['o arquivo mudou várias vezes durante a conversão — rode de novo'], stats: {} }
}

const files = (targets.length ? targets : ['src']).flatMap((t) => listFiles(t))
const report = []
let changedFiles = 0
let failed = 0
for (const file of files) {
  const code = fs.readFileSync(file, 'utf8')
  if (!code.includes(LUCIDE)) continue
  const result = writeFresh(file, { code, result: transform(code, file) }, (c) => transform(c, file))
  const rel = path.relative(ROOT, file).replace(/\\/g, '/')
  if (result.errors.length) failed++
  if (result.changed) changedFiles++
  report.push({ rel, file, ...result })
}

let dynamicFixed = 0
if (useTsc && !dry && changedFiles) {
  const converted = new Set(report.filter((r) => r.changed).map((r) => r.file))
  for (let round = 0; round < 3; round++) {
    const found = iconJsxErrors(converted)
    if (!found.size) break
    let any = false
    for (const [file, spots] of found) {
      if (!fs.existsSync(file)) continue
      const run = (c) => {
        const starts = []
        const lines = c.split('\n')
        for (const { line, col } of spots) {
          let off = 0
          for (let i = 0; i < line - 1; i++) off += lines[i].length + 1
          starts.push(off + col - 1)
        }
        return transform(c, file, starts, { onlyExtra: true })
      }
      const code = fs.readFileSync(file, 'utf8')
      const result = writeFresh(file, { code, result: run(code) }, run)
      if (result.changed) {
        any = true
        dynamicFixed += spots.length
        const rel = path.relative(ROOT, file).replace(/\\/g, '/')
        const entry = report.find((r) => r.rel === rel)
        if (entry) entry.notes.push(`${spots.length} ícone(s) dinâmico(s) convertido(s) a partir do TypeScript`)
        else report.push({ rel, changed: true, notes: [`${spots.length} ícone(s) dinâmico(s) convertido(s) a partir do TypeScript`], errors: [], stats: {} })
      }
    }
    if (!any) break
  }
}

for (const r of report) {
  const s = r.stats ?? {}
  const parts = [s.jsx && `${s.jsx} JSX`, s.values && `${s.values} valores`, s.dynamic && `${s.dynamic} dinâmicos`, s.types && `${s.types} tipos`, s.strings && `${s.strings} textos`].filter(Boolean)
  const mark = r.errors.length ? '✗' : r.changed ? '✓' : '·'
  console.log(`${mark} ${r.rel}${parts.length ? `  (${parts.join(', ')})` : ''}`)
  for (const e of r.errors) console.log(`    erro: ${e}`)
  for (const n of r.notes) console.log(`    nota: ${n}`)
}
console.log(`\n${changedFiles} arquivo(s) ${dry ? 'seriam alterados' : 'alterados'}, ${failed} com erro${dynamicFixed ? `, ${dynamicFixed} ícone(s) dinâmico(s) corrigidos pelo TypeScript` : ''}.`)
if (!dry && changedFiles) console.log('Depois: bun run typecheck && bun run build. Quando nada mais importar lucide-react: bun remove lucide-react.')
process.exitCode = failed ? 1 : 0

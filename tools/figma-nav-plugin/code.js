// EPE Navigation Wiring — reads and writes PROTOTYPE REACTIONS ONLY.
// It never changes fills, text, fonts, sizes, positions, names or layers.
figma.showUI(__html__, { width: 520, height: 600 });

const INTERACTIVE = /(btn|button|cta|tab|nav|back|arrow|icon|card|link|item|menu|bell|close|continue|next|start|submit|login|log in|sign|join|retry|review|chip|tile|row|option|hotspot|mission|quiz|lesson|month|week|day)/i;
const SCREEN_TYPES = ['FRAME', 'COMPONENT', 'COMPONENT_SET'];

function screensOf(page) {
  const out = [];
  for (const n of page.children) {
    if (SCREEN_TYPES.includes(n.type)) out.push(n);
    else if (n.type === 'SECTION') for (const c of n.children) if (SCREEN_TYPES.includes(c.type)) out.push(c);
  }
  return out;
}
function box(n, f) {
  const a = n.absoluteBoundingBox, b = f.absoluteBoundingBox;
  if (!a || !b) return null;
  return [Math.round(a.x - b.x), Math.round(a.y - b.y), Math.round(a.width), Math.round(a.height)];
}
function textOf(n, max = 80) {
  if (n.type === 'TEXT') return n.characters.trim().slice(0, max);
  if (!('findAll' in n)) return '';
  return n.findAll(c => c.type === 'TEXT').map(c => c.characters.trim()).filter(Boolean).join(' | ').slice(0, max);
}
function reactionsOf(n) {
  return (n.reactions || []).map(r => ({
    trigger: r.trigger ? r.trigger.type : null,
    actions: (r.actions || (r.action ? [r.action] : [])).map(a => ({
      type: a.type, dest: a.destinationId || null, nav: a.navigation || null,
      url: a.url || null, transition: a.transition ? a.transition.type : null
    }))
  }));
}
function hasInstanceAncestor(n, screen) {
  let p = n.parent;
  while (p && p !== screen) { if (p.type === 'INSTANCE') return true; p = p.parent; }
  return false;
}

async function audit() {
  await figma.loadAllPagesAsync();
  const result = { file: figma.root.name, pages: [] };
  let screenCount = 0, elementCount = 0;
  for (const page of figma.root.children) {
    const p = { id: page.id, name: page.name, flowStartingPoints: page.flowStartingPoints || [], screens: [] };
    for (const s of screensOf(page)) {
      screenCount++;
      const area = s.width * s.height;
      const els = s.findAll(n => {
        if (n.reactions && n.reactions.length) return true;
        if (hasInstanceAncestor(n, s)) return false;
        if (n.type === 'TEXT') return false;
        if (!('width' in n) || n.width * n.height > area * 0.7) return false;
        if (INTERACTIVE.test(n.name)) return true;
        if (['FRAME', 'GROUP', 'INSTANCE', 'COMPONENT'].includes(n.type)) {
          const t = textOf(n, 61);
          return t.length > 0 && t.length <= 60;
        }
        return false;
      }).slice(0, 400);
      const elements = els.map(n => ({ id: n.id, name: n.name, type: n.type, box: box(n, s), text: textOf(n), reactions: reactionsOf(n) }));
      elementCount += elements.length;
      p.screens.push({ id: s.id, name: s.name, w: Math.round(s.width), h: Math.round(s.height), reactions: reactionsOf(s), elements });
    }
    result.pages.push(p);
  }
  figma.ui.postMessage({ type: 'audit', json: JSON.stringify(result), summary: `${result.pages.length} pages, ${screenCount} screens, ${elementCount} candidate elements` });
}

function clickReaction(to, tr) {
  const action = to === 'BACK'
    ? { type: 'BACK' }
    : { type: 'NODE', destinationId: to, navigation: 'NAVIGATE', preserveScrollPosition: false,
        transition: tr.type === 'INSTANT' ? null : { type: tr.type || 'DISSOLVE', easing: { type: 'EASE_OUT' }, duration: tr.duration || 0.2 } };
  return { trigger: { type: 'ON_CLICK' }, actions: [action] };
}

async function apply(planText, dryRun) {
  const log = [];
  let plan;
  try { plan = JSON.parse(planText); } catch (e) { figma.ui.postMessage({ type: 'log', text: 'Plan is not valid JSON: ' + e.message }); return; }
  await figma.loadAllPagesAsync();
  const tr = plan.transition || { type: 'DISSOLVE', duration: 0.2 };
  let added = 0, replaced = 0, removed = 0, skipped = 0;

  for (const link of plan.links || []) {
    const node = await figma.getNodeByIdAsync(link.node);
    if (!node || !('reactions' in node)) { log.push(`SKIP ${link.node}: node not found`); skipped++; continue; }
    if (link.to && link.to !== 'BACK') {
      const dest = await figma.getNodeByIdAsync(link.to);
      if (!dest || !SCREEN_TYPES.includes(dest.type)) { log.push(`SKIP ${node.name}: destination ${link.to} is not a screen`); skipped++; continue; }
      let s = node; while (s.parent && !['PAGE', 'SECTION'].includes(s.parent.type)) s = s.parent;
      if (s.id === dest.id) { log.push(`SKIP ${node.name}: would navigate to its own screen`); skipped++; continue; }
    }
    const others = (node.reactions || []).filter(r => !(r.trigger && r.trigger.type === 'ON_CLICK'));
    const hadClick = others.length !== (node.reactions || []).length;
    const next = link.to ? [...others, clickReaction(link.to, tr)] : others;
    const label = link.to ? (link.to === 'BACK' ? 'BACK' : link.to) : '(removed)';
    log.push(`${dryRun ? 'WOULD ' : ''}${link.to ? (hadClick ? 'REPLACE' : 'ADD') : 'REMOVE'} ${node.name} -> ${label}${link.note ? '  // ' + link.note : ''}`);
    if (!link.to) removed++; else if (hadClick) replaced++; else added++;
    if (!dryRun) {
      if (node.setReactionsAsync) await node.setReactionsAsync(next); else node.reactions = next;
    }
  }

  if (plan.start) {
    const startNode = await figma.getNodeByIdAsync(plan.start.frameId);
    if (startNode) {
      let page = startNode; while (page && page.type !== 'PAGE') page = page.parent;
      const keep = (page.flowStartingPoints || []).filter(f => f.nodeId !== startNode.id);
      log.push(`${dryRun ? 'WOULD ' : ''}SET starting point "${plan.start.name || 'Student App'}" = ${startNode.name}`);
      if (!dryRun) page.flowStartingPoints = [{ nodeId: startNode.id, name: plan.start.name || 'Student App' }, ...keep];
    } else log.push('SKIP start: frame not found');
  }
  log.unshift(`${dryRun ? 'DRY RUN — nothing changed. ' : 'APPLIED. '}added ${added}, replaced ${replaced}, removed ${removed}, skipped ${skipped}`);
  figma.ui.postMessage({ type: 'log', text: log.join('\n') });
  if (!dryRun) figma.notify('Navigation applied. Ctrl/Cmd+Z undoes it.');
}

figma.ui.onmessage = msg => {
  if (msg.type === 'audit') audit();
  if (msg.type === 'apply') apply(msg.plan, msg.dryRun);
};

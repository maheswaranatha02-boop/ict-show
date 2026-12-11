const treeHost = document.getElementById('tree');
const treeDetail = document.getElementById('tree-detail');
const treeSource = window.SMART_AIR_DATA?.TREE;
const svgNS = 'http://www.w3.org/2000/svg';

function cssNumber(name, fallback) {
  const value = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  return Number.isFinite(value) ? value : fallback;
}

function svgElement(name, attributes = {}) {
  const element = document.createElementNS(svgNS, name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, String(value)));
  return element;
}

function wrapLabel(label, maxLength) {
  const words = label.split(/\s+/);
  const lines = [];
  let current = '';

  words.forEach((word) => {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxLength && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  });

  if (current) lines.push(current);
  return lines.slice(0, 2);
}

function showTreeState(kind, message) {
  if (!treeHost) return;
  const state = document.createElement('div');
  state.className = `tree-state tree-state--${kind}`;
  state.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  state.textContent = message;
  treeHost.replaceChildren(state);
}

function renderTree(tree) {
  if (!treeHost || !tree) return;

  const nodeW = cssNumber('--node-width', 180);
  const nodeH = cssNumber('--node-height', 56);
  const pad = cssNumber('--space-6', 24);
  const gap = cssNumber('--space-2', 8);
  const columnGap = cssNumber('--space-16', 64);
  const stages = tree.children || [];

  if (stages.length === 0) {
    showTreeState('empty', 'Belum ada cabang diagram. Tambahkan TREE di js/data.js.');
    return;
  }

  const nodeById = new Map();
  const parentById = new Map();
  const positions = new Map();
  const nodeEls = new Map();
  const linkEls = new Map();
  const toggleEls = new Map();
  const expanded = new Set([tree.id, ...stages.map((stage) => stage.id)]);
  let selectedId = stages[0].id;

  const indexNode = (node, parentId = null) => {
    nodeById.set(node.id, node);
    if (parentId) parentById.set(node.id, parentId);
    (node.children || []).forEach((child) => indexNode(child, node.id));
  };
  indexNode(tree);

  const stageX = pad;
  const childX = stageX + nodeW + columnGap;
  let yCursor = pad;

  stages.forEach((stage) => {
    const stageY = yCursor;
    positions.set(stage.id, { x: stageX, y: stageY });
    let bottom = stageY + nodeH;

    (stage.children || []).forEach((child, childIndex) => {
      const childY = stageY + childIndex * (nodeH + gap);
      positions.set(child.id, { x: childX, y: childY });
      bottom = Math.max(bottom, childY + nodeH);
    });

    yCursor = bottom + pad;
  });

  const lastBottom = yCursor - pad;
  const firstStageY = positions.get(stages[0].id).y;
  const rootY = (firstStageY + lastBottom - nodeH) / 2;
  positions.set(tree.id, { x: pad, y: rootY });

  const viewWidth = childX + nodeW + pad;
  const viewHeight = Math.max(yCursor, rootY + nodeH + pad);
  const svg = svgElement('svg', {
    class: 'tree',
    viewBox: `0 0 ${viewWidth} ${viewHeight}`,
    role: 'tree',
    'aria-label': 'Diagram teknis Smart Air Monitoring System',
    'aria-multiselectable': 'false'
  });

  const linkLayer = svgElement('g', { class: 'tree__links' });
  const nodeLayer = svgElement('g', { class: 'tree__nodes' });
  svg.append(linkLayer, nodeLayer);

  const addLink = (parent, child) => {
    const from = positions.get(parent.id);
    const to = positions.get(child.id);
    if (!from || !to) return;

    const x1 = from.x + nodeW;
    const y1 = from.y + nodeH / 2;
    const x2 = to.x;
    const y2 = to.y + nodeH / 2;
    const middle = x1 + (x2 - x1) / 2;
    const path = svgElement('path', {
      class: 'link',
      d: `M${x1} ${y1} H${middle} V${y2} H${x2}`,
      'data-link-id': `${parent.id}|${child.id}`,
      'aria-hidden': 'true'
    });

    linkLayer.append(path);
    linkEls.set(`${parent.id}|${child.id}`, path);
  };

  const updateToggleIcon = (id, isExpanded) => {
    const path = toggleEls.get(id);
    const position = positions.get(id);
    if (!path || !position) return;

    const x = position.x + nodeW - cssNumber('--space-4', 16);
    const y = position.y + nodeH / 2;
    path.setAttribute('d', isExpanded
      ? `M${x - 5} ${y} H${x + 5}`
      : `M${x - 5} ${y} H${x + 5} M${x} ${y - 5} V${y + 5}`);
  };

  const createNode = (node, level) => {
    const position = positions.get(node.id);
    if (!position) return;

    const kind = level === 0 ? 'root' : level === 1 ? 'stage' : 'leaf';
    const hasChildren = Array.isArray(node.children) && node.children.length > 0;
    const group = svgElement('g', {
      class: `node node--${kind}`,
      role: 'treeitem',
      tabindex: level === 0 ? '0' : '-1',
      'aria-level': level + 1,
      'aria-selected': 'false',
      'aria-label': node.num ? `${node.label}, tahap ${node.num}` : node.label,
      'data-node-id': node.id
    });

    if (hasChildren) group.setAttribute('aria-expanded', String(expanded.has(node.id)));

    const box = svgElement('rect', {
      class: 'node__box',
      x: position.x,
      y: position.y,
      width: nodeW,
      height: nodeH,
      rx: cssNumber('--radius-sm', 6)
    });
    group.append(box);

    if (node.num) {
      const number = svgElement('text', {
        class: 'node__num',
        x: position.x + cssNumber('--space-3', 12),
        y: position.y + cssNumber('--space-5', 20)
      });
      number.textContent = node.num;
      group.append(number);
    }

    const label = svgElement('text', {
      class: 'node__label',
      x: position.x + cssNumber('--space-3', 12),
      y: position.y + (node.num ? cssNumber('--space-8', 32) : cssNumber('--space-5', 20))
    });

    wrapLabel(node.label, 22).forEach((line, index) => {
      const span = svgElement('tspan', {
        x: position.x + cssNumber('--space-3', 12),
        dy: index === 0 ? 0 : cssNumber('--space-4', 16)
      });
      span.textContent = line;
      label.append(span);
    });
    group.append(label);

    if (hasChildren) {
      const toggle = svgElement('path', { class: 'node__toggle', d: '' });
      group.append(toggle);
      toggleEls.set(node.id, toggle);
      updateToggleIcon(node.id, expanded.has(node.id));
    }

    group.addEventListener('click', () => {
      selectNode(node.id);
      if (hasChildren) toggleNode(node.id);
    });

    group.addEventListener('keydown', (event) => handleKey(event, node, hasChildren));

    nodeLayer.append(group);
    nodeEls.set(node.id, group);
  };

  createNode(tree, 0);
  stages.forEach((stage) => {
    addLink(tree, stage);
    createNode(stage, 1);
    (stage.children || []).forEach((child) => {
      addLink(stage, child);
      createNode(child, 2);
    });
  });

  const applyVisibility = () => {
    stages.forEach((stage) => {
      const isExpanded = expanded.has(stage.id);
      (stage.children || []).forEach((child) => {
        const childNode = nodeEls.get(child.id);
        if (childNode) childNode.hidden = !isExpanded;

        const childLink = linkEls.get(`${stage.id}|${child.id}`);
        if (childLink) childLink.hidden = !isExpanded;
      });
    });
  };

  const visibleNodes = () => Array.from(nodeLayer.querySelectorAll('.node'))
    .filter((element) => !element.hidden);

  const selectNode = (id) => {
    const node = nodeById.get(id);
    if (!node) return;

    selectedId = id;
    nodeEls.forEach((element, key) => {
      const isSelected = key === id;
      element.classList.toggle('is-selected', isSelected);
      element.setAttribute('aria-selected', String(isSelected));
    });

    const ancestors = new Set();
    let current = id;
    while (current) {
      ancestors.add(current);
      current = parentById.get(current);
    }

    const relatedNodes = new Set(ancestors);
    const addDescendants = (currentNode) => {
      (currentNode.children || []).forEach((child) => {
        relatedNodes.add(child.id);
        addDescendants(child);
      });
    };
    addDescendants(node);

    linkEls.forEach((element, key) => {
      const [from, to] = key.split('|');
      const isPath = relatedNodes.has(from) && relatedNodes.has(to);
      element.classList.toggle('is-path', isPath);
      element.classList.toggle('is-dim', !isPath);
    });

    nodeEls.forEach((element, key) => {
      const isPath = relatedNodes.has(key);
      element.classList.toggle('is-path', isPath);
      element.classList.toggle('is-dim', !isPath);
    });

    updateDetail(node);
  };

  const toggleNode = (id, force) => {
    const node = nodeById.get(id);
    if (!node?.children?.length) return;

    const next = typeof force === 'boolean' ? force : !expanded.has(id);
    if (next) expanded.add(id);
    else expanded.delete(id);

    const element = nodeEls.get(id);
    element?.setAttribute('aria-expanded', String(next));
    updateToggleIcon(id, next);
    applyVisibility();
  };

  const focusNode = (id) => {
    const element = nodeEls.get(id);
    if (!element || element.hidden) return;
    nodeEls.forEach((node) => node.setAttribute('tabindex', '-1'));
    element.setAttribute('tabindex', '0');
    element.focus();
  };

  const handleKey = (event, node, hasChildren) => {
    const visible = visibleNodes();
    const currentIndex = visible.findIndex((element) => element.dataset.nodeId === node.id);
    const parentId = parentById.get(node.id);
    let target = null;

    switch (event.key) {
      case 'ArrowDown':
        target = visible[Math.min(currentIndex + 1, visible.length - 1)]?.dataset.nodeId;
        break;
      case 'ArrowUp':
        target = visible[Math.max(currentIndex - 1, 0)]?.dataset.nodeId;
        break;
      case 'ArrowRight':
        if (hasChildren && !expanded.has(node.id)) toggleNode(node.id, true);
        else target = (node.children || []).find((child) => !nodeEls.get(child.id)?.hidden)?.id;
        break;
      case 'ArrowLeft':
        if (hasChildren && expanded.has(node.id)) toggleNode(node.id, false);
        else target = parentId;
        break;
      case 'Home':
        target = visible[0]?.dataset.nodeId;
        break;
      case 'End':
        target = visible[visible.length - 1]?.dataset.nodeId;
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        selectNode(node.id);
        if (hasChildren) toggleNode(node.id);
        return;
      default:
        return;
    }

    if (target) {
      event.preventDefault();
      focusNode(target);
    }
  };

  const updateDetail = (node) => {
    if (!treeDetail) return;

    const kicker = document.createElement('span');
    kicker.className = 'detail-panel__kicker';
    kicker.textContent = node.num ? `Tahap ${node.num}` : 'Ringkasan sistem';

    const heading = document.createElement('h3');
    heading.textContent = node.label;

    const description = document.createElement('p');
    description.textContent = node.detail || '';

    treeDetail.replaceChildren(kicker, heading, description);

    if (Array.isArray(node.facts) && node.facts.length) {
      const facts = document.createElement('dl');
      facts.className = 'detail-facts';
      node.facts.forEach(([term, value]) => {
        const item = document.createElement('div');
        item.className = 'detail-fact';
        const dt = document.createElement('dt');
        dt.textContent = term;
        const dd = document.createElement('dd');
        dd.textContent = value;
        item.append(dt, dd);
        facts.append(item);
      });
      treeDetail.append(facts);
    }

    if (Array.isArray(node.children) && node.children.length) {
      const subhead = document.createElement('h4');
      subhead.className = 'detail-panel__subhead';
      subhead.textContent = 'Bagian dari tahap ini';

      const list = document.createElement('ul');
      list.className = 'detail-values';
      node.children.forEach((child) => {
        const item = document.createElement('li');
        item.className = 'detail-value';
        const label = document.createElement('span');
        label.className = 'detail-value__label';
        label.textContent = child.label;
        item.append(label);
        list.append(item);
      });

      treeDetail.append(subhead, list);
    }
  };

  applyVisibility();
  selectNode(selectedId);
  treeHost.replaceChildren(svg);

  document.querySelectorAll('[data-tree-action="expand"]').forEach((button) => {
    button.addEventListener('click', () => stages.forEach((stage) => toggleNode(stage.id, true)));
  });

  document.querySelectorAll('[data-tree-action="collapse"]').forEach((button) => {
    button.addEventListener('click', () => stages.forEach((stage) => toggleNode(stage.id, false)));
  });

  window.SMART_AIR_TREE = {
    select: selectNode,
    toggle: toggleNode,
    expand: (id) => toggleNode(id, true),
    collapse: (id) => toggleNode(id, false),
    getNodes: () => Array.from(nodeById.keys())
  };
}

if (treeHost) {
  showTreeState('loading', 'Menyiapkan diagram...');
  if (!treeSource) {
    showTreeState('error', 'Data diagram tidak tersedia. Periksa js/data.js.');
  } else {
    requestAnimationFrame(() => {
      try {
        renderTree(treeSource);
      } catch (error) {
        showTreeState('error', 'Diagram gagal dibuat. Periksa struktur TREE di js/data.js.');
        console.error(error);
      }
    });
  }
}

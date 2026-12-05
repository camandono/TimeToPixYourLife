/* ================= VIRTUAL DOM (Lightweight) ================= */
/* v3.313+: Leichter Virtual DOM für effizientes UI-Rendering ohne Framework.
   Ersetzt string-basierte innerHTML durch VNode-Bäume mit Diffing/Patching. */

// VNode Types
const VNODE_ELEMENT = 1;
const VNODE_TEXT = 2;
const VNODE_FRAGMENT = 3;

/**
 * Erstellt ein Virtual Node (Element)
 * @param {string} tag - HTML Tag Name
 * @param {Object} props - Properties/Attributes/Events
 * @param {Array|string|VNode} children - Kinder
 * @returns {Object} VNode
 */
function h(tag, props = {}, children = []) {
  const normalizedChildren = Array.isArray(children) ? children : [children];
  return {
    type: VNODE_ELEMENT,
    tag: tag.toLowerCase(),
    props: props || {},
    children: normalizedChildren.map(c =>
      typeof c === 'string' || typeof c === 'number' ? { type: VNODE_TEXT, text: String(c) } : c
    ),
    key: props?.key || null,
    ref: props?.ref || null,
    el: null // Referenz auf echtes DOM-Element nach Mount
  };
}

/**
 * Erstellt ein Text-VNode
 * @param {string} text
 * @returns {Object} Text VNode
 */
function hText(text) {
  return { type: VNODE_TEXT, text: String(text), el: null };
}

/**
 * Erstellt ein Fragment-VNode (für mehrere Geschwister ohne Wrapper)
 * @param {Array} children
 * @returns {Object} Fragment VNode
 */
function hFragment(children) {
  return {
    type: VNODE_FRAGMENT,
    children: children.map(c =>
      typeof c === 'string' || typeof c === 'number' ? hText(c) : c
    ),
    el: null
  };
}

/**
 * Mountet einen VNode in das DOM
 * @param {Object} vnode - Virtual Node
 * @param {Element} parent - Eltern-Element
 * @param {Node} [anchor] - Anker für Einfügeposition (optional)
 * @returns {Node} Das erstellte DOM-Element
 */
function mount(vnode, parent, anchor = null) {
  if (!vnode) return null;

  if (vnode.type === VNODE_TEXT) {
    const node = document.createTextNode(vnode.text);
    vnode.el = node;
    parent.insertBefore(node, anchor);
    return node;
  }

  if (vnode.type === VNODE_FRAGMENT) {
    vnode.children.forEach(child => mount(child, parent, anchor));
    return null;
  }

  // Element
  const el = document.createElement(vnode.tag);
  vnode.el = el;

  // Props setzen (Attributes, Events, Styles, etc.)
  applyProps(el, vnode.props, null);

  // Kinder mounten
  vnode.children.forEach(child => mount(child, el));

  parent.insertBefore(el, anchor);
  return el;
}

/**
 * Wendet Props auf ein DOM-Element an
 * @param {Element} el
 * @param {Object} newProps
 * @param {Object} oldProps
 */
function applyProps(el, newProps, oldProps = {}) {
  const props = newProps || {};
  const old = oldProps || {};

  // Alle alten Props entfernen, die nicht mehr in newProps sind
  for (const key in old) {
    if (!(key in props)) {
      removeProp(el, key, old[key]);
    }
  }

  // Neue/geänderte Props setzen
  for (const key in props) {
    if (props[key] !== old[key]) {
      setProp(el, key, props[key]);
    }
  }
}

/**
 * Setzt eine einzelne Prop
 */
function setProp(el, key, value) {
  if (key === 'children' || key === 'key' || key === 'ref') return;

  // Event-Handler: onClick, onInput, etc.
  if (key.startsWith('on') && typeof value === 'function') {
    const eventName = key.slice(2).toLowerCase();
    // Alten Handler entfernen falls vorhanden
    if (el._vdomHandlers && el._vdomHandlers[eventName]) {
      el.removeEventListener(eventName, el._vdomHandlers[eventName]);
    }
    if (!el._vdomHandlers) el._vdomHandlers = {};
    el._vdomHandlers[eventName] = value;
    el.addEventListener(eventName, value);
    return;
  }

  // Style-Objekt
  if (key === 'style' && typeof value === 'object') {
    Object.assign(el.style, value);
    return;
  }

  // Boolean-Attribute (disabled, checked, selected, etc.)
  if (typeof value === 'boolean') {
    if (value) el.setAttribute(key, '');
    else el.removeAttribute(key);
    // Auch Property setzen für Form-Elemente
    if (key in el) el[key] = value;
    return;
  }

  // Null/Undefined -> Attribut entfernen
  if (value == null) {
    el.removeAttribute(key);
    return;
  }

  // Standard-Attribute
  el.setAttribute(key, value);
}

/**
 * Entfernt eine Prop
 */
function removeProp(el, key, value) {
  if (key.startsWith('on') && typeof value === 'function') {
    const eventName = key.slice(2).toLowerCase();
    if (el._vdomHandlers && el._vdomHandlers[eventName]) {
      el.removeEventListener(eventName, el._vdomHandlers[eventName]);
      delete el._vdomHandlers[eventName];
    }
    return;
  }

  if (key === 'style') {
    el.style.cssText = '';
    return;
  }

  el.removeAttribute(key);
}

/**
 * Diffed zwei VNode-Bäume und patcht das DOM
 * @param {Object} oldVNode - Alter VNode
 * @param {Object} newVNode - Neuer VNode
 * @param {Element} parent - Eltern-DOM-Element
 * @param {Node} anchor - Anker-Node
 */
function patch(oldVNode, newVNode, parent, anchor = null) {
  // Typ geändert -> komplett ersetzen
  if (!oldVNode || !newVNode || oldVNode.type !== newVNode.type || (oldVNode.type === VNODE_ELEMENT && oldVNode.tag !== newVNode.tag)) {
    if (oldVNode && oldVNode.el) {
      unmount(oldVNode);
    }
    mount(newVNode, parent, anchor);
    return;
  }

  // Text-Node
  if (oldVNode.type === VNODE_TEXT) {
    if (oldVNode.text !== newVNode.text) {
      oldVNode.el.textContent = newVNode.text;
      newVNode.el = oldVNode.el;
    } else {
      newVNode.el = oldVNode.el;
    }
    return;
  }

  // Fragment
  if (oldVNode.type === VNODE_FRAGMENT) {
    patchChildren(oldVNode.children, newVNode.children, parent, anchor);
    newVNode.el = oldVNode.el;
    return;
  }

  // Element: Props updaten
  const el = oldVNode.el;
  newVNode.el = el;
  applyProps(el, newVNode.props, oldVNode.props);

  // Kinder diffen
  patchChildren(oldVNode.children, newVNode.children, el);
}

/**
 * Diffed Kinder-Arrays (Keyed Diffing Algorithm)
 */
function patchChildren(oldChildren, newChildren, parent, anchor = null) {
  // Vereinfachtes Keyed Diffing
  let oldStart = 0, newStart = 0;
  let oldEnd = oldChildren.length - 1;
  let newEnd = newChildren.length - 1;

  // 1. Gemeinsame Präfixe matchen
  while (oldStart <= oldEnd && newStart <= newEnd && sameVNode(oldChildren[oldStart], newChildren[newStart])) {
    patch(oldChildren[oldStart], newChildren[newStart], parent);
    oldStart++; newStart++;
  }

  // 2. Gemeinsame Suffixe matchen
  while (oldStart <= oldEnd && newStart <= newEnd && sameVNode(oldChildren[oldEnd], newChildren[newEnd])) {
    patch(oldChildren[oldEnd], newChildren[newEnd], parent);
    oldEnd--; newEnd--;
  }

  // 3. Wenn alt leer -> alle neuen mounten
  if (oldStart > oldEnd) {
    while (newStart <= newEnd) {
      mount(newChildren[newStart], parent, anchor);
      newStart++;
    }
    return;
  }

  // 4. Wenn neu leer -> alle alten entfernen
  if (newStart > newEnd) {
    while (oldStart <= oldEnd) {
      unmount(oldChildren[oldStart]);
      oldStart++;
    }
    return;
  }

  // 5. Keyed Diffing für den mittleren Teil
  const keyedOld = new Map();
  for (let i = oldStart; i <= oldEnd; i++) {
    const key = oldChildren[i].key || `__index_${i}`;
    keyedOld.set(key, { vnode: oldChildren[i], index: i });
  }

  let lastPlacedIndex = 0;
  for (let i = newStart; i <= newEnd; i++) {
    const newChild = newChildren[i];
    const key = newChild.key || `__index_${i - newStart + oldStart}`;
    const match = keyedOld.get(key);

    if (match) {
      // Gefunden -> patchen
      patch(match.vnode, newChild, parent);
      keyedOld.delete(key);
      if (match.index < lastPlacedIndex) {
        // Move nötig: vor den letzten platzierten Knoten einfügen
        const refNode = newChildren[i - 1]?.el?.nextSibling || anchor;
        if (newChild.el && newChild.el.parentNode === parent) {
          parent.insertBefore(newChild.el, refNode);
        }
      } else {
        lastPlacedIndex = match.index;
      }
    } else {
      // Neu -> mounten
      const refNode = newChildren[i - 1]?.el?.nextSibling || anchor;
      mount(newChild, parent, refNode);
    }
  }

  // 6. Übriggebliebene alte Knoten entfernen
  keyedOld.forEach(({ vnode }) => unmount(vnode));
}

/**
 * Prüft ob zwei VNodes vom gleichen Typ sind (für Diffing)
 */
function sameVNode(a, b) {
  return a && b && a.type === b.type && a.tag === b.tag && a.key === b.key;
}

/**
 * Entfernt einen VNode und seine Kinder aus dem DOM
 */
function unmount(vnode) {
  if (!vnode) return;

  if (vnode.type === VNODE_TEXT || vnode.type === VNODE_ELEMENT) {
    if (vnode.el && vnode.el.parentNode) {
      // Event-Handler cleanup
      if (vnode.el._vdomHandlers) {
        Object.entries(vnode.el._vdomHandlers).forEach(([event, handler]) => {
          vnode.el.removeEventListener(event, handler);
        });
        vnode.el._vdomHandlers = null;
      }
      vnode.el.parentNode.removeChild(vnode.el);
    }
  }

  if (vnode.children) {
    vnode.children.forEach(unmount);
  }
}

/**
 * Erstellt einen VNode aus einem HTML-String (für Migration/Interop)
 * Nicht für Produktion gedacht - nur für schrittweise Migration
 */
function vnodeFromHTML(html) {
  const template = document.createElement('template');
  template.innerHTML = html;
  return vnodeFromNode(template.content);
}

function vnodeFromNode(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    return hText(node.textContent);
  }
  if (node.nodeType === Node.DOCUMENT_FRAGMENT_NODE) {
    const children = [];
    node.childNodes.forEach(c => children.push(vnodeFromNode(c)));
    return hFragment(children);
  }
  if (node.nodeType === Node.ELEMENT_NODE) {
    const props = {};
    Array.from(node.attributes).forEach(attr => {
      props[attr.name] = attr.value;
    });
    const children = [];
    node.childNodes.forEach(c => children.push(vnodeFromNode(c)));
    return h(node.tagName.toLowerCase(), props, children);
  }
  return hText('');
}

/**
 * Rendert einen VNode-Baum in einen Container (Full Replace mit Diffing)
 * @param {Object} vnode - Root VNode
 * @param {Element} container - Container Element
 * @param {Object} [oldVNode] - Alter VNode für Diffing (optional)
 * @returns {Object} Neuer Root VNode
 */
function vdomRender(vnode, container, oldVNode = null) {
  if (oldVNode) {
    patch(oldVNode, vnode, container);
  } else {
    // First render - clear and mount
    container.innerHTML = '';
    mount(vnode, container);
  }
  return vnode;
}

/**
 * Helper: Erstellt VNode mit Klasse und Style
 */
function hc(tag, className, props = {}, children = []) {
  return h(tag, { ...props, class: className }, children);
}

/**
 * Helper: Button VNode
 */
function hBtn(className, children, onClick, props = {}) {
  return h('button', { class: className, onclick: onClick, ...props }, children);
}

/**
 * Helper: Input VNode
 */
function hInput(type, props = {}) {
  return h('input', { type, ...props }, []);
}

/**
 * Helper: Select VNode
 */
function hSelect(options, props = {}) {
  return h('select', props, options.map(opt =>
    h('option', { value: opt.value, selected: opt.selected }, opt.label)
  ));
}

/**
 * Helper: Icon VNode (nutzt ic() aus 40-ui-helpers.js)
 */
function hIc(spr, cols, size, count, className) {
  // ic() gibt HTML-String zurück - wir nutzen es als innerHTML via dangerouslySetInnerHTML Pattern
  return h('span', { class: className || 'ic', dangerouslySetInnerHTML: { __html: ic(spr, cols, size, count) } }, []);
}

/**
 * Helper: Text mit Escaping
 */
function hTextEsc(text) {
  return hText(esc(text));
}

// Export für globale Nutzung (Prefix vdom_ um Kollisionen zu vermeiden)
window.vdom_h = h;
window.vdom_hText = hText;
window.vdom_hFragment = hFragment;
window.vdom_mount = mount;
window.vdom_patch = patch;
window.vdom_render = vdomRender;
window.vdom_unmount = unmount;
window.vdom_hc = hc;
window.vdom_hBtn = hBtn;
window.vdom_hInput = hInput;
window.vdom_hSelect = hSelect;
window.vdom_hIc = hIc;
window.vdom_hTextEsc = hTextEsc;
window.vdom_vnodeFromHTML = vnodeFromHTML;
window.VNODE_ELEMENT = VNODE_ELEMENT;
window.VNODE_TEXT = VNODE_TEXT;
window.VNODE_FRAGMENT = VNODE_FRAGMENT;
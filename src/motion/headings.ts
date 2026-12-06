interface RenderedLine {
  text: string;
  range: Range;
  top: number;
  left: number;
  right: number;
}

export function hasSettledHeadingFonts(heading: HTMLElement): boolean {
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const verified = new Set<string>();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim() || !node.parentElement) continue;
    const style = getComputedStyle(node.parentElement);
    const family = style.fontFamily.split(',')[0];
    const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${family}`;
    if (!verified.has(font) && !document.fonts.check(font, node.textContent)) return false;
    verified.add(font);
  }
  return true;
}

export function splitHeading(heading: HTMLElement): { lines: HTMLElement[]; revert: () => void } | undefined {
  if (heading.querySelector('a, button, [id], [tabindex]') || !hasSettledHeadingFonts(heading)) return;

  const height = heading.getBoundingClientRect().height;
  const lineHeight = parseFloat(getComputedStyle(heading).lineHeight);
  const rendered = readLines(heading, lineHeight);
  if (!rendered.length) return;

  const label = heading.getAttribute('aria-label');
  const original = Array.from(heading.childNodes);
  const lines: HTMLElement[] = [];
  const masks = rendered.map(({ range }) => {
    const mask = document.createElement('span');
    const line = document.createElement('span');
    mask.className = 'motion-heading-line-mask';
    mask.setAttribute('aria-hidden', 'true');
    line.className = 'motion-heading-line';
    line.append(cloneLine(range, heading));
    mask.append(line);
    lines.push(line);
    return mask;
  });

  function revert(): void {
    heading.replaceChildren(...original);
    if (label === null) heading.removeAttribute('aria-label');
    else heading.setAttribute('aria-label', label);
  }

  try {
    const accessibleText = heading.innerText.trim().replace(/\s+/g, ' ');
    if (label === null) heading.setAttribute('aria-label', accessibleText);
    heading.replaceChildren(...masks);

    const moved = Math.abs(heading.getBoundingClientRect().height - height) > 1;
    const changedLines = lines.some((line, index) => {
      const [actual, extra] = readLines(line, lineHeight);
      const expected = rendered[index];
      return !actual || extra || actual.text !== expected.text
        || Math.abs(actual.top - expected.top) > 1
        || Math.abs(actual.left - expected.left) > 1
        || Math.abs(actual.right - expected.right) > 1;
    });
    if (moved || changedLines) {
      revert();
      return;
    }
  } catch {
    revert();
    return;
  }

  return { lines, revert };
}

function readLines(element: HTMLElement, lineHeight: number): RenderedLine[] {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const wordRange = document.createRange();
  const lines: RenderedLine[] = [];
  let line: RenderedLine | undefined;

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    for (const word of (node.textContent ?? '').matchAll(/\S+/g)) {
      wordRange.setStart(node, word.index);
      wordRange.setEnd(node, word.index + word[0].length);
      const rects = Array.from(wordRange.getClientRects()).filter(({ width }) => width > 0);
      if (!rects.length) continue;
      if (rects.length > 1) return [];

      const { top, left, right } = rects[0];
      if (!line || Math.abs(line.top - top) > lineHeight / 2) {
        const range = document.createRange();
        range.setStart(node, word.index);
        line = { text: '', range, top, left, right };
        lines.push(line);
      }
      line.range.setEnd(node, word.index + word[0].length);
      line.text = line.range.toString().replace(/\s+/g, ' ');
      line.left = Math.min(line.left, left);
      line.right = Math.max(line.right, right);
    }
  }

  return lines;
}

function cloneLine(range: Range, heading: HTMLElement): DocumentFragment {
  const fragment = range.cloneContents();
  let ancestor = range.commonAncestorContainer;
  if (ancestor.nodeType === Node.TEXT_NODE) ancestor = ancestor.parentNode!;

  // Range clones the selected content but excludes formatting on its common ancestor.
  while (ancestor !== heading) {
    const wrapper = ancestor.cloneNode(false);
    wrapper.appendChild(fragment);
    fragment.append(wrapper);
    ancestor = ancestor.parentNode!;
  }

  fragment.querySelectorAll('br').forEach((element) => element.remove());
  return fragment;
}

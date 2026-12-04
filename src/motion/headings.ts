import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

export function splitHeading(heading: HTMLElement): SplitText {
  return SplitText.create(heading, {
    type: 'lines',
    mask: 'lines',
    tag: 'span',
    aria: 'auto',
    linesClass: 'motion-heading-line',
  });
}

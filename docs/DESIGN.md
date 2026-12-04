# Sri Sai Electricals design direction

## The line from a home to a project

A single brass line makes the site's story visible. It begins at the scale of one home, passes through the everyday actions of connecting, switching and lighting, and opens up into the grid of a larger space. The imagery uses an architect's precision and a printmaker's restraint. Preserve the human scale with readable body text, a direct project action and founder information in the early chapters.

The homepage has three distinct visual weights. Ivory is the reading canvas, sand marks a change of chapter, and charcoal gives the expertise sequence the depth of an engraved plate. Introduce visual variety through asymmetric alignment, scale and a few rules. Let the words and linework carry the identity.

## Shared system

| Role | Value | Use |
| --- | --- | --- |
| Ivory | `#F7F4EB` | Page, prologue and light foreground |
| Sand | `#E9E3D6` | Origins and selected artwork planes |
| Stone | `#D3C9B7` | Decorative grid and keylines, charcoal-surface secondary text |
| Charcoal | `#252823` | Primary text, dark sections, filled action |
| Brass | `#A17C49` | Connection path, tiny joins, rules and artwork |
| Brass text on light | `#70532E` | Accessible warm text if an accent needs to be read |
| Brass on dark | `#C7A46F` | Connection path and warm links on charcoal |
| Secondary ink | `#51574B` | Supporting copy on ivory or sand |

Contrast ratios calculated from the proposed values are 13.58:1 for charcoal on ivory, 11.68:1 on sand, 6.78:1 for secondary ink on ivory, 5.83:1 on sand, 6.44:1 for brass text on ivory, 5.54:1 on sand, and 6.38:1 for light brass on charcoal. Original brass on ivory is 3.48:1. Keep that combination in decorative marks. Use the warm text tone for a light-surface focus outline and ivory or light brass on dark.

- **Typography** · Self-host Cormorant Garamond and Manrope. Set headlines in Cormorant Garamond medium or semibold, at roughly 84–108px in the desktop hero where the column permits, 48–62px on small screens, 48–72px for section headings and 40–52px for compact sections. Keep display leading near 0.95–1 and avoid tightly tracked italics at small sizes. Manrope body at 16–18px and 1.55–1.65 line height, preferably 45–65 characters per line. Use a single italic phrase per composition when it improves cadence. Set metadata at 13–14px and regular navigation at 14–16px. Use serif and sans-serif fallbacks if fonts are pending.
- **Grid** · Use a maximum 1320px content wrapper, about 64–72px inline gutters at 1440px, 32–40px on tablet and 20–24px at 360–390px. Use a nominal 12-column desktop grid with 24px gaps. Switch two-column sections to one column around 760–820px, checking actual text and artwork dimensions. Use generous 96–128px chapter padding on desktop and 54–72px on phones. Let major rules extend to the wrapper, rather than to the text measure.
- **Navigation** · Plain text brand left, primary links and contact on the right, fine baseline rule. Use a brand link home, visible page state, and a compact menu with a no-JS fallback on mobile. Reserve a 44px target for mobile controls and enough room for the full brand name. Keep keyboard focus visible, including on menu links and the global skip link.
- **Actions** · A charcoal filled rectangle with ivory type is the primary action. A quieter, visibly underlined text link can establish a second route. Use the inverse palette on dark. Keep at least 44px interaction height and provide a clear focus outline. A short color or underline transition is sufficient. Action text describes its destination. Current enquiry actions point to Contact, where visitors see the available information.
- **Surface and depth** · Square edges, fine rules, no heavy shadows. Use one or two flat translucent planes behind drawings to suggest light and depth. Keep the page recognizably the same if these planes and motion are disabled.

## Opening storyboard

| Time | Frame | Transition |
| --- | --- | --- |
| 0.00–1.70s | Powering homes. | Rise through the mask by 0.70s, hold through 1.30s, then roll upward. |
| 1.70–3.40s | Trusted by families. | Rise through the same mask by 2.40s, hold through 3.00s, then roll upward. |
| 3.40–4.20s | Sri Sai Electricals. | Reveal the centered wordmark, fine brass rule and Since 1999. |
| 4.20–5.00s | Homepage | Lift the signature and dissolve the ivory overlay as the hero heading and supporting content settle. |

Use the same ivory canvas and display type for both the prologue and hero. Keep Skip intro reachable from the start and clear of the mobile safe area. Escape and skip expose the settled hero immediately. Static HTML delivers the hero before motion. A watchdog and the overlay's CSS timeout restore access after a stalled animation. Reduced motion, direct interior links, refreshes, history and internal navigation expose the settled page.

## Homepage composition

| Chapter | Desktop | 360–390px and compact tablet |
| --- | --- | --- |
| Prologue | Full ivory viewport, centered text, one brass underline, skip at a viewport edge. | Same composition with safe-area inset, smaller type and a generous mask. |
| Identity | Left six to seven columns for the Chennai context, headline, short description and two links. Right five to six for the architectural print. Align its floor line near the action baseline. Add a fine ruled strip beneath for Since 1999, Chennai and partner wording. | Headline, description and the project action before the print. Keep the first action within the initial viewport at a common 390px mobile height. Cap the artwork on compact tablets and let fact-strip labels wrap. The project action sits before the illustration. |
| Brand portfolio | Retain the ivory canvas. Put a compact heading and pause toggle above one row of equal, fine-bordered containers. Mask the ends during playback and preserve the marks’ original proportions. | Keep the row shallow and let the control stack with the title. Static states offer manual horizontal scrolling. |
| Origins | Sand diptych with four individually masked, proportional lining numerals on the left and “Where it all began.” on the right. The fine progress line sits below the numeral. | Place 1999 flush left with a generous width, then the founder story. Scrub in the normal document flow. |
| Expertise | Charcoal chapter. Large heading and one short setup paragraph above or beside a wide, connected engraving. Four captions have equal rhythm under or along the line. Route link sits at the end of the sequence. | Use a vertical four-step text sequence aligned to a line-art column, or a compact wide illustration with four caption rows underneath. Avoid duplicated labels and pinning. Preserve the legibility of all detail with a static line. |
| Relationships | White-space break on ivory. “Built for those who build.” and project action anchor the left. Five horizontal rules and segment descriptions make up the right. | Stack the heading, selection/bulk context and primary action before five ruled rows with a clear title and sentence each. |
| Invitation | Charcoal closes the narrative. Oversized invitation on one side, visibly actionable contact link opposite, followed by a quieter footer and navigation. | Use block stacking, put Contact directly below the invitation, then group two short footer link columns beneath a rule. |

### Original SVG construction

Use the house on the hero as a recognizable silhouette inside a deliberately sparse architectural drawing. Use an approximately square artboard such as `560 × 520` with enough inset for margins and avoid cropping at the smallest viewport. Start a visible brass path at the lower left, travel to the base of the house, climb the wall and ridge, continue down the right slope and wall, then carry the line into an open room grid toward the far edge. Visually echo the ridge with a thinner offset charcoal outline. A small open doorway or window-scale void establishes the house at a glance. Add a few regularly spaced axes, a single sand plane and two or three join marks. Keep finished linework around 1–1.5 CSS px at its intended size and reserve the faintest lines for construction axes. Prevent the grid from obscuring the house silhouette. Fit art with a viewBox and intrinsic ratio and hide the whole drawing from assistive technology.

In Expertise, repeat the path's start and endpoint forms. Use a long curve for wire, an offset rectangle and paired points for switch, a modest arc suggesting projected light, then an open room grid for space. A single unbroken brass draw threads those shapes. Below, normal text explains wiring and switchgear, lighting and fans, appliances and smart home solutions. The art contains no diagram symbols or textual product details. Use one ScrollTrigger driven by the section entering and leaving the natural viewport, with no pin or custom scrollbar. Set a complete path as the static default. Other chapters use short masked heading reveals and grouped supporting entrances with normal wrapping restored immediately after the reveal. The hero and retained architectural art gain subtle desktop movement.


## Interior page wireframes

| Route | Desktop progression | Phone progression |
| --- | --- | --- |
| About | Spacious opening with a large year and the founder's name. A pair of quieter editorial passages explains the founding context and how selection and supply connect to the business today. Close with links to Contact and Expertise. | Lead with the headline and founding sentence, place the oversized number in its own row, then the short passages and one next-step link. |
| Expertise | Editorial hero with a compact line study. Follow with ruled product-group rows. Align human needs to concrete categories and consultation. Finish with a prominent Business or Contact action. | Put title and summary above the line study, keep groups as a single readable stack, and anchor the project link directly after the final group. |
| Business | Lead with project electrical supply and a visible enquiry path. Contrast retail and bulk scope through short project-context copy. Use a ruled segment index and an offset supply/selection section. Close with a second Contact link after the detail. | Place the enquiry link above the segment list. Use one row per audience, then the practical selection and bulk supply context and closing action. |
| Contact | Use a single Contact title, a ruled editorial spread with the street address and directions at left, and labeled email and phone at right. | Keep the same reading order in a single column, divide the groups with one fine rule, and let the email wrap. |
| 404 | Use a compact waypoint drawing, a clear missing-page heading and links to Home and Expertise. | Keep the explanation and links above or beside a small trace detail, with real destinations. |

## Design acceptance

The prologue, credibility strip, portfolio, origins, expertise, relationships and invitation work as a narrative from residential electrical supply to larger projects. Keep contact choices easy to reach from each route. Review actual screenshots at 360, 390, 768, 1280 and 1440px and capture the title sequence through the hero handoff. Check line masks during play and compare all static fallbacks. Use native document navigation and brief CSS transitions in supporting browsers. The reduced-motion experience preserves the same structure and access. [QA report](QA_REPORT.md)

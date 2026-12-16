# CodeTrade motion preview

## Publish the preview

Extract the archive, including the hidden .nojekyll file, into the root of a GitHub repository. In Settings → Pages, choose Deploy from a branch, select main and /(root), then save. GitHub Pages serves index.html from that source. The preview can also be opened directly in a browser.

## Integrate with the full website

Use the original website repository or an authorized static export. Copy motion.css and motion.js into that project and include them in the shared layout so their URLs resolve from every page, including nested URLs and GitHub project subpaths. The preview index.html is a standalone demonstration.

```html
<link rel="stylesheet" href="./motion.css">
<script src="./motion.js" defer></script>
```

Apply these attributes to existing elements.

| Attribute | Intended element |
| --- | --- |
| data-motion-scene | Hero or featured section with space for decoration on the right on desktop and below the content on mobile |
| data-motion-pause | Optional toggle button inside the hero with aria-pressed="false" and a visible accessible label |
| data-motion-glass | Header or toolbar with a compatible foreground color |
| data-motion-reveal | Section heading or content block |
| data-motion-tilt | Service, project, or case-study card without its own transform |

Existing content and links stay in the site templates. Configure a static-compatible form service separately if the original site requires a backend. Test navigation, contrast, responsive layouts and form submission using the original build.

The effects use browser APIs and require no dependencies. The canvas pauses offscreen, when the document is hidden, and when reduced motion is enabled. Glass surfaces use an opaque fallback with reduced transparency, higher contrast, or browsers without backdrop-filter.

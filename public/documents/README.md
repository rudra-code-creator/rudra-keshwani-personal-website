# Document hub

Each document lives in its own folder. Add or update docs from GitHub on your phone.

## Folder layout

```text
public/documents/
  business-resume/
    meta.json
    rudra-keshwani-business-resume.pdf
  your-new-doc/
    meta.json
    your-file.pdf
```

- **Folder name** = the slug used in share links (`/d/your-new-doc`, `/?doc=your-new-doc#resume`).
- Keep **exactly one** `.pdf` in the folder.
- `meta.json` holds the card title, eyebrow, description, sort order, and visibility.

## Add a document from your phone

1. Open this repo on GitHub → `public/documents/`.
2. Create a new folder (slug), e.g. `internship-cover-letter`.
3. Upload the PDF into that folder.
4. Add a `meta.json` file:

```json
{
  "title": "Internship cover letter",
  "eyebrow": "Cover letter",
  "description": "Short note for internship applications.",
  "order": 4,
  "visible": true
}
```

5. Commit on `main` (or open a PR). After Vercel deploys:

| Link | Use |
| --- | --- |
| `/d/internship-cover-letter` | Form field: “link to resume / document” (PDF only) |
| `/?doc=internship-cover-letter#resume` | Opens the Expand popup on the site |
| `/documents/internship-cover-letter/….pdf` | Direct static PDF |

Lower `order` numbers appear first in the hub.

## Shown vs hidden

- `"visible": true` (or omit the field) → card appears in the Document hub.
- `"visible": false` → hidden from the hub and expand deep-links. Flip to `true` later when you want it public.
- Hidden docs can still be fetched via `/d/<slug>` if you need a private form link.

Optional external link on a card:

```json
{
  "link": {
    "href": "https://example.com/program",
    "label": "Program page"
  }
}
```

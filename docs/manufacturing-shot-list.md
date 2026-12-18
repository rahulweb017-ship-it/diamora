# DIAMORA: manufacturing photo and video shot list

For the **Our Craft** page (`/our-craft`). Each step on the page has one media slot.
Send a photo **or** a short video for each step; anything not yet filmed shows a neat placeholder.

## General settings

| | Photos | Videos |
|---|---|---|
| Format | JPG, landscape 4:3 (e.g. 2400 × 1800 px) | MP4, landscape, 1080p is enough |
| Length | n/a | 8–15 seconds per clip, no talking needed (plays silently on a loop) |
| Light | Soft, warm, daylight-balanced; avoid harsh flash | Same; steady camera or tripod |
| Background | Clean bench, neutral tones (wood, grey, ivory) | Same |
| Faces | Hands and tools are enough; faces optional (get consent if shown) | Same |
| Avoid | Clutter, logos of other brands, visible prices or customer names | Same |

Tip: one strong close-up per step beats many average shots. Macro lens for setting and polishing.

## Shots per step

| # | Step | Photo (pick one) | Video idea (8–15 s) | Status |
|---|---|---|---|---|
| 01 | Design & sketch | Pencil on paper mid-sketch, ring drawings around it | Time-lapse of a sketch coming together | Needed |
| 02 | CAD modelling | Screen showing the 3D model, or a clean render | Screen recording: model rotating in CAD | **Using your render (MJR2605204)** |
| 03 | 3D printing | Resin models on the printer plate; one model in fingertips | Printer plate rising out of resin | Needed |
| 04 | Lost-wax casting | Casting "tree" of models; flask in kiln | Molten gold pouring; plaster washed off the raw ring | Needed |
| 05 | Filing & shaping | Jeweller filing a ring at the bench | Ring on a mandrel being sized and filed | Needed |
| 06 | Diamond setting | Setter at the microscope, tweezers holding a diamond | Through the microscope: claws pushed over the stone | Needed |
| 07 | Polishing & finishing | Ring against a polishing wheel, sparks of light | Dull ring → polished ring (before/after), engraving | Needed |
| 08 | Quality check & certification | Loupe over a ring; diamond beside its certificate | Ring turned under a loupe; certificate placed next to it | Needed |
| 09 | Ready for you | Ring in a DIAMORA box | **Using your product video (MJR2605206)**; a box-closing clip would be ideal | Done (can improve) |

## Extra shots worth getting

- Wide shot of the workshop (for the page header)
- Close-ups of tools: files, tweezers, loupe, mandrel
- Rough raw casting next to the finished ring (great contrast)
- 30–60 second edit of all steps for the home page or social media

## Things to confirm before publishing

The page text is written to be accurate for standard fine-jewellery manufacturing. Please confirm or correct:

1. **Where pieces are made** (Australia, overseas partner workshop, or both). The page does not currently say.
2. **3D printing vs. hand-carved wax**: step 03 says resin printing.
3. **Certification labs** used (e.g. IGI, GIA) and that every centre diamond is certified.
4. **Rhodium plating** on white gold (step 07).
5. Any hallmarking or metal stamping you do.

## How to send the files

Name each file by step, e.g. `04-casting.mp4`, `06-setting.jpg`, and share the folder.
They will be placed in `server/uploads/craft/` and set in `client/src/pages/Craft.jsx`.

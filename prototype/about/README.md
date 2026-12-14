# THE ABOUT SECTION PROTOTYPE

Five ways to tell the same ground, mounted on the real homepage so the
section is judged against the hero above it and the capability block
below it.

This branch is throwaway. It is never merged. The point is to choose a
shape for the About section before the copy goes into the private
generator.

## The variants

| Key | Name | Shape |
| --- | --- | --- |
| `A` | The story | Four paragraphs in sentences. No picture. |
| `B` | The story and the picture | The same story, with the JACE cabinet beside it and a caption that says what it is. |
| `C` | The points | The same ground in four points, with the three pictures of the work under the claim. |
| `D` | The arc | The career as a ledger of five stops, from the 2016 internship to the side projects. |
| `E` | The story and the plant | The same story, with the firing line dashboard beside it. |

`A` and `B` are the same story with and without the picture. `C` and `D`
are the same ground told as points and as a timeline. The question the
prototype answers: should the section read as a story in sentences or as
a list of points, and does the picture help or get in the way?

`C` is the shape that was chosen to carry on. Its four points cover the
whole career, the farm side and the plant side, because the work is the
same job in two places: a device, its integration, the system it makes,
and the fixing when it breaks.

## The three pictures

`C` shows three pictures of the work under the claim. Two on the top row
and one below:

- the water quality sensor head, the device he designed,
- the solar docking station, the farm system he built,
- the factory AC energy dashboard, the screen the client reads.

No picture is cropped. The frame in `src/content/images.ts` carries each
picture's own shape, so the build keeps every pixel of it. The top row is
a grid whose two columns are sized in the pictures' own proportions, so
the two come out the same height without either of them being cut.

The pictures are in colour. The project pages show the same pictures in
colour too, so the site names and shows a picture the same way
everywhere.

## Running it

```
npm install
npm run build      # the palette check, the type check, the build and the audits
npm run preview    # the site on http://127.0.0.1:4321
```

Then open:

```
http://127.0.0.1:4321/?variant=A
http://127.0.0.1:4321/?variant=B
http://127.0.0.1:4321/?variant=C
http://127.0.0.1:4321/?variant=D
http://127.0.0.1:4321/?variant=E
```

The bar at the bottom of the page steps between the variants, and the
arrow keys do the same. The URL carries the variant, so a variant is
shareable and survives a reload.

## The files

```
prototype/about/
  variants.ts            the variant list and the default
  PrototypeSwitcher.astro  the floating bar and the URL handling
  AboutA.astro           the story, no picture
  AboutB.astro           the story and the picture
  AboutC.astro           the points and the three pictures
  AboutD.astro           the arc
  AboutE.astro           the story and the plant
  AboutPictures.astro    the three pictures, two on the top row and one below
```

`src/components/Landing.astro` renders the five and the stylesheet shows
one of them. `src/layouts/Base.astro` sets the variant before the first
paint, so the right one shows without a flash.

## The copy

The copy is written for the prototype and lives in the variant files. It
is not in the private generator and it is not in the content module. Every
figure it states is in the Master Profile, and each variant names the
lines it came from in the comment above it.

The copy that ships has to go into `/home/xion/resume-creator/site_copy.json`
and be regenerated. The generator rejects a number it cannot trace to a
line of the Master Profile.

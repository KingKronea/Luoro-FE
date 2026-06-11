# Data hooks guide — how to make a static page pull from the database

You add small attributes to the HTML; the JS fills them in automatically from
`data/mock-data.js` based on the `?id` in the URL. No JavaScript needed on your side.

The pages already load the scripts — you only add attributes.

---

## Property detail (`property_detail_v1.html`)

Already wired: the **map auto-centers** on the right property by `?id`. ✅
Now tag the elements you want filled. Open the page in your editor and add the
attribute shown to the element that currently has the hardcoded demo value.

### Text — add `data-pd="FIELD"` to the element (a `<span>`, `<div>`, `<h1>`…)

| Put on the element showing… | Add this attribute |
|---|---|
| The big title (`<h1>`) | `data-pd="title"` |
| The price (e.g. `€145,000`) | `data-pd="priceStr"` |
| The street/address line | `data-pd="address"` |
| Neighborhood | `data-pd="neighborhood"` |
| City | `data-pd="city"` |
| Surface (e.g. `85 m²`) | `data-pd="surface"` |
| Rooms number | `data-pd="rooms"` |
| Bathrooms number | `data-pd="bathrooms"` |
| Floor (e.g. `4/10`) | `data-pd="floorLabel"` |
| Year built | `data-pd="yearBuilt"` |
| Energy class | `data-pd="energyClass"` |
| Construction type | `data-pd="construction"` |
| Heating | `data-pd="heating"` |
| Orientation | `data-pd="orientation"` |
| Parking | `data-pd="parking"` |
| Balcony / terrace | `data-pd="balcony"` |
| Furnished / Unfurnished | `data-pd="furnishedLabel"` |
| Price per m² | `data-pd="pricePerSqmStr"` |
| Agent name | `data-pd="agentName"` |
| Agent phone | `data-pd="agentPhone"` |
| Agent email | `data-pd="agentEmail"` |
| Agency name | `data-pd="agencyName"` |

Example — change this:
```html
<h1 class="...">3-Room Apartment, Floreasca — fully renovated</h1>
```
to this (just add the attribute, keep everything else):
```html
<h1 class="..." data-pd="title">3-Room Apartment, Floreasca — fully renovated</h1>
```

### Photos
- On any single `<img>`, add `data-pd-img="0"` (or `"1"`, `"2"`…) → it shows that photo.
- OR on a container that should hold the whole gallery, add `data-pd-gallery` → it's
  filled with all the property's photos automatically.

### Similar listings
- On the container that holds the "similar properties" cards, add `data-pd-similar`
  → it's filled with up to 4 real listings from the same city (each links by `?id`).

That's it. Anything you don't tag keeps its current demo value, so you can convert
the page bit by bit and reload to see each piece light up.

---

## Dashboards & saved favorites (later)
Same idea. When you're ready, tag the dynamic spots and tell me — I'll add a matching
populate script (like `pd-populate.js`) for each page. Useful fields available per
record are listed at the top of `data/mock-data.js` (properties, agencies, agents…).

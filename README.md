# Shelf

Six projects as books on a shelf. Click one and it slides out, turns and opens: a 15-second
animation on the left page, a short description on the right. Click outside the book, or press
Esc, and it goes back. The untitled book at the end is for whatever comes next.

Sound is off by default. The speaker button in the corner turns it on, and the choice is remembered.

Plain HTML, CSS and JavaScript, with no build step. Open `index.html`, or serve the folder:

```bash
python -m http.server 4173
```

| File         | What's in it                                                       |
| ------------ | ------------------------------------------------------------------ |
| `books.js`   | Titles, colours, copy and links. Add or edit a book here           |
| `scenes.js`  | The six 15-second animations, as SVG plus timed moves              |
| `shelf.js`   | Layout, the 3D book, opening and closing                           |
| `sound.js`   | The hush of a book, the kitten and the breaking pot                |
| `room.js`    | The sunlight, plant, cat and clock around the books                |
| `styles.css` | Looks                                                              |

A new book needs an entry in `books.js` and a scene with the same `id` in `scenes.js`.

The kitten is real: [Kitten meows](https://freesound.org/people/Luke100000/sounds/476918/) by Luke100000, CC0.

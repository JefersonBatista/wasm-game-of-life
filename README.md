# WASM Game of Life

A WASM project implementing [Conway's Game of Life](https://en.wikipedia.org/wiki/Conway%27s_Game_of_Life) like rules, starting from [wasm-pack template](https://github.com/rustwasm/wasm-pack-template) and inspired by [the game-of-life tutorial](https://rustwasm.github.io/book/game-of-life/introduction.html).

## How to run

```bash
wasm-pack build --target web
cd www
npm install
npm start
```

You can also build the web app and run using **http-server**.

```bash
cd www
npm run build
npx http-server dist -p [PORT]
```

## How to test

`wasm-pack test --headless --firefox`

## License

Licensed under either of

- Apache License, Version 2.0, ([LICENSE-APACHE](LICENSE-APACHE) or http://www.apache.org/licenses/LICENSE-2.0)
- MIT license ([LICENSE-MIT](LICENSE-MIT) or http://opensource.org/licenses/MIT)

at your option.

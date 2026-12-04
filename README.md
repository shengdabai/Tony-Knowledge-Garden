# Tony's Knowledge Garden · Tony 的知识花园

[Read the public garden / 阅读知识花园](https://notes.zturnsgo.com/) · [Repository notes / 仓内文章](content/index.md)

Tony Sheng's bilingual digital garden collects notes on AI, Chinese teaching, computer science, mathematics, business and thinkers. Visit the public site for search, navigation and the language toggle. You can also browse the Markdown in [`content/`](content/) without installing Quartz. Raw Markdown on GitHub is not the same as the built website.

知识花园面向读者的入口是上方的网站，支持搜索、导航和中英文切换。也可以在仓库里直接浏览 Markdown。仓库用 Quartz v4 生成静态网页，不需要启动应用后端。

## Build and preview on your machine

Use Node.js 22 or later and npm 10.9.2 or later. Run these commands from the repository root:

```sh
npm ci
npm run quartz -- build -d content
python3 -m http.server 8080 --bind 127.0.0.1 --directory public
```

Open [http://127.0.0.1:8080/](http://127.0.0.1:8080/) and stop the server with Ctrl+C. The build writes to the ignored `public/` directory by default. The commands do not publish to GitHub Pages. Dependency installation and the configured social preview image generator may need network access for packages and fonts. Opening the rendered pages in a browser may request external resources such as Google Fonts and the configured analytics script.

The build uses platform-specific native bindings for Git and Typst. If installation skips a matching optional package, the CLI can report that a native binding could not be loaded. Check that the bindings for your platform were installed from the lockfile before retrying the build.

For a Docker preview with a loopback-only port:

```sh
docker build -t tony-knowledge-garden .
docker run --rm -p 127.0.0.1:8080:80 tony-knowledge-garden
```

The [Dockerfile](Dockerfile) builds with Node 22 and serves the static output with Nginx. It can fetch dependencies, fonts and base images. It does not deploy the site.

## Project map and checks

| Entry | Purpose |
| --- | --- |
| [`content/`](content/) | Notes and assets used as input to the garden |
| [`quartz.config.ts`](quartz.config.ts) and [`quartz.layout.ts`](quartz.layout.ts) | Site settings, emitters, excluded paths and component layout |
| [Quartz build docs](docs/build.md) and [hosting docs](docs/hosting.md) | Upstream build options and hosting reference |
| [`tests/`](tests/) and [`package.json`](package.json) | Local test fixtures and the authoritative command list |
| [`tony-ci.yml`](.github/workflows/tony-ci.yml) and [`deploy.yml`](.github/workflows/deploy.yml) | CI build checks and separately triggered GitHub Pages publishing |
| [`scripts/monitor.sh`](scripts/monitor.sh) | Local status, metadata and note counts for an already running preview |

After dependency installation:

```sh
npm test
npm exec -- tsc --noEmit
```

The tests exercise content handling, search, utilities and output behavior. They do not verify your browser, the live site's content or a deployment. To inspect a running local preview from the repository root, run `bash scripts/monitor.sh 8080`; use the port you actually started.

The default branch is `v4`. The Pages deployment workflow can run after a push to `v4` or when manually dispatched. The Tony CI workflow builds pull requests into `main` or `v4` and only enables its deploy job for a push to `main`. Do not use the deployment workflow to check a local change. Keep private drafts and nonpublic assets out of the checkout you intend to publish. Build exclusions in the config are not access control for a public repository.

## Upstream Quartz and license

> “[One] who works with the door open gets all kinds of interruptions, but [they] also occasionally gets clues as to what the world is and what might be important.” — Richard Hamming

Quartz helps publish a [digital garden](https://jzhao.xyz/posts/networked-thought) as a website. See the [Quartz documentation](https://quartz.jzhao.xyz/) or [join the Discord community](https://discord.gg/cRFFHYye7t). The repository license is recorded in [LICENSE.txt](LICENSE.txt); report security issues using [SECURITY.md](SECURITY.md).

## Sponsors

<p align="center">
  <a href="https://github.com/sponsors/jackyzha0">
    <img src="https://cdn.jsdelivr.net/gh/jackyzha0/jackyzha0/sponsorkit/sponsors.svg" />
  </a>
</p>

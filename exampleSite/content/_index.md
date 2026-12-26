---
title: Sphere Theme
hero:
  title: Documentation that looks like Sphere
  text: The documentation theme of go-sphere. It has the colors of sphere-admin and the typefaces of Go, and needs neither Node nor a CSS framework.
  command: hugo mod get github.com/go-sphere/hugo-theme-sphere
  actions:
    - text: Get started
      link: /docs/getting-started
    - text: See every element
      link: /docs/writing
  source:
    name: content/docs/guides/logging.md
    lang: markdown
    code: |
      ---
      title: Logging
      weight: 30
      description: Write structured logs.
      ---

      Every request has a logger.

      ## Levels

      > [!TIP]
      > Set the level in `config.json`.
  traces:
    - name: logging/index.html
      text: The page, with its place in the sidebar
    - name: search.json
      text: One entry for each section, read when someone searches
    - name: llms.txt
      text: The table of contents for language models
features:
  - title: Commands stand out
    text: What the reader runs is on navy. What the reader reads is on the page color. Both can be copied.
    link: /docs/writing#code
  - title: Search without a service
    text: The index is a file of the site. Results lead to a section, not only to a page, and Chinese text is found as well.
    link: /docs/configuration#search
  - title: Broken links are reported
    text: A link to a page that does not exist is a warning of the build, and an error in CI with `--panicOnWarning`.
    link: /docs/writing#links
---

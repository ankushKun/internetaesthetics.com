# Contributing

Anyone can send a website, design work, image, new style or correction. Anything public is welcome with a link and a credit.

## Send something

- On the site, no account needed: https://internetaesthetics.com/submit/
- On GitHub, as an issue: [website or design work](https://github.com/ankushKun/internetaesthetics.com/issues/new?template=reference.yml), [image](https://github.com/ankushKun/internetaesthetics.com/issues/new?template=image.yml), [new look](https://github.com/ankushKun/internetaesthetics.com/issues/new?template=look.yml), [correction](https://github.com/ankushKun/internetaesthetics.com/issues/new?template=correction.yml)

Every style page also has a "suggest one" link with the style filled in. Each form ends with a short checklist; the bot won't review a submission until every box is ticked.

Problems and ideas have their own forms: [site problem](https://github.com/ankushKun/internetaesthetics.com/issues/new?template=bug.yml), [agent, MCP or API problem](https://github.com/ankushKun/internetaesthetics.com/issues/new?template=agents.yml), [idea](https://github.com/ankushKun/internetaesthetics.com/issues/new?template=idea.yml). Credit changes, takedowns and security problems go to aesthetics@ankushkun.com, not to a public issue (see [SECURITY.md](SECURITY.md)).

## What gets in

- The maker's own page or the original publication. Reposts on Pinterest, Tumblr, Reddit or fan wikis are only a lead.
- Someone who knows the style would name it at a glance.
- The maker is known and credited. Images also name their licence and link to their source.
- The link loads, or there is a Wayback Machine copy.
- It isn't already in the collection. A style holds about five references, so a new one has to beat the weakest.
- Made by people, not generated.

## What happens next

1. A bot checks the issue (link, style, duplicates) and comments. Fix anything it lists by editing the issue.
2. A maintainer adds `accepted`, or a `decline: ...` label with the reason; a declined issue closes with that reason.
3. On `accepted`, the bot takes our own screenshot (or saves the image) and adds it to the [assets repo](https://github.com/ankushKun/internetaesthetics-assets), then opens a pull request here with the entry. Merging it deploys the site.

New styles and corrections need research, so an editor adds those by hand.

## Pull requests by hand

Images and screenshots live in the [assets repo](https://github.com/ankushKun/internetaesthetics-assets), a submodule at `src/assets/media`, filed by family and style. Put a new picture anywhere in it, add the entry here, then run `pnpm media`: it moves the picture to its folder and rewrites the credit READMEs. Then commit the picture in the assets repo and the entry here.

- References: add an entry to `src/data/inspiration.json` next to the style's others, with a 1280 by 800 JPEG screenshot named `<style>-<n>.jpg`.
- Images: add an entry to `src/data/refs.json`, with the file named as its `file` field.
- Forms: edit `src/lib/submit.ts`, then run `pnpm forms` to rewrite `.github/ISSUE_TEMPLATE`.
- Before you open it: `pnpm build && pnpm check && pnpm test`. The pull request template has the checklist.

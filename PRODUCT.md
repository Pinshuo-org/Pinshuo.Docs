# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro + Starlight docs site (existing). The homepage is `src/content/docs/index.mdx` (zh-CN, root route) and `src/content/docs/en-US/index.mdx`. Site CSS: `src/styles/starlight-override.css`.

## Users

Developers and early adopters who find Pinshuo on GitHub or through the Hagicode organisation and want to know, quickly, what it is, how far it has got, and how it is built. Secondary: contributors who want the architecture and decision records. Mostly Chinese readers, with a full English mirror.

## Product Purpose

Pinshuo (拼说) is an input method where pinyin and voice share one input session and the engines behind it are replaceable. The docs site explains what it is, how to install and use it, its architecture, the decisions behind it, and its honest current status. Success: a first-time reader understands the idea in seconds and finds the product overview or architecture in one click.

## Positioning

One session for pinyin and voice; the frontend talks only to a Gateway, and a new engine is a new container plus one Gateway entry. Native frontends run on the user's machine. Pinshuo mini is the pinyin-only edition, with its own repository and releases.

## Operating Context

Frontends talk gRPC to the Gateway, and the Gateway reaches engine backends over an engine protocol. Linux has fcitx5 and IBus frontends, Windows a TSF frontend, macOS an InputMethodKit frontend. Backends run in containers; on Linux, a pinyin-only setup can also run the Gateway and Wanxiang as systemd user services (`pinshuo-services`). A UI helper process draws candidate cards, the voice panel, the engine choice card, a floating toolbar and settings, and the frontend falls back to the system candidate window without it.

## Capabilities and Constraints

Only what is in the published releases of the two product repositories counts as shipped. Version numbers live in `site.config.mjs` (`FULL_VERSION`, `MINI_VERSION`); draft releases do not count.

Full edition, shipped:

- Pinyin and voice in one session on Linux (fcitx5, IBus). Windows has pinyin only. macOS has pinyin and voice.
- Several pinyin engines fused with a selectable strategy, and several voice engines recognising at once, merged when they agree and offered on a choice card when they do not.
- Pinyin: Wanxiang, plus rime-ice and rime-frost as variants of the same backend; qingjian and libime are prototypes. Voice: SenseVoice, Fun-ASR, Qwen3-ASR, Azure Speech, `azurelive`, and the experimental `tinyasr` (no published image).
- Vocabulary (hot words, voice corrections, fuzzy matching off by default), a personal pinyin lexicon, the `pinshuo` command line, a settings panel, colour themes with a theme library.
- Voice extras: hold to speak or continuous recording (Linux), microphone choice, post-processing rules and translation through an online service (both off by default), opt-in audio retention.
- Image candidates from a local gallery, off by default and not tried in a real session.
- Records center: counts by default; utterance text and audio only when the recording store is mounted. Event export is off by default.
- Gateway on another machine of the home network, without authentication (decision 0086, Proposed).
- Install: DEB and RPM packages, a Linux one-command script (container or host mode), a Windows installer and a macOS package with setup scripts. Windows and macOS need a container runtime; the installers are unsigned.

Pinshuo mini, shipped: pinyin only, on Linux, Windows and macOS (unsigned).

Verification is stated honestly:

- macOS: only typing pinyin in TextEdit has been accepted on a real Mac; voice has not been tried with a real microphone (decisions 0074 and 0085, both Proposed).
- Multi-pinyin fusion was tested with fake backends and unit tests, not with two real pinyin backends together; the Qwen adapter only at the protocol layer.

Not done: voice on Windows, a Reducer.

Licence Apache-2.0. Source and issues links come from `site.config.mjs` (`REPO_URL`, `ISSUES_URL`); never hard-code hosts in content.

## Brand Commitments

Name: 拼说 / Pinshuo. Logo is a jigsaw speech bubble: orange half with a pinyin "p", teal half with a voice waveform (`src/assets/logo.svg`, orange #F97316, teal #0F766E, cream #FFF7ED).

## Evidence on Hand

Architecture diagrams (`src/assets/architecture/`), Pinshuo mini figures (`src/assets/mini/`), records center screenshots taken with synthetic data (`src/assets/records/`), the browser demo with made-up voice and data (`DEMO_URL`), the fusion experiment report and its data (`experiments/fusion-eval/`), decision records, and blog posts. There are no testimonials or user numbers, and none may be invented.

## Product Principles

- Say plainly what is done and what is not.
- Pinyin and voice are one flow, not two modes.
- The engine is replaceable; the frontend never depends on one.
- Contracts come before implementations.

## Accessibility & Inclusion

Bilingual (zh-CN baseline, en-US mirror); CJK typography must be set deliberately. Meet WCAG AA contrast, keyboard focus, and `prefers-reduced-motion`.

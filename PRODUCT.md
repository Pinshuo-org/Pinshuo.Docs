# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro + Starlight docs site (existing). The homepage is `src/content/docs/index.mdx` (zh-CN, root route) and `src/content/docs/en-US/index.mdx`. Site CSS: `src/styles/starlight-override.css`.

## Users

Developers and early adopters who find Pinshuo on GitHub or through the Hagicode organisation and want to know, quickly, what it is, how far it has got, and how it is built. Secondary: contributors who want the architecture and decision records. Mostly Chinese readers, with a full English mirror.

## Product Purpose

Pinshuo (拼说) is an input method where pinyin and voice share one input session and the engines behind it are replaceable. The docs site explains what it is, its architecture, the decisions behind it, and its honest current status. Success: a first-time reader understands the idea in seconds and finds the product overview or architecture in one click.

## Positioning

One session for pinyin and voice; the frontend talks only to a Gateway, and a new engine is a new container plus one Gateway entry. Native frontends run on the user's machine.

## Operating Context

Linux today: fcitx5 and IBus frontends talk gRPC to the Gateway; the Gateway reaches engine backends (containers, local, LAN or remote) over an engine protocol. Several voice engines can recognise at once, and a selection card appears when they disagree. A UI helper process draws candidate cards, the voice panel, the engine selection card, a floating toolbar and settings.

## Capabilities and Constraints

- Done: Linux end-to-end (fcitx5, IBus), Gateway with backend registry, capability discovery, health checks, timeouts and fallback, multi-engine voice.
- UI helper is a prototype (KDE Wayland and X11).
- Verification is stated honestly: multi-pinyin fusion was only tested with fake backends (Wanxiang is the only open-source pinyin backend shipped); the Qwen adapter was only tested at the protocol layer.
- Not done: Windows (TSF) and macOS (InputMethodKit) frontends, Rime and other pinyin engines, the Gateway's outbound egress, Reducer and downstream record centre.
- Licence Apache-2.0. Source and issues link comes from `site.config.mjs` (`REPO_URL`, `ISSUES_URL`); never hard-code hosts in content.

## Brand Commitments

Name: 拼说 / Pinshuo. Logo is a jigsaw speech bubble: orange half with a pinyin "p", teal half with a voice waveform (`src/assets/logo.svg`, orange #F97316, teal #0F766E, cream #FFF7ED).

## Evidence on Hand

Three architecture diagrams (`src/assets/architecture/`), the product overview, FAQ, decision records, one welcome blog post. No testimonials, users, benchmarks, downloads or screenshots of the real UI exist; none may be invented.

## Product Principles

- Say plainly what is done and what is not.
- Pinyin and voice are one flow, not two modes.
- The engine is replaceable; the frontend never depends on one.
- Contracts come before implementations.

## Accessibility & Inclusion

Bilingual (zh-CN baseline, en-US mirror); CJK typography must be set deliberately. Meet WCAG AA contrast, keyboard focus, and `prefers-reduced-motion`.

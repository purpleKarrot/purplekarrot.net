---
layout: page
eleventyComputed:
  description: "{{ config.profile.description }}"
  title: "About {{ config.profile.display_name }}"
---

<img class="avatar" src="{{ config.profile.picture }}" alt="{{ config.profile.display_name }}" width="80" height="80">

Hi, I'm {{ config.profile.display_name }}. You might know me as
[{{ config.profile.name }}](https://github.com/{{ config.site.github }}).

I am a full-time open source developer working on Bitcoin, CMake, and other
tooling for a decentralized software development workflow.

## Bitcoin and CMake

My contributions to **Bitcoin Core** focus on refactoring the validation logic
into an independently usable library. The goal is to improve the architecture,
maintainability, testability, and reusability of Bitcoin's consensus-critical
code.

As a long-time contributor to **CMake**, I also work on improving how software
is built, tested, and maintained.

## Decentralized software development

Centralized development platforms impose unnecessary constraints on how
developers collaborate. By building on Git and Nostr, I aim to establish a
superior development workflow in which projects and developers can choose their
own tools, infrastructure, and processes.

The ecosystem consists of several complementary open source projects:

- **[git-nostr](https://git-nostr.dev/)** integrates Nostr-based collaboration,
  including pull requests and patches, directly into the Git command line.
- **Robert** is an integration bot that stages, unstages, and merges proposed
  changes at the request of maintainers.
- **Floyd** is a distributed build and test system in which build configurations
  are defined by independent builders rather than by projects.
- **[Jimmy](https://jimmy.page/)** provides automated deployment and hosting of
  websites and web applications.
- **Eddie** provides isolated execution environments for untrusted code, serving
  as the execution infrastructure for Floyd and Jimmy.
- **[almost.green](https://almost.green/)** presents build and test results and
  helps developers determine whether changes are ready for integration. Because
  *almost green is still red*.

Together, these tools support a complete software development workflow without
relying on a centralized collaboration platform.

<h2 id="support">Sponsorship and collaboration</h2>

My ambition is to establish an independent research and development lab where a
small team of engineers can turn ideas into working software, experiment with
new approaches, and pursue the ones that prove useful. The projects described
above are examples of what I want to accomplish.

I am looking for people and organizations who share this vision and want to help
build and fund such a lab. If you are interested in making this possible, or
have particular development tooling requirements, please get in touch.

In addition to
[GitHub Sponsors](https://github.com/sponsors/{{ config.site.github }}),
I accept Bitcoin payments via my BIP-353 payment address:
`₿support@purplekarrot.net`.

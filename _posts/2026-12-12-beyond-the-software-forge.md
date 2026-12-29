---
title: Beyond the Software Forge
summary: >-
  Repository state announcements on Nostr open up opportunities well beyond
  decentralized collaboration. I am building tools for independent testing,
  application deployment, and isolated execution to explore those possibilities.
tags: [git, nostr, nip34, ctest]
---

Nostr, and NIP-34 in particular, does not cease to excite me. The more I work
with it, the more possibilities I discover. I am increasingly convinced that a
decentralized software development workflow can be not merely as good as, but
superior to the workflows provided by centralized software forges.

My original interest in
[NIP-34](https://github.com/nostr-protocol/nips/blob/master/34.md) was the
decentralization of issues and pull requests. While developing
[Git Nostr Tools](https://git-nostr.dev), I realized how much potential there is
in something as simple as announcing the state of a Git repository on Nostr.

Whenever I push changes through a `nostr://` remote, I am not only updating a
Git repository but also making that update discoverable to anyone interested in
it. I do not need to know who subscribes to these announcements or what they do
with them.

I am building several tools around this idea.

## Floyd — The Independent Build Butler

Floyd is not a new idea. I started working on
[Floyd](https://github.com/floyd-ci/floyd) back in 2016, more than ten years
ago. I wanted a tool that would prepare build environments, build and test
software using CTest, and submit the results to a dashboard.

The separation of responsibilities between project maintainers and build
pipeline maintainers has been important to me for a long time. I advocated for
it again in my talk [Effective CTest](https://youtu.be/whaPQ5BU2y8) at C++Now
2025\.

NIP-34 gives me a good reason to revisit Floyd.

While setting up a Nightly build for someone else's project has always been
possible, independently operated Continuous builds had to rely on polling unless
the project maintainer agreed to configure a webhook.

Now Floyd can subscribe to repository state announcements (kind 30618), pull
requests (kind 1618), and PR revisions (kind 1619), and independently automate
all three CTest build models:

- **Experimental:** triggered by a pull request or PR revision.
- **Continuous:** triggered by a change to an announced repository state.
- **Nightly:** triggered by a scheduled event.

Floyd allows operators to dedicate machines to testing multiple open-source
projects, maintain build configurations independently of those projects, and
reuse them across projects. This enables experimentation with new compilers,
sanitizers, and static analysis tools without requiring changes to the projects
being tested.

With Nostr, Floyd can finally become the independent build butler I want it to
be.

## almost.green — Quality Reporting

I have been tinkering with a server-side counterpart to Floyd for even longer.

This goes back to a time when CDash used XSL stylesheets to generate its
frontend and did not use foreign key constraints in its database. What bothered
me most, however, was the sheer number of database tables: nearly a hundred.

I realized that `build`, `configure`, and `test` could all be instances of a
`command`, and that many of the tables storing aggregate data could be replaced
with views. I came up with a database design that required only about fifteen
tables.

The implementation went through more redesigns and rewrites than I care to
count. I experimented with C++, Dart, Go, PHP (using Laravel, before CDash
adopted it), and various JavaScript frameworks, including Angular, Ember, and
Mithril. There are probably a few others that I have forgotten about.

Eventually, I settled on PostgREST for the backend and Sapper, the predecessor
of SvelteKit, for the frontend.

The component I redesigned most often was authentication. I experimented with
various OAuth implementations, ranging from custom NGINX modules to external
authentication services.

With Nostr, I have finally settled the question of authentication. There will be
no "Sign in with GitHub" button. Nostr identities are used both to authenticate
testers and to identify the repositories they test, independently of where their
source code is hosted.

After all these years, I am also giving the dashboard its own brand:
[almost.green](https://almost.green).

**almost green is still red.**

Floyd and almost.green complement each other, but neither requires the other.
Existing CTest-based infrastructure can submit results to almost.green, and
Floyd can submit results to other compatible dashboards.

## Jimmy — Application Hosting

How should I deploy almost.green? The frontend is a single-page application, so
I could easily host it on GitHub Pages and enjoy the convenience of
push-to-deploy.

But I am designing a development workflow that should ultimately allow projects
to depend less on GitHub, and I want to eat my own dog food. So what would a
decentralized alternative to GitHub Pages look like?

Obviously, deployments would be triggered by repository state announcements
(kind 30618). A hosting service would subscribe to these announcements, fetch
the sources from Git, build the application, and deploy the generated files.

But then it hit me: the decentralized nature of this approach enables an
entirely new use case: white-label applications.

Why should I only be able to deploy applications from repositories that I own?

A developer could maintain a generic blog application and publish it as a Git
repository. Anyone could deploy their own instance of that application,
specifying their own domain and configuring where the application retrieves its
content from.

There would be no need to fork the repository, let alone keep that fork up to
date. Whenever the developer announces a new repository state, the hosting
service can rebuild and deploy all instances of the application with their
respective configurations.

The application developer does not even need to know which hosting services are
being used.

I started out looking for a way to deploy my own dashboard and ended up
designing a hosting service that could fundamentally change how developers
distribute web applications.

That service is called [Jimmy](https://jimmy.page).

## Eddie — Isolated Execution

Both Floyd and Jimmy need to execute potentially untrusted code. Even if I trust
a project that Floyd builds, I cannot necessarily trust every pull request
submitted to it.

The original implementation of Floyd was responsible for preparing Docker images
and executing CTest scripts inside containers. This time, I want to separate the
execution infrastructure from the applications that use it. I also want to use
hardware-assisted virtualization to provide stronger isolation and support
operating systems other than Linux.

I am developing Eddie as a library that takes care of provisioning virtual
machines, executing commands inside them, and cleaning up afterwards.

Eddie's job is to keep Floyd and Jimmy safe and let them do what they were built
to do. If he does his job right, nobody will even notice he is there.

## Robert — Bringing It All Together

Robert the Robot is the integration bot I introduced in
[Fine-grained Repository Permissions](https://purplekarrot.net/blog/fine-grained-repository-permissions.html).
It implements a development workflow inspired by that of the CMake project,
which I described in
[Distributed Software Development with Nostr](https://purplekarrot.net/blog/distributed-software-development-with-nostr.html).

Maintainers instruct Robert through signed Nostr comments containing commands
such as `Do: stage`, `Do: unstage`, and `Do: merge`.

Whenever Robert stages a contribution, it announces the updated repository
state. Independently operated Floyd instances can react to that announcement,
test the integrated contributions, and submit their results to almost.green.

When Robert integrates changes into a stable branch, Jimmy can react to the
repository state announcement and deploy a new version of the application.

What I particularly like about the architecture emerging from these projects is
how little the individual tools need to know about each other.

Robert does not need to know which branches are being tested by Floyd or
deployed by Jimmy. Neither Floyd nor Jimmy needs to distinguish between
repository state announcements published by Robert, git-nostr, or another NIP-34
implementation.

almost.green does not need to know how builds are scheduled or executed, and
Eddie does not need to know what the commands it executes are intended to
accomplish.

Each tool can evolve independently, and any of them can be replaced without
having to redesign the development workflow.

## What's Next?

I am actively working on all six projects: git-nostr, Floyd, almost.green,
Jimmy, Eddie, and Robert. They are at different stages of development, but I
intend to use them to develop, test, and deploy the tools themselves.

What excites me most is that I do not have to anticipate everything that could
be built around NIP-34. Floyd and Jimmy are two examples of services enabled by
repository state announcements. I am sure there are many more possibilities that
I have not yet discovered.

I would love to see an ecosystem of independently developed tools and
specialized services that allow developers to choose how they work, rather than
having to adapt their workflow to the capabilities of a particular platform.

My goal is not to provide a decentralized alternative to GitHub, but to provide
tooling for a superior software development workflow.

I am a full-time open-source developer. If you share my vision and would like to
help me make it a reality, please consider
[supporting my work](https://github.com/sponsors/purpleKarrot).

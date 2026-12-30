---
title: Making Better Use of Build Capacity
summary: >-
  Comprehensive testing of acknowledged changes on a staging branch and
  independently operated build infrastructure can make better use of the
  resources available to open-source projects.
tags: [git, nostr, ctest, ci]
---

Yesterday I submitted a
[pull request to libsecp256k1](https://github.com/bitcoin-core/secp256k1/pull/2033)
to simplify its CMake integration for test discovery, using the approach I
described in
[Test Discovery with CMake](https://purplekarrot.net/blog/test-discovery-with-cmake.html).

While GitHub Actions was still building and testing the first revision, I
received review feedback and updated the pull request accordingly. GitHub
cancelled the previous workflow and scheduled another 133 jobs.

Almost sixteen hours later,
[129 jobs had succeeded and four had been cancelled](https://github.com/bitcoin-core/secp256k1/actions/runs/52554075761).
GitHub had been unable to allocate macOS ARM64 runners for those four jobs. Not
a single test had failed, yet the workflow was marked as failed.

The irony is that I developed the change on an ARM64 Mac.

## Testing Before Integration

A comprehensive build matrix is particularly valuable for a library like
libsecp256k1. Running it for every revision of every pull request, however,
seems like a poor use of resources.

In this case, the outcome of the first comprehensive test run was already
irrelevant to the integration decision before the run had even completed. Review
feedback had resulted in another revision that would need to be tested again.

During development and review, a small set of sanity checks should provide
contributors with timely feedback. Comprehensive testing should be deferred
until a maintainer has acknowledged a change and considers it ready for
integration.

Furthermore, verifying two changes independently does not establish that they
work together. Combining acknowledged changes in a staging branch allows us to
test their interactions and perform comprehensive verification of several
changes in a single build of each configuration.

This is the motivation behind the division of responsibilities between Robert
and Floyd, which I described in
[Beyond the Software Forge](https://purplekarrot.net/blog/beyond-the-software-forge.html).
Robert brings acknowledged changes together in a staging branch. Floyd supports
the three CTest build models:

- **Experimental:** A small set of sanity checks runs for every pull request
  revision.
- **Continuous:** The staging branch is built and tested whenever its state
  changes.
- **Nightly:** More extensive or time-consuming configurations are tested
  against the staging branch on a regular basis.

The results of Continuous and Nightly builds inform the decision whether the
staged changes are ready to be integrated. We therefore perform comprehensive
verification of the code that we actually intend to integrate.

## Independent Build Capacity

GitHub allows maintainers to
[rerun individual jobs](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs)
without repeating successful jobs. In this case, only the four cancelled jobs
need to be rerun. This does not, however, make any more ARM64 Macs available to
GitHub Actions.

GitHub also supports
[self-hosted runners](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/add-runners).
Although I have a suitable machine, making it available to the project's
workflow would require the cooperation of its maintainers. The runner would need
to be authorized for use by the repository, and the workflow would need to
target it.

With Floyd, I could operate my own build infrastructure and contribute results
to any open-source project that I am interested in. Nostr repository state
announcements and pull request events enable my builds to be triggered
automatically without requiring project maintainers to configure webhooks.

I could decide which projects to build, which configurations to maintain, and
how to distribute the work across the machines available to me. Maintainers
could decide which configurations they require and whose results they trust,
without having to administer the corresponding infrastructure.

Imagine how much build capacity could be made available by developers who
already own suitable machines but are currently unable to contribute them to the
projects they work on.

While GitHub was waiting for an ARM64 Mac, mine was idling right in front of me.

---
title: Would I Recommend Becoming a Bitcoin Developer?
summary: An open letter to Bitcoin's development and funding organizations
---

[Chaincode Labs](https://chaincode.com/) recently asked me to help find people
for the [2027 ₿OSS Challenge](https://bosschallenge.xyz/).

> There's still a lot of work to do in bitcoin, and we're looking for people who
> care about getting it done.

I agree. However, based on my experience over the past two years, I cannot in
good conscience recommend anyone to pursue Bitcoin development as a career at
present.

I would like to explain why.

## Contributing to Bitcoin

I came to Bitcoin with more than twenty years of professional software
engineering experience and a long history of contributing to open-source
software. Over the past two years, I have dedicated much of my time to studying
Bitcoin Core's architecture, identifying opportunities for improvement,
proposing solutions and implementing them.

My primary focus has been on
[separating consensus validation from the rest of Bitcoin Core's architecture](https://github.com/bitcoin/bitcoin/issues/35904),
improving its testability and making the implementation independently reusable.
I have also documented my architectural considerations in a
[series of articles](https://purplekarrot.net/).

I do not expect everyone to agree with my proposals. Technical disagreements are
an essential part of software development. What I find increasingly frustrating,
however, is the disparity in how different engineering questions are treated.

Discussions about
[naming a symbol](https://github.com/bitcoin/bitcoin/pull/35569#pullrequestreview-4621058158)
or the
[placement of whitespace](https://github.com/bitcoin/bitcoin/pull/36696#discussion_r4737529141)
can attract extensive debate, while
[fundamental questions](https://github.com/bitcoin/bitcoin/issues/36842) about
software architecture receive little or no engagement. Some proposals go
unanswered to the point where one gets the impression of being deliberately
ignored. Comments receive
[thumbs-down](https://github.com/bitcoin/bitcoin/pull/35569#issuecomment-5400884028)
reactions without any accompanying rationale.

There is no shortage of discussion, but the amount of attention a question
receives often seems disproportionate to its engineering significance. My
impression is that this reflects, at least in part, a lack of experience in
designing and evolving large software systems.

## Development culture

Beyond the technical aspects, I find the development culture increasingly
difficult to reconcile with my experience in other open-source projects and
professional engineering environments.

New contributors are encouraged to establish a reputation by reviewing other
people's contributions before making substantial contributions of their own.
Familiarity with a particular codebase is undoubtedly valuable, but it should
not be confused with software engineering competence.

Combined with unnecessarily personal exchanges, selective engagement and the
apparent importance of one's standing within the community, this process often
resembles a hazing ritual more than an onboarding process.

Such a culture creates an adverse selection effect. The distinguishing factor
becomes not engineering competence, but the willingness to endure the prevailing
working conditions. People with attractive professional alternatives have little
reason to subject themselves to such an environment, while those whose
livelihoods increasingly depend on their position within the community have
stronger incentives to accommodate its culture.

The departure of capable contributors should therefore not simply be regarded as
individual career decisions. It is worth examining whether the development
culture itself contributes to determining who stays and who leaves.

And in Bitcoin development, these conditions can have consequences that extend
far beyond the acceptance of individual contributions.

## Evaluating contributions

I have submitted grant applications to several Bitcoin funding organizations.
Some applications have been accepted, some have been rejected, and others have
received no response.

The feedback I received on rejected applications has been remarkably consistent:
appreciation of my expertise and the value of my contributions, coupled with
budgetary constraints and concerns about the likelihood of my work being merged.

What concerns me particularly about the latter is that some of the developers
dismissing my contributions without providing a technical rationale are
themselves recipients of long-term support grants from the organization that
advised me to improve the likelihood of my work being merged.

Consider the conflict of interest this creates. Contributors compete for a
limited pool of funding, yet their funding prospects depend in part on the
acceptance of their work by the very people with whom they compete for that
funding. Existing grantees can undermine the funding prospects of other
contributors without even articulating a technical objection.

Whether anyone deliberately exploits this mechanism is beside the point. The
funding model itself creates a perverse incentive.

Does such a system encourage independent engineering judgment or conformity with
established opinion?

Nobody is entitled to have their contributions merged. But funding organizations
should consider the implications of using upstream acceptance as a criterion for
funding.

## Making a living

The grant-based funding model presents another problem.

Funding organizations have different budgets, funding limits and policies
regarding simultaneous grants. Some explicitly permit contributors to receive
funding from multiple organizations up to a certain combined amount.

A grant from a single organization may not be sufficient to make a living,
particularly in a country with a high cost of living such as Switzerland.

This raises a seemingly simple question: What amount should an applicant
request?

If I request the full amount I need to sustain myself, my application may be
rejected because the amount exceeds what the organization is prepared to fund,
even if I would have been happy to accept partial funding.

If I request only the amount I expect the organization to provide, I depend on
additional applications being accepted. Moreover, the organization may interpret
the requested amount as my total financial requirement rather than its proposed
share. If I subsequently receive funding from another organization, my existing
grant may be reduced accordingly.

The distinction between how much funding a contributor needs and how much they
request from a particular organization is fundamental to a system that permits
stacking grants. Yet applicants cannot necessarily rely on that distinction
being made.

Add to this the uncertainty of application outcomes, response times and grant
renewals, and it becomes difficult to make any meaningful long-term professional
or personal commitments.

Commitment to Bitcoin does not eliminate the need to make a living.

## Recruiting more contributors

When funding organizations and educational initiatives encourage people to
pursue Bitcoin development, they should consider the conditions under which
these people will be expected to work.

What am I supposed to tell someone who asks me whether they should pursue a
career in Bitcoin development?

That valuable contributions may go unfunded even when their value is explicitly
recognized? That their funding prospects may depend on the approval of
developers who compete for the same funding and need not explain their
objections? That they may need to navigate multiple independent grant
applications simply to establish whether they can afford to continue working?

These are not concerns specific to experienced software engineers. Someone at
the beginning of their professional career may be even more vulnerable to these
circumstances.

I am not suggesting that anyone is entitled to funding. Organizations are free
to allocate their resources as they see fit. But when they actively encourage
people to pursue Bitcoin development as a career, they bear a responsibility for
the expectations they create and the opportunities that actually await those
people.

## Before recruiting more contributors

I would encourage Bitcoin's development and funding organizations to devote more
attention to the conditions under which existing contributors work.

This includes fostering a development culture that welcomes independent
technical judgment, evaluating contributions on their merits rather than their
acceptance into a particular codebase, and establishing funding mechanisms that
neither create conflicts of interest between contributors nor unnecessarily
complicate their financial planning.

Recruiting more contributors without addressing these problems risks exposing
more people to the same circumstances.

There is indeed still a lot of work to do in Bitcoin. There are also people who
care deeply about getting it done.

I am one of them.

But before encouraging more people to dedicate themselves to Bitcoin
development, we need to create an environment in which they can contribute
productively, independently and sustainably.

Until then, I cannot recommend others to follow the path I have taken.

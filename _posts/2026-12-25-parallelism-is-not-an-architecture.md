---
title: Parallelism Is Not an Architecture
summary: >-
  A response to sedited's Validation II on the separation of consensus
  validation, state management, and parallel execution.
tags: [api, bitcoin]
---

In [Validation II](https://thecharlatan.ch/Validation-II/), sedited proposes
several changes to Bitcoin Core's validation architecture with the aim of
improving parallelism. These include reducing the scope of the global lock,
separating UTXO lookups from state mutation, and treating blocks as the
fundamental unit of validation work.

While I agree with some of the observations about the current implementation, I
would approach the problem from a rather different direction.

## Acceptance and Connection

The headings "Parallel Block Acceptance" and "Parallel Block Connection" are
symptomatic of what I consider a fundamental architectural misconception.

Accepting a block and connecting a block are operations with side effects. They
should be atomic, with the corresponding validation results established before
the state transition takes place. It is the computation preceding these
operations that lends itself to parallel execution.

The problem with `AcceptBlock` and `ConnectBlock` is therefore not their lack of
parallelism, but the fact that they encompass computations that should be
independent of the operations they advertise.

## Validation and Caching

One of the proposed changes is to make the mutable cache flags in blocks atomic.
I discussed this very issue in
[Towards a Side-Effect Free Validation Library, Part 2](https://purplekarrot.net/blog/bitcoin-validation-library-2.html)
in June, in response to sedited's original article on validation.

Making these flags atomic would eliminate a data race, but why should a
validation function modify the object it validates in the first place?

Whether a validation result is worth caching, how long it should be retained,
and under what circumstances it can be reused are decisions for the consumer of
validation.

In the
[third part of that series](https://purplekarrot.net/blog/bitcoin-validation-library-3.html),
I explored how caching and parallel execution can coexist without requiring
individual validation tasks to access shared mutable state. By separating cache
access from parallel computation, the need for synchronization within those
tasks disappears.

## Computation and Mutation

The proposed approach to block connection involves speculative validation of
subsequent blocks, additional caches, a sharded UTXO set, and fine-grained
locking.

The article recognizes the need to preserve an atomic view of the UTXO set for
external consumers. However, conflicting spends are detected while applying
changes to the UTXO set, potentially requiring those changes to be rolled back.

At that point, the distinction between validation and state mutation has not
actually been established. Some consensus decisions are still being made during
the operation that changes the state.

I would expect the validation process to produce a result that contains
sufficient information for the state transition to be performed without further
consensus evaluation. Applying that result is a responsibility of the node
implementation, not of consensus validation.

Establishing this boundary would allow us to reason about the correctness of
consensus rules independently of the mechanisms used to execute them, store
data, and maintain a consistent chainstate.

## The Block as a Unit of Work

Perhaps my most fundamental disagreement with the article is its decision to
treat blocks as the fundamental unit of validation work.

A block is a protocol-defined aggregation of transactions and a natural boundary
for a chainstate transition. This does not make it a natural unit of
computation.

In October, I extended my
[specification of a Bitcoin consensus validation interface](https://github.com/purpleKarrot/std-bitcoin/commit/961647d2d534f96fd7eb52fbbed9025e35da6c74)
to accommodate the validation of an entire sequence of blocks. A central
principle of that specification is:

> Range order specifies consensus order, not execution order.

The outcome must be equivalent to connecting the blocks sequentially, but the
computations that establish that outcome need not follow the same order.

An implementation is free to gather transaction outputs across the entire
sequence, parallelize script and signature verification, and perform aggregate
checks for conflicting spends. None of this requires treating individual blocks
as independent units of work.

The interface deliberately does not require identifying the first invalid block
or the longest valid prefix of the sequence. Imposing such a requirement could
unnecessarily constrain the algorithms available to an implementation.

## Evaluating Performance

The article concludes with measurements of synchronization and reindexing times
on a workstation with 32 virtual cores and 64 GB of RAM.

Rather than focusing on absolute execution times, I would be more interested in
the algorithmic properties of the proposed approach. An analysis of asymptotic
computational complexity, memory requirements, and available parallelism would
allow us to reason about its performance beyond a particular machine and
workload.

This is especially relevant given the stated objective of preserving Bitcoin
Core's ability to run on low-end hardware. Benchmarks on a powerful workstation
provide only a limited perspective on that objective.

## A Different Direction

Throughout June and July, I published a series of three articles outlining an
architecture for a side-effect-free validation library:

- [Towards a Side-Effect Free Validation Library](https://purplekarrot.net/blog/bitcoin-validation-library.html)
- [Towards a Side-Effect Free Validation Library, Part 2](https://purplekarrot.net/blog/bitcoin-validation-library-2.html)
- [Towards a Side-Effect Free Validation Library, Part 3](https://purplekarrot.net/blog/bitcoin-validation-library-3.html)

In August, I followed up with a
[concrete refactoring proposal for Bitcoin Core](https://github.com/bitcoin/bitcoin/issues/35904),
explicitly identifying the extraction of consensus validation from
`ConnectBlock` as one of the necessary steps. In October, I extended the
proposed validation interface to accommodate entire chain segments.

Given that this work directly engaged with sedited's earlier analysis and
addressed several of the very problems discussed in *Validation II*, I find it
disappointing that none of it is acknowledged.

My motivation for pursuing this architecture has never been primarily about
synchronization times. Consensus validation is arguably the most critical
component of Bitcoin software, and I believe it should be possible to
understand, test, and evolve it independently of the implementation of a node.

Neither storage technology nor caching policy nor execution strategy should
dictate the architecture of consensus validation. These are implementation
decisions that we should be free to revisit as technology and requirements
evolve.

Parallelism should be a consequence of sound architecture, not a substitute for
it.

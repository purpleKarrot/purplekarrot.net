---
title: Bitcoin Core's Missing Validation Library
summary: >-
  Why libbitcoinkernel falls short of the requirements of both internal and
  external consumers, and how Bitcoin Core can incrementally establish an
  independent consensus validation library.
tags: [api, bitcoin]
---

Looking at the
[architecture diagram of Libbitcoin](https://libbitcoin.org/architecture/), we
find consensus validation in `libbitcoin-node`, above the networking and
database libraries.

The
[architecture diagram of Bitcoin Core](https://github.com/bitcoin/bitcoin/blob/bc8779d0269c3da882cbc0da8910e1eac7d98080/doc/design/libraries.md)
does not identify full consensus validation as an independent component either.
Its documentation describes the intended direction under *Work in progress*:

> Validation code is moving from *libbitcoin_node* to *libbitcoin_kernel*.

Is this the architectural separation we need? I think it is worth examining the
kernel from the perspective of both its internal and external consumers.

## Internal consumers

The architecture diagram of Bitcoin Core shows a dependency from the node
library to the kernel library.

Comparing
[`src/CMakeLists.txt`](https://github.com/bitcoin/bitcoin/blob/bc8779d0269c3da882cbc0da8910e1eac7d98080/src/CMakeLists.txt)
and
[`src/kernel/CMakeLists.txt`](https://github.com/bitcoin/bitcoin/blob/bc8779d0269c3da882cbc0da8910e1eac7d98080/src/kernel/CMakeLists.txt),
however, reveals that:

- `bitcoin_node` does not link against `bitcoinkernel`.
- `bitcoinkernel` compiles at least 47 source files that are also compiled into
  `bitcoin_node`, `bitcoin_common`, or `bitcoin_consensus`.

The kernel is currently neither a library used internally nor a thin wrapper
around a library used internally. It is a separate assembly of existing
implementation code.

While establishing the intended dependency is still a work in progress, we
should ask whether it is the right dependency to establish in the first place.

## External consumers

[Floresta](https://www.getfloresta.org) is a consumer of libbitcoinkernel.
However, looking at its
[actual requirements](https://github.com/bitcoin/bitcoin/issues/31878) reveals
an interesting disconnect:

- It needs complete consensus validation against caller-supplied evidence.
- It uses the kernel for script verification.
- It must reimplement the remaining consensus checks.
- It does not need Bitcoin Core's chainstate management, block storage, or UTXO
  database.

The kernel simultaneously exposes too little and encompasses too much.

Even the proposed
[extension for block validation without a complete UTXO set](https://github.com/bitcoin/bitcoin/pull/35187)
requires the consumer to instantiate a `ChainstateManager`.

Which external applications, beyond demonstration examples, actually require the
combination of functionality that libbitcoinkernel provides?

Floresta's adoption of the kernel demonstrates demand for reusable consensus
validation, not the suitability of the kernel's architectural boundary.

## The missing component

I would argue that consensus validation should be a foundational component of a
Bitcoin implementation, independent of networking, storage, state management,
and execution strategy.

Bitcoin Core itself should be its primary consumer.

This architectural separation follows the
[Dependency Inversion Principle](https://www.cs.utexas.edu/~downing/papers/DIP-1996.pdf).
Consensus validation defines the policy; the mechanisms for storing and managing
the information required for validation are implementation details. The
abstractions should therefore be defined by the requirements of validation, not
by those of state management.

Such a component would allow us to test and fuzz consensus rules independently
of the node implementation, perform differential testing against other
implementations, and evolve state management and execution strategies without
inadvertently changing consensus behavior.

In August, I published a
[refactoring proposal](https://github.com/bitcoin/bitcoin/issues/35904) towards
this architecture. The proposal has been met with concerns about the risks of
modifying consensus-critical code.

However, preserving the current architecture also preserves the coupling that
makes future modifications risky in the first place.

As
[Josie pointed out](https://github.com/bitcoin/bitcoin/issues/35904#issuecomment-5394035282),
an eventual post-quantum upgrade may require invasive changes to validation and
its execution. With concrete proposals for a cryptography upgrade, such as
[Waystone](https://delvingbitcoin.org/t/waystone-bitcoin-cryptography-upgrade-proposal/3789),
now under discussion, the need for these architectural preparations has become
considerably more pressing.

## Getting there

We do not need to agree on the final interface of a validation library to start
establishing this architectural boundary.

My PR [#35906](https://github.com/bitcoin/bitcoin/pull/35906) starts by moving
existing function declarations into a header file. Subsequent commits make their
dependencies explicit and introduce dedicated validation tests.

No new validation algorithms, no new data structures, no new library, and no
commitment to a particular API.

We can achieve a fundamentally better architecture through a succession of
small, individually reviewable changes. If we cannot agree on changes of this
magnitude, I wonder how we expect to safely accomplish the substantially more
invasive changes that lie ahead.

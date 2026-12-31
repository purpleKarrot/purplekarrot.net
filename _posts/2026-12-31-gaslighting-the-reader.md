---
title: Gaslighting the Reader
summary: >-
  How misleading abstractions undermine local reasoning and why the ability to
  reason locally about code is a prerequisite for independent verification in
  Bitcoin Core.
tags: [bitcoin, c++, software-design]
---

While reviewing the implementation of `libbitcoinkernel`, I came across the
following function near the top of `bitcoinkernel.cpp`:

```cpp
bool is_valid_flag_combination(script_verify_flags flags)
{
    if (flags & SCRIPT_VERIFY_CLEANSTACK && ~flags & (SCRIPT_VERIFY_P2SH | SCRIPT_VERIFY_WITNESS)) return false;
    if (flags & SCRIPT_VERIFY_WITNESS && ~flags & SCRIPT_VERIFY_P2SH) return false;
    return true;
}
```

At first sight, this code looks perfectly reasonable. This is how bitwise
operators have traditionally been used in C and C++. We expect each of the named
flags to be a power of two, occupying a single bit.

Let us examine their values.

`SCRIPT_VERIFY_CLEANSTACK` has the value `8`. That is two to the power of three,
or `0b1000` in binary. So far, so good.

`SCRIPT_VERIFY_P2SH` has the value `0`. Wait, what? It does not occupy a single
bit. Would testing for this flag not always return false?

`SCRIPT_VERIFY_WITNESS` has the value `11`, or `0b1011` in binary. This value
occupies *three* bits!

The code that looked perfectly reasonable at first sight looks fundamentally
broken at second sight.

But this is C++, and operators can be overloaded. Perhaps the operators
implement some special logic that makes these expressions meaningful. At third
sight, the code might be correct after all.

Upon inspecting the overloaded bitwise operators of `script_verify_flags`,
however, we find that they simply apply the built-in bitwise operators to the
underlying integers. There is no bit shifting involved.

At fourth sight, the code looks broken again.

By now, the reader has been sufficiently gaslighted to start doubting their own
judgment. The code evidently works, yet everything they know about bitwise
operations suggests that it should not.

The temptation is to trust the authority of whoever wrote the code rather than
continue questioning its correctness.

In consensus-critical software, this is a dangerous situation.

## Abstraction or Obfuscation?

For the curious reader, the explanation lies in an implicit conversion that
transforms a bit index into a bit mask.

But this article is not about bitwise operators, nor is it about implicit
conversions or operator overloading. It is about what we expect from
abstractions.

The purpose of abstraction is to allow us to reason about something without
having to understand all of its details. The implementation of an abstraction
may be arbitrarily complicated, as long as its interface provides a sufficiently
simple and reliable model.

An abstraction fails at this purpose when it leads the reader to an incorrect
understanding of its behavior, and understanding that behavior requires
investigating its implementation.

Both abstraction and obfuscation conceal details. The difference is whether
concealing those details makes the code easier or harder to understand.

There is nothing inherently wrong with representing a flag by its bit index. Nor
is there anything inherently wrong with representing it by a bit mask. But
presenting one through conventions associated with the other creates an
unnecessary obstacle to reasoning about the code.

## Local Reasoning

One of the most important properties of well-designed software is the ability to
reason about it locally.

When examining a piece of code, we should not have to understand the entire
codebase to establish its correctness. The amount of information required to
reason about an operation should be limited by the abstractions involved.

Encapsulation and value semantics are two fundamental means of achieving this.

Encapsulation allows us to reason about an object independently of its
representation. An implementation can be changed without invalidating the
reasoning about its clients.

Value semantics allows us to reason about an object independently of other
objects. Changing the value of one object does not silently change the value of
another.

Neither principle is merely a matter of coding style. Both limit the scope of
reasoning required to establish correctness.

Without these properties, even a seemingly insignificant change may require
investigating large parts of the codebase to understand its consequences.

The ability to reason locally is what makes it possible to develop, maintain,
and review software whose complexity exceeds the intellectual capacity of any
individual developer.

## Engineering Standards

The implementation of the verification flags discussed above was introduced in
October 2025 in
[bitcoin/bitcoin#32998](https://github.com/bitcoin/bitcoin/pull/32998), titled
*Bump SCRIPT_VERIFY flags to 64 bit*.

In June 2026, I proposed introducing encapsulation for `CTransaction` in
[bitcoin/bitcoin#35569](https://github.com/bitcoin/bitcoin/pull/35569).

The change separates the interface of a vocabulary type from its implementation
without changing its observable behavior. It allows future changes to the
representation of a transaction without requiring changes throughout the
codebase.

Introducing this abstraction boundary was described as something that "buys
nothing but complexity and code churn". The development of the kernel API itself
was characterized as a
["supply-chain attack vector"](https://github.com/bitcoin/bitcoin/pull/35569#issuecomment-4843836472).

I encourage the reader to examine both pull requests and their respective
discussions.

The notion of a supply-chain attack vector raises an interesting question: what
properties of a codebase make it more or less susceptible to malicious
modifications?

A codebase that facilitates local reasoning allows reviewers to assess changes
independently. A codebase that requires extensive implementation knowledge makes
reviewing changes more difficult and increases the reliance on those who already
possess that knowledge.

Every unnecessary obstacle to understanding code is also an obstacle to
verifying its correctness.

## Don't Trust, Verify

Bitcoin is built around the principle that the correctness of a system should
not depend on trust in a particular individual or institution.

Yet the ability to independently verify the implementation of its protocol
depends on the way that implementation is designed.

When reasoning about the correctness of code becomes too difficult, trust in the
code is gradually replaced by trust in the people who wrote and reviewed it.

This creates a dependency that cannot be eliminated merely by publishing the
source code.

A decentralized development process requires more than an open repository and
the theoretical possibility of independent review. It requires a software
architecture that makes independent review practicable.

In consensus-critical software, local reasoning is not a luxury. It is a
prerequisite for independent verification.

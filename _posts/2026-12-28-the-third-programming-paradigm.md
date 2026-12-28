---
title: The Third Programming Paradigm
summary: >-
  Mutable value semantics offers a more consistent interpretation of Robert C.
  Martin's third programming paradigm by imposing discipline on mutation while
  preserving it.
---

In his essay
[Three Paradigms](https://blog.cleancoder.com/uncle-bob/2012/12/19/Three-Paradigms.html),
[Robert C. Martin](nostr:npub19mun7qwdyjf7qs3456u8kyxncjn5u2n7klpu4utgy68k4aenzj6synjnft)
characterizes programming paradigms by the constraints they impose on the
programmer.

- **Structured programming** imposes discipline on direct transfers of control.
- **Object-oriented programming** imposes discipline on indirect transfers of
  control.
- **Functional programming** imposes discipline on assignment.

Martin suggests that this list may be exhaustive. There is, however, an
asymmetry in the classification.

## Control Flow

Structured programming restricts direct transfers of control to those permitted
by the structure of the program. Conditional branches, loops, and function calls
remain fundamental operations. The restrictions make it possible to reason about
control flow locally.

Object-oriented programming imposes a similar discipline on indirect transfers
of control. Polymorphic dispatch retains the ability to select an implementation
at runtime while constraining that selection through the type system. The caller
can depend on an interface independently of its implementation.

In both cases, the operation remains available to the programmer in a form that
permits stronger reasoning about the program.

## Mutation

The third entry differs from the first two. In Martin's characterization of
functional programming, assignment is eliminated. Once a name has been bound to
a value, the binding cannot be changed.

Immutability addresses a fundamental problem of shared state. Any part of a
program that can modify a value can affect the behavior of every other part that
observes it. Eliminating mutation eliminates this source of interaction.

But following the pattern of the first two paradigms, a discipline on mutation
would restrict the circumstances under which a variable may be modified rather
than prohibit mutation altogether.

## Mutable Value Semantics

[Mutable value semantics](https://www.jot.fm/issues/issue_2022_02/article2.pdf)
combines value semantics with a discipline on access. Value semantics guarantees
the independence of copies. The exclusivity rule permits multiple simultaneous
accesses for reading and requires exclusive access for mutation.

These restrictions also apply across function boundaries. A function may
temporarily obtain exclusive access to all or part of a variable belonging to
its caller. The interface specifies which arguments may be modified. For the
duration of the call, access through an independent alias to the same part of
the variable is prohibited.

A function can still provide a purely functional interface even if its
implementation relies extensively on local mutation. The independence of values
ensures that changes to local copies remain local. The caller can determine
whether a function may modify an argument from the function's interface. Pure
functions and mutating functions can therefore coexist under the same
discipline.

Structured programming restricts the destinations of jumps. Object-oriented
programming restricts the targets of indirect calls. Mutable value semantics
restricts access to mutable variables. In each case, the programmer retains the
ability to perform the operation.

By Martin's own definition, mutable value semantics is a more natural candidate
for the third paradigm.

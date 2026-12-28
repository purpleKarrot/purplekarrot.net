---
title: Test Discovery with CMake
summary: >-
  The design of discover_tests() and how testing frameworks can use it to
  provide their own CTest integrations.
tags: [cmake, ctest]
---

In
[CMake and Test Suites](https://purplekarrot.net/blog/cmake-and-test-suites.html),
an article I wrote in 2015, I proposed a generic CMake command for discovering
test cases from compiled test executables. This year I implemented that idea as
[discover_tests()](https://cmake.org/cmake/help/latest/command/discover_tests.html),
which is available starting with CMake 4.4.

The interface differs from the one I proposed eleven years ago.

## The Discovery Protocol

My original proposal had two regular expressions: one for recognizing test
suites and another for recognizing test cases. This was motivated by the output
of GoogleTest's `--gtest_list_tests` option, which lists the name of a test
suite followed by the names of its test cases.

Other testing frameworks organize their tests differently. GLib and Boost.Test
support arbitrary nesting, while Catch2 has no hierarchy of test cases. They
also differ in how they report their tests. Some write to standard output,
others write to standard error, and some produce a file containing structured
data such as JSON.

Rather than accommodating these existing interfaces, I decided to define a
protocol for test discovery. The discovery command is expected to write
line-oriented output to standard output. Instead of separate regular expressions
for suites and test cases, `discover_tests()` takes a single regular expression.
Each line that matches this expression must describe an individual test,
irrespective of how the framework organizes its tests internally.

Capture groups in the regular expression extract information from the discovery
output. Multiple replacement expressions refer to these groups and describe how
the extracted information is used to register each test with CTest.

The complete command signature, including additions in CMake 4.5 and 4.6, is as
follows:

```cmake
discover_tests(COMMAND <command> [<arg>...] [COMMAND_EXPAND_LISTS]
  [CONFIGURATIONS <config>...]
  DISCOVERY_ARGS <arg>...
  DISCOVERY_MATCH <regex>
  [DISCOVERY_PROPERTIES <key> <value> [<key> <value>]...]
  TEST_NAME <replacement>
  TEST_ARGS <replacement>...
  [TEST_PROPERTIES <key> <replacement> [<key> <replacement>]...]
  [BUILD_DEPENDS <dependency>...]
  [DISCOVERY_DEPENDS <dependency>...]
)
```

`COMMAND` specifies the common command line for both discovery and execution of
individual tests. It can contain generator expressions. When the command names
an executable target, CMake resolves its executable location for the selected
build configuration. If configured, it prepends the target's `TEST_LAUNCHER`
and, when cross-compiling, its `CROSSCOMPILING_EMULATOR`. If both are present,
the launcher invokes the emulator. `COMMAND_EXPAND_LISTS` allows list-valued
command arguments to be expanded, and `CONFIGURATIONS` can restrict discovery to
particular build configurations.

At test time, CTest appends `DISCOVERY_ARGS` to the common command line and
executes it. `DISCOVERY_PROPERTIES` can configure this invocation, for example
by specifying a timeout or a working directory for discovery.

CTest processes the discovery command's standard output line by line, matching
each line against `DISCOVERY_MATCH`. Lines that do not match are ignored. For
each matching line, CTest evaluates the replacement expressions using the
captured groups, referenced as `\1`, `\2`, and so on:

- `TEST_NAME` specifies the name under which the test is registered.
- `TEST_ARGS` specifies the arguments appended to the common command line when
  executing that test, instead of the discovery arguments. Each argument is
  specified by its own replacement expression.
- `TEST_PROPERTIES` specifies properties of the discovered test. The property
  names are fixed, but their values are replacement expressions.

A replacement expression need not reference a capture group. It can also contain
a literal value or combine several captured values and literals.

There are two kinds of dependencies to consider. `BUILD_DEPENDS`, available
since CMake 4.5, specifies targets and files that need to be built before
discovery. If `COMMAND` names an executable target, it is added implicitly as a
build dependency. These dependencies are used for the test preparation targets
and by CTest's `--out-of-date` option.

CMake 4.6 gained
[`DISCOVERY_DEPENDS`](https://gitlab.kitware.com/cmake/cmake/-/merge_requests/13063),
which allows CTest to cache discovery output until any of the specified targets
or files changes. Unlike `BUILD_DEPENDS`, no discovery dependency is specified
by default, which means the output is not cached.

For example, a test driver might read a file in the source tree to determine
which test cases are available. That file is a discovery dependency even though
it does not need to be built. Conversely, a server executable that the tests
exercise may be a build dependency without being a discovery dependency.
Rebuilding the server does not change which tests are available.

## Implementing the Protocol

The output of `--gtest_list_tests` is not suitable for the interface described
above. Rather than parsing and reformatting it outside GoogleTest, I would
prefer an option for a discovery format tailored to CTest.

For example, a hypothetical `--gtest_list_format=ctest` option could produce a
tab-separated record for each test:

```text
TEST	MathTest.Adds(2, 3)	SmallValues/MathTest.Adds/0	0	tests/math.cpp	42
```

The record starts with a prefix that distinguishes it from other output,
followed by five fields:

- A human-readable test name, including parameter information where applicable.
- The fully qualified name used by GoogleTest to select the test.
- Whether the test is disabled.
- The source file.
- The line number.

With this format, the GoogleTest integration could be implemented along the
following lines:

```cmake
function(gtest_discover_tests target)
  discover_tests(COMMAND ${target}
    DISCOVERY_ARGS --gtest_list_tests --gtest_list_format=ctest
    DISCOVERY_MATCH "^TEST\t([^\t]+)\t([^\t]+)\t([01])\t([^\t]+)\t([0-9]+)$"
    TEST_NAME "\\1"
    TEST_ARGS "--gtest_filter=\\2" --gtest_also_run_disabled_tests
    TEST_PROPERTIES
      DISABLED "\\3"
      DEF_SOURCE_LINE "\\4:\\5"
      SKIP_REGULAR_EXPRESSION "\\[  SKIPPED \\]"
    DISCOVERY_DEPENDS ${target}
  )
endfunction()
```

The first capture group becomes the CTest test name. The second is substituted
into the argument that selects the individual test case. The third becomes
the `DISABLED` property, while the fourth and fifth are combined into the
`DEF_SOURCE_LINE` property. The remaining argument and property value are
literals: CTest controls whether disabled tests are run and recognizes
GoogleTest's skip report.

The human-readable name and the selection identifier need not be identical. The
framework's reporter is responsible for producing an appropriate selection
identifier and an unambiguous representation of the supported test names. This
is knowledge that need not be duplicated in CMake code.

The record prefix and field separators are merely choices for this particular
reporter. There is no need to standardize them across testing frameworks. Catch2
might include its tags in a field that becomes the `LABELS` property. doctest
might include the test suite for the same purpose. Each framework can expose the
information it has available, and all this information can be obtained in a
single discovery invocation.

## Plumbing and Porcelain

I designed `discover_tests()` as a plumbing command, not as a common denominator
among the existing command-line interfaces of testing frameworks. The expected
users of the command are framework authors, who can provide a dedicated
discovery reporter and a CMake wrapper containing the matching regular
expression and replacement expressions.

Users of GoogleTest should continue to invoke `gtest_discover_tests()`, without
having to know anything about the protocol described above.

Ideally, the reporter and its CMake wrapper should be maintained and distributed
together with the testing framework, as Catch2 and doctest already do with their
existing CMake integrations. This allows the discovery format and its
interpretation to evolve together, while CMake and CTest provide the common
infrastructure for discovering and executing tests.

I have proposed this approach for
[GoogleTest](https://github.com/google/googletest/issues/3822#issuecomment-8077133860),
[Catch2](https://github.com/catchorg/Catch2/issues/3179#issuecomment-8032320585),
and [doctest](https://github.com/doctest/doctest/issues/1216). I would encourage
other testing framework authors to provide their CTest integrations on top of
`discover_tests()` as well.

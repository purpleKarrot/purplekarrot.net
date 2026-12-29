/** Return the last tag value, as required for NIP-25 reaction targets. */
function tag(event, name) {
  return event.tags.findLast((entry) => entry[0] === name)?.[1];
}

const segmenter = new Intl.Segmenter();
const emojiPattern = /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u;

function reactionEmoji(content) {
  if (!content || content === "+") return "❤️";
  if (content === "-") return "👎";

  // Keep whole emoji clusters and discard surrounding text.
  let emoji = "";
  for (const { segment } of segmenter.segment(content)) {
    if (emojiPattern.test(segment)) emoji += segment;
  }
  return emoji;
}

/** Collect reaction emoji, deduplicating copies returned by different relays. */
function collectReactions(events, article, address) {
  const reactions = [];
  const seen = new Set();
  for (const event of events) {
    if (event.kind !== 7 || seen.has(event.id)) continue;
    if (tag(event, "e") !== article.id && tag(event, "a") !== address) continue;
    seen.add(event.id);
    const emoji = reactionEmoji(event.content);
    if (emoji) reactions.push(emoji);
  }
  return reactions;
}

/** Render reaction bubbles as a single link to the Nostr article. */
function renderMetadata(element, reactions = [], pointer) {
  element.replaceChildren();
  element.hidden = reactions.length === 0;
  if (element.hidden) return;

  element.href = `nostr:${pointer}`;
  for (const emoji of reactions) {
    const reaction = element.ownerDocument.createElement("span");
    reaction.textContent = emoji;
    element.append(reaction);
  }
}

/** Fetch JSON with a bounded wait and reject unsuccessful HTTP responses. */
async function fetchJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error("Metadata request failed");
  return response.json();
}

/** Resolve this path through NIP-AD and display a bounded relay snapshot. */
async function loadMetadata(element, tools) {
  renderMetadata(element);
  const pool = new tools.SimplePool();
  try {
    const directory = await fetchJson("/.well-known/nostr.json");
    const entry = directory[window.location.pathname];
    if (!entry?.filter || !entry.relays?.length) return;

    const { relays, filter } = entry;
    const query = criteria => pool.querySync(relays, criteria, { maxWait: 8000 });
    const articles = await query(filter);
    // Prefer the newest version, breaking ties by lowest event ID.
    articles.sort((a, b) => b.created_at - a.created_at || a.id.localeCompare(b.id));
    const [article] = articles;
    if (!article) return;

    const { kind, pubkey, id } = article;
    const identifier = tag(article, "d");
    const address = `${kind}:${pubkey}:${identifier}`;
    const [byId, byAddress] = await Promise.all([
      query({ kinds: [7], "#e": [id] }),
      query({ kinds: [7], "#a": [address] }),
    ]);
    if (![...pool.listConnectionStatus().values()].some(Boolean)) return;
    const reactions = collectReactions([...byId, ...byAddress], article, address);
    if (!reactions.length) return;

    const pointer = tools.nip19.naddrEncode({ kind, pubkey, identifier, relays });
    renderMetadata(element, reactions, pointer);
  } catch {
    renderMetadata(element);
  } finally {
    pool.destroy();
  }
}

if (typeof document !== "undefined") {
  const element = document.querySelector("[data-nostr-metadata]");
  if (element && globalThis.NostrTools) loadMetadata(element, globalThis.NostrTools);
}

// Word-level diff used to highlight what a reviewer changed in an AI draft (FR-06).

export interface DiffPart {
  text: string;
  changed: boolean;
}

/** Returns the edited text split into parts, marking words that are not in the original. */
export function diffWords(original: string, edited: string): DiffPart[] {
  if (original === edited) return [{ text: edited, changed: false }];
  const a = original.split(/(\s+)/);
  const b = edited.split(/(\s+)/);
  const n = a.length;
  const m = b.length;
  // LCS table (drafts are short, so O(n·m) is fine).
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const parts: DiffPart[] = [];
  const push = (text: string, changed: boolean) => {
    const last = parts[parts.length - 1];
    if (last && (last.changed === changed || /^\s+$/.test(text))) last.text += text;
    else parts.push({ text, changed });
  };
  let i = 0;
  let j = 0;
  while (j < m) {
    if (i < n && a[i] === b[j]) {
      push(b[j], false);
      i++;
      j++;
    } else if (i < n && dp[i + 1][j] >= dp[i][j + 1]) {
      i++;
    } else {
      push(b[j], true);
      j++;
    }
  }
  return parts;
}

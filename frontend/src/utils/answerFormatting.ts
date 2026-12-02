export function formatAssistantAnswer(text: string): string {
  // Normalize common malformed list markers produced by older model responses
  // before the custom Markdown renderer receives the answer.
  const normalizedLists = text
    .replace(/^(\s*)[•·▪◦]\s*/gm, '$1- ')
    .replace(/^(\s*)-\s*[•·▪◦]\s*/gm, '$1- ')
    .replace(/^(\s*)(\d+)(?=\*\*)/gm, '$1$2. ')
    .replace(/^(\s*)(\d+)(?=[A-Z])/gm, '$1$2. ');

  const withoutBoilerplate = normalizedLists
    .replace(/^\s*(?:📖\s*)?[*_]{0,2}Source\s*:.*$/gim, '')
    .replace(/^\s*📷\s*[*_]{0,2}Refer to portal screens?[*_]{0,2}\s*:.*$/gim, '')
    .replace(/^\s*#{1,6}\s*(?:📋\s*)?(?:Key Details|Answer|Response)\s*:?\s*$/gim, '')
    .replace(/^\s*📋\s*$/gm, '')
    .replace(/^Great question!\s*Here(?:'|’)s what the official e-GP manual says about [^:\n]+:\s*/i, '')
    .replace(/Would you like me to explain[^?\n]*\??[^\n]*/gi, '')
    .replace(/Let me know if you(?:'|’)d like[^.\n]*\.?/gi, '')
    .replace(/\*{0,2}\(?\s*pages?\s+\d+(?:\s*[-–—,]\s*\d+)*\s*\)?\*{0,2}/gi, '')
    .replace(/^\s*---+\s*$/gm, '');

  // Split procedures that arrive inline, such as "(1) ... (2) ... (3) ...".
  const structuredText = withoutBoilerplate
    .replace(/\s+\((\d{1,2})\)\s+/g, '\n$1. ')
    .replace(/\s+(Note|Important|Warning|Requirement|Tip):\s+/gi, '\n$1: ');

  const lines = structuredText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const balancedMarkdownLines = lines.map((line) => {
    const boldMarkers = line.match(/\*\*/g) || [];
    let balancedLine = line;

    if (boldMarkers.length % 2 !== 0) {
      const unmatchedBoldMarker = balancedLine.lastIndexOf('**');
      balancedLine = `${balancedLine.slice(0, unmatchedBoldMarker)}${balancedLine.slice(unmatchedBoldMarker + 2)}`;
    }

    const singleAsteriskMarkers = balancedLine.replace(/\*\*/g, '').match(/\*/g) || [];
    if (singleAsteriskMarkers.length % 2 !== 0) {
      let unmatchedItalicMarker = -1;
      for (let index = balancedLine.length - 1; index >= 0; index -= 1) {
        if (
          balancedLine[index] === '*' &&
          balancedLine[index - 1] !== '*' &&
          balancedLine[index + 1] !== '*'
        ) {
          unmatchedItalicMarker = index;
          break;
        }
      }

      if (unmatchedItalicMarker >= 0) {
        balancedLine = `${balancedLine.slice(0, unmatchedItalicMarker)}${balancedLine.slice(unmatchedItalicMarker + 1)}`;
      }
    }

    return balancedLine.trim();
  });
  const hadNumberedItems = balancedMarkdownLines.some((line) => /^(?:\*\*)?\d+(?:\.\d+)*[.)](?:\*\*)?\s+/.test(line));
  const cleanedLines = balancedMarkdownLines
    .map((line) => {
      const preserveMarkdownPrefix = /^(?:\|\s*|[-*•]\s|#{1,6}\s|\*\*|\d+[.)]\s)/.test(line);
      const cleanedLine = line
        .replace(/^Screen\s*[-–—:]\s*[A-Za-z0-9.]+\s+\d+(?:\.\d+)*\s*/i, '')
        .replace(/^Screen\s*[-–—:]\s*[A-Za-z0-9.]+\s*/i, '')
        .replace(/^\(?As shown in Screen\s*[-–—:]\s*[A-Za-z0-9.]+\)?[.!]?\s*$/i, '')
        .replace(/\s*\(?\s*Page\s+\d+(?:\s*[-–—,]\s*\d+)*\s*\)?/gi, '')
        .replace(/\s+within the login\.?$/i, '')
        .replace(/\s+/g, ' ')
        .trim();
      // Keep Unicode letters such as Bangla; only remove leading punctuation/symbol noise.
      return preserveMarkdownPrefix ? cleanedLine : cleanedLine.replace(/^[\p{P}\p{S}\s]+/u, '');
    })
    .filter((line) => line.length > 0)
    .filter((line) => !/^This message signifies\b/i.test(line))
    .filter((line) => !/^[a-z]\s+Changed successfully/.test(line))
    .filter((line) => !/^\(?As shown in Screen\b/i.test(line));

  const uniqueLines = cleanedLines.filter((line, index) =>
    cleanedLines.findIndex((candidate) => candidate.toLowerCase() === line.toLowerCase()) === index
  );

  if (hadNumberedItems) {
    return uniqueLines.join('\n');
  }
  return uniqueLines.join('\n\n');
}

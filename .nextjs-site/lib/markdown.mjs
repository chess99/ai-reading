import remarkCjkFriendly from 'remark-cjk-friendly';
import remarkGfm from 'remark-gfm';

// Keep numeric ranges such as 1~3 and 3~4 literal in the same paragraph.
/** @type {import('unified').PluggableList} */
export const readingRemarkPlugins = [[remarkGfm, { singleTilde: false }], remarkCjkFriendly];

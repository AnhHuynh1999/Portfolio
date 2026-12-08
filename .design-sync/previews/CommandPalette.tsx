import { CommandPalette } from 'bao-anh-it'

// The Ctrl+K palette, open: pages, projects and quick actions, filtered as you type.
// Controlled: pair `show` with state and close it in `onHide`.
export const Open = () => <CommandPalette show onHide={() => {}} />

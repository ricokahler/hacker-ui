import { alertSection } from './Alert';
import { anchorSection } from './Anchor';
import { buttonSection } from './Button';
import { checkboxSection } from './Checkbox';
import { chipSection } from './Chip';
import { drawerSection } from './Drawer';
import { emptyStateSection } from './EmptyState';
import { fieldSection } from './Field';
import { listSection } from './List';
import { menuSection } from './Menu';
import { modalSection } from './Modal';
import { navListSection } from './NavList';
import { progressSection } from './Progress';
import { radioSection } from './Radio';
import { segmentedSection } from './Segmented';
import { selectSection } from './Select';
import { switchSection } from './Switch';
import { tableSection } from './Table';
import { textAreaSection } from './TextArea';
import { textInputSection } from './TextInput';
import { tooltipSection } from './Tooltip';

/** The reference: one section per primitive, in reading order. The menu and the tests read this too. */
export const sections = [
  buttonSection,
  anchorSection,
  fieldSection,
  textInputSection,
  textAreaSection,
  selectSection,
  checkboxSection,
  radioSection,
  switchSection,
  segmentedSection,
  alertSection,
  progressSection,
  emptyStateSection,
  tooltipSection,
  chipSection,
  listSection,
  tableSection,
  modalSection,
  drawerSection,
  menuSection,
  navListSection,
];

/** The reference's groups, in order, each with its sections. */
export const groups = [...new Set(sections.map(({ group }) => group))].map((group) => ({
  group,
  sections: sections.filter((section) => section.group === group),
}));

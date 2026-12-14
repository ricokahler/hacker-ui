import { menu } from 'hacker-ui';
import { Button, Menu } from 'hacker-ui/react';
import { ChevronDown } from '../icons';

export default function Example() {
  return (
    <Menu>
      <Button popoverTarget="project-menu">
        Project <ChevronDown />
      </Button>
      <Menu.List id="project-menu">
        <Menu.Item>
          Rename <kbd>R</kbd>
        </Menu.Item>
        <Menu.Item>
          Duplicate <kbd>D</kbd>
        </Menu.Item>
        <hr />
        <a className={menu().item} href="#menu">
          Settings
        </a>
      </Menu.List>
    </Menu>
  );
}

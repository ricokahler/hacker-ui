import { Chip, List } from 'hacker-ui/react';
import { File, Folder } from '../icons';

export default function Example() {
  return (
    <List>
      <List.Row>
        <Folder />
        <List.Main>
          src
          <small>16 files</small>
        </List.Main>
      </List.Row>
      <List.Row>
        <File />
        <List.Main>
          README.md
          <small>Edited 2 hours ago</small>
        </List.Main>
        <Chip>New</Chip>
      </List.Row>
    </List>
  );
}

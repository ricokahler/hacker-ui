import { Table } from 'hacker-ui/react';

export default function Example() {
  return (
    <Table>
      <thead>
        <tr>
          <th>Package</th>
          <th>Version</th>
          <th>Size</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>hacker-ui</td>
          <td>1.0.0</td>
          <td>9.8 kB</td>
        </tr>
        <tr>
          <td>flair</td>
          <td>1.0.0</td>
          <td>1.2 kB</td>
        </tr>
      </tbody>
    </Table>
  );
}
